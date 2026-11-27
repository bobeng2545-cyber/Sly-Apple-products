
"use strict";

/* =========================================================
   MR.SLY'S IPHONE CENTRE
   MULTI-CATEGORY FIREBASE STOREFRONT

   Firebase:
   - Firestore products
   - Firestore categories

   Features:
   - Dynamic categories
   - Multi-category products
   - Product search and filtering
   - iPhone-specific condition filters
   - Product details
   - Persistent shopping cart
   - Checkout interface
   - Mobile navigation

   Firebase Storage is not used.
========================================================= */

import { db } from "./firebase-config.js";

import {
    collection,
    getDocs
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";


/* =========================================================
   1. CONFIGURATION
========================================================= */

const STORAGE_KEY = "mr_slys_iphone_cart_v1";

const FALLBACK_IMAGE =
    "https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=800&q=80";

const MAX_CART_QUANTITY = 99;


/* =========================================================
   2. APPLICATION STATE
========================================================= */

let products = [];

let categories = [];

let cart = loadCart();

let activeCategory = "all";

let activeCondition = "all";

let activeModalProduct = null;

let productsSource = "loading";

let toastTimer = null;


/* =========================================================
   3. WEBSITE ELEMENTS
========================================================= */

const productGrid = document.getElementById("productGrid");

const searchInput = document.getElementById("searchInput");

const sortSelect = document.getElementById("sortSelect");

const categoryFilters = document.getElementById("categoryFilters");

const conditionFilters = document.getElementById("conditionFilters");

const cartCount = document.getElementById("cartCount");

const cartTotal = document.getElementById("cartTotal");

const cartItemsContainer = document.getElementById("cartItems");

const checkoutButton = document.getElementById("checkoutButton");

const cartDrawer = document.getElementById("cartDrawer");

const openCartButton = document.getElementById("openCart");

const closeCartButton = document.getElementById("closeCart");

const cartBackdrop = document.getElementById("cartBackdrop");

const searchFocusButton = document.getElementById("searchFocus");

const menuToggle = document.getElementById("menuToggle");

const mainNav = document.getElementById("mainNav");

const contactButton = document.getElementById("contactButton");

const yearElement = document.getElementById("year");


/* =========================================================
   4. CHECKOUT ELEMENTS
========================================================= */

const checkoutModal = document.getElementById("checkoutModal");

const checkoutBackdrop = document.getElementById("checkoutBackdrop");

const closeCheckoutButton = document.getElementById("closeCheckout");

const checkoutForm = document.getElementById("checkoutForm");

const checkoutDelivery = document.getElementById("checkoutDelivery");

const checkoutDeliveryFields = document.getElementById("checkoutDeliveryFields");

const checkoutRegion = document.getElementById("checkoutRegion");

const checkoutCity = document.getElementById("checkoutCity");

const checkoutAddress = document.getElementById("checkoutAddress");

const checkoutPayment = document.getElementById("checkoutPayment");

const checkoutOrderItems = document.getElementById("checkoutOrderItems");

const checkoutSubtotal = document.getElementById("checkoutSubtotal");

const checkoutDeliveryFee = document.getElementById("checkoutDeliveryFee");

const checkoutGrandTotal = document.getElementById("checkoutGrandTotal");

const placeOrderButton = document.getElementById("placeOrderButton");


/* =========================================================
   5. PRODUCT DETAILS MODAL ELEMENTS
========================================================= */

const productModal = document.getElementById("productModal");

const productModalBackdrop = document.getElementById("productModalBackdrop");

const closeProductModalButton = document.getElementById("closeProductModal");

const modalProductImage = document.getElementById("modalProductImage");

const modalProductCondition = document.getElementById("modalProductCondition");

const modalProductName = document.getElementById("modalProductName");

const modalProductPrice = document.getElementById("modalProductPrice");

const modalProductDescription = document.getElementById("modalProductDescription");

const modalProductConditionText = document.getElementById("modalProductConditionText");

const modalProductStorage = document.getElementById("modalProductStorage");

const modalProductBattery = document.getElementById("modalProductBattery");

const modalProductWarranty = document.getElementById("modalProductWarranty");

const modalProductAvailability = document.getElementById("modalProductAvailability");

const modalAddToCart = document.getElementById("modalAddToCart");


/* =========================================================
   6. GENERAL HELPERS
========================================================= */

function formatMoney(amount) {

    return "GH₵" + Number(amount || 0).toLocaleString("en-GH", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });

}


function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, character => {

        const characters = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return characters[character];

    });

}


function normalizeText(value) {

    return String(value ?? "")
        .trim()
        .toLowerCase()
        .replace(/\s+/g, " ");

}


function findProduct(productId) {

    return products.find(product => {

        return String(product.id) === String(productId);

    });

}


function showToast(message) {

    const toast = document.getElementById("toast");

    if (!toast) {

        console.log(message);

        return;

    }

    toast.textContent = message;

    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {

        toast.classList.remove("show");

    }, 3000);

}


function isIPhone(product) {

    const name = normalizeText(product.name);

    const model = normalizeText(product.model);

    const category = normalizeText(product.category);

    const brand = normalizeText(product.brand);

    return (
        name.includes("iphone") ||
        model.includes("iphone") ||
        (
            brand === "apple" &&
            (name.includes("phone") || model.includes("phone"))
        ) ||
        category.includes("iphone")
    );

}


function isProductAvailable(product) {

    const availability = normalizeText(product.availability);

    if (
        availability.includes("out of stock") ||
        availability.includes("unavailable") ||
        availability === "sold out" ||
        availability === "inactive"
    ) {

        return false;

    }

    if (
        typeof product.stock === "number" &&
        product.stock <= 0
    ) {

        return false;

    }

    return true;

}


function getProductCategoryName(product) {

    return (
        product.categoryName ||
        product.category ||
        product.categoryTitle ||
        "Uncategorised"
    );

}


function getProductImage(product) {

    return (
        product.image ||
        product.imageUrl ||
        product.image_url ||
        (
            Array.isArray(product.images)
                ? product.images[0]
                : ""
        ) ||
        FALLBACK_IMAGE
    );

}


/* =========================================================
   7. FIRESTORE PRODUCT CONVERSION
========================================================= */

function convertFirebaseProduct(documentSnapshot) {

    const data = documentSnapshot.data();

    const price = Number(data.price ?? 0);

    const categoryValue =
        typeof data.category === "string"
            ? data.category
            : "";

    const categoryName =
        data.categoryName ||
        data.categoryTitle ||
        categoryValue ||
        data.category_name ||
        "";

    const stockValue = Number(data.stock);

    const stock = Number.isFinite(stockValue)
        ? stockValue
        : null;

    let availability = data.availability;

    if (!availability && stock !== null) {

        availability = stock > 0
            ? "Available"
            : "Out of stock";

    }

    if (!availability) {

        availability = "Available";

    }

    return {

        id: documentSnapshot.id,

        name:
            data.name ||
            data.model ||
            "Unnamed Product",

        model:
            data.model ||
            data.name ||
            "",

        brand:
            data.brand ||
            "",

        category:
            categoryValue ||
            categoryName,

        categoryId:
            data.categoryId ||
            data.category_id ||
            "",

        categoryName,

        subcategory:
            data.subcategory ||
            data.subcategoryName ||
            "",

        price:
            Number.isFinite(price) && price >= 0
                ? price
                : 0,

        image:
            getProductImage(data),

        description:
            data.description ||
            "Contact us for more product information.",

        condition:
            data.condition ||
            "",

        storage:
            data.storage ||
            "",

        battery:
            data.battery ||
            data.batteryHealth ||
            data.battery_health ||
            "",

        warranty:
            data.warranty ||
            "",

        availability,

        stock,

        specifications:
            data.specifications ||
            data.specs ||
            "",

        size:
            data.size ||
            "",

        colour:
            data.colour ||
            data.color ||
            "",

        material:
            data.material ||
            "",

        ingredients:
            data.ingredients ||
            "",

        isNewArrival:
            data.isNewArrival === true ||
            data.is_new_arrival === true,

        isActive:
            data.isActive !== false

    };

}


/* =========================================================
   8. CATEGORY CONVERSION
========================================================= */

function convertFirebaseCategory(documentSnapshot) {

    const data = documentSnapshot.data();

    return {

        id: documentSnapshot.id,

        name:
            data.name ||
            data.title ||
            data.categoryName ||
            "Unnamed Category",

        description:
            data.description ||
            "",

        isActive:
            data.isActive !== false &&
            data.active !== false,

        order:
            Number(data.order ?? data.sortOrder ?? 9999)

    };

}


/* =========================================================
   9. LOAD CATEGORIES FROM FIRESTORE
========================================================= */

async function loadCategories() {

    try {

        const snapshot = await getDocs(
            collection(db, "categories")
        );

        categories = snapshot.docs
            .map(convertFirebaseCategory)
            .filter(category => {

                return (
                    category.isActive &&
                    category.name !== "Unnamed Category"
                );

            });

        categories.sort((a, b) => {

            return (
                a.order - b.order ||
                a.name.localeCompare(b.name)
            );

        });

        renderCategories();

        console.log(
            "Categories successfully loaded:",
            categories.length
        );

    } catch (error) {

        console.error(
            "Could not load Firestore categories:",
            error
        );

        categories = [];

        renderCategories();

        showToast(
            "Categories could not be loaded. Check Firestore category permissions."
        );

    }

}


/* =========================================================
   10. CATEGORY DISPLAY
========================================================= */

function renderCategories() {

    if (!categoryFilters) {
        return;
    }

    const allButton = `

        <button
            type="button"
            class="filter-tab ${activeCategory === "all" ? "active" : ""}"
            data-category="all"
        >
            All Products
        </button>

    `;

    const categoryButtons = categories.map(category => {

        const isActive =
            activeCategory === String(category.id);

        return `

            <button
                type="button"
                class="filter-tab ${isActive ? "active" : ""}"
                data-category="${escapeHTML(category.id)}"
                aria-pressed="${isActive}"
                title="${escapeHTML(category.description)}"
            >
                ${escapeHTML(category.name)}
            </button>

        `;

    }).join("");


    categoryFilters.innerHTML = allButton + categoryButtons;


    categoryFilters.querySelectorAll("[data-category]").forEach(button => {

        button.addEventListener("click", () => {

            activeCategory = button.dataset.category;

            activeCondition = "all";

            updateConditionFilterButtons();

            renderCategories();

            renderProducts();

        });

    });

}


/* =========================================================
   11. PRODUCT CATEGORY MATCHING
========================================================= */

function matchesCategory(product) {

    if (activeCategory === "all") {
        return true;
    }

    const selectedCategory = categories.find(category => {

        return String(category.id) === String(activeCategory);

    });

    if (!selectedCategory) {
        return false;
    }

    const productCategoryId = String(
        product.categoryId || ""
    );

    const productCategoryName = normalizeText(
        getProductCategoryName(product)
    );

    const selectedCategoryName = normalizeText(
        selectedCategory.name
    );

    return (
        productCategoryId === String(selectedCategory.id) ||
        productCategoryName === selectedCategoryName ||
        productCategoryName === normalizeText(selectedCategory.id)
    );

}


/* =========================================================
   12. CONDITION FILTER VISIBILITY
========================================================= */

function updateConditionFilterButtons() {

    if (!conditionFilters) {
        return;
    }

    const categoryProducts = products.filter(matchesCategory);

    const hasIPhones = categoryProducts.some(isIPhone);

    const hasOtherProducts = categoryProducts.some(product => {

        return !isIPhone(product);

    });

    // Only show iPhone condition filters when the selected
    // category contains iPhones and no unrelated products.

    const shouldShowFilters =
        hasIPhones && !hasOtherProducts;

    conditionFilters.hidden = !shouldShowFilters;

    if (!shouldShowFilters) {

        activeCondition = "all";

    }

    conditionFilters.querySelectorAll("[data-condition]").forEach(button => {

        button.classList.toggle(
            "active",
            button.dataset.condition === activeCondition
        );

    });

}


/* =========================================================
   13. PRODUCT FILTERING
========================================================= */

function getFilteredProducts() {

    const searchTerm = searchInput
        ? normalizeText(searchInput.value)
        : "";

    let filtered = products.filter(product => {

        if (!product.isActive) {
            return false;
        }

        if (!matchesCategory(product)) {
            return false;
        }

        if (
            activeCondition !== "all" &&
            (
                !isIPhone(product) ||
                normalizeText(product.condition) !== normalizeText(activeCondition)
            )
        ) {

            return false;

        }

        const searchableContent = [

            product.name,

            product.model,

            product.brand,

            product.category,

            product.categoryName,

            product.subcategory,

            product.description,

            product.storage,

            product.condition,

            product.availability,

            product.specifications,

            product.size,

            product.colour,

            product.material

        ].join(" ").toLowerCase();

        return searchableContent.includes(searchTerm);

    });


    if (sortSelect && sortSelect.value === "low") {

        filtered.sort((a, b) => a.price - b.price);

    } else if (sortSelect && sortSelect.value === "high") {

        filtered.sort((a, b) => b.price - a.price);

    }

    return filtered;

}


/* =========================================================
   14. PRODUCT CARD DISPLAY
========================================================= */

function renderProducts() {

    if (!productGrid) {
        return;
    }

    updateConditionFilterButtons();

    const filteredProducts = getFilteredProducts();

    if (filteredProducts.length === 0) {

        productGrid.innerHTML = `

            <div class="empty-cart">

                <span>⌕</span>

                <h3>No matching products found</h3>

                <p>
                    Try another search or select a different category.
                </p>

            </div>

        `;

        return;

    }


    productGrid.innerHTML = filteredProducts.map(product => {

        const iphone = isIPhone(product);

        const conditionClass =
            product.condition === "UK-used"
                ? "used"
                : "";

        const conditionBadge = iphone && product.condition
            ? `
                <span class="condition-badge ${conditionClass}">
                    ${escapeHTML(product.condition)}
                </span>
            `
            : "";

        const productLabel = iphone
            ? "APPLE IPHONE"
            : escapeHTML(product.brand || product.categoryName || "PRODUCT");

        const metaParts = [];

        if (product.storage) {
            metaParts.push(product.storage);
        }

        if (product.size) {
            metaParts.push(product.size);
        }

        if (product.colour) {
            metaParts.push(product.colour);
        }

        const meta = metaParts.length
            ? metaParts.join(" · ")
            : escapeHTML(getProductCategoryName(product));

        const unavailable = !isProductAvailable(product);

        return `

            <article
                class="product-card"
                data-product="${escapeHTML(product.id)}"
            >

                <div class="product-image">

                    ${conditionBadge}

                    <img
                        src="${escapeHTML(product.image)}"
                        alt="${escapeHTML(product.name)}"
                        loading="lazy"
                    >

                </div>

                <div class="product-info">

                    <span class="model">
                        ${productLabel}
                    </span>

                    <h3>
                        ${escapeHTML(product.name)}
                    </h3>

                    <div class="product-meta">
                        ${meta}
                    </div>

                    <div class="product-meta">
                        ${escapeHTML(product.availability)}
                    </div>

                    <div class="product-bottom">

                        <span class="price">
                            ${formatMoney(product.price)}
                        </span>

                        <button
                            class="add-button"
                            type="button"
                            data-add="${escapeHTML(product.id)}"
                            aria-label="Add ${escapeHTML(product.name)} to cart"
                            ${unavailable ? "disabled" : ""}
                        >
                            +
                        </button>

                    </div>

                    <button
                        class="view-details-button"
                        type="button"
                        data-view-details="${escapeHTML(product.id)}"
                    >
                        View Product Details
                    </button>

                </div>

            </article>

        `;

    }).join("");


    productGrid.querySelectorAll(".product-image img").forEach(image => {

        image.addEventListener("error", () => {

            image.src = FALLBACK_IMAGE;

        }, { once: true });

    });

}


/* =========================================================
   15. PRODUCT DETAILS MODAL
========================================================= */

function setSpecificationVisibility(element, visible) {

    if (!element) {
        return;
    }

    const row = element.closest(".specification-item");

    if (row) {
        row.hidden = !visible;
    }

}


function openProductModal(productId) {

    const product = findProduct(productId);

    if (!product || !productModal) {
        return;
    }

    activeModalProduct = product;

    const iphone = isIPhone(product);


    if (modalProductImage) {

        modalProductImage.style.visibility = "visible";

        modalProductImage.src = product.image;

        modalProductImage.alt = product.name;

    }

    if (modalProductCondition) {

        modalProductCondition.textContent = product.condition || "";

        modalProductCondition.hidden = !iphone || !product.condition;

        modalProductCondition.classList.toggle(
            "used",
            product.condition === "UK-used"
        );

    }

    if (modalProductName) {

        modalProductName.textContent = product.name;

    }

    if (modalProductPrice) {

        modalProductPrice.textContent = formatMoney(product.price);

    }

    if (modalProductDescription) {

        modalProductDescription.textContent = product.description;

    }


    if (modalProductConditionText) {

        modalProductConditionText.textContent =
            iphone ? product.condition || "Not specified" : "Not applicable";

        setSpecificationVisibility(
            modalProductConditionText,
            iphone
        );

    }


    if (modalProductStorage) {

        modalProductStorage.textContent =
            product.storage || "Not specified";

        setSpecificationVisibility(
            modalProductStorage,
            Boolean(product.storage)
        );

    }


    if (modalProductBattery) {

        modalProductBattery.textContent =
            product.battery || "Not specified";

        setSpecificationVisibility(
            modalProductBattery,
            iphone && Boolean(product.battery)
        );

    }


    if (modalProductWarranty) {

        modalProductWarranty.textContent =
            product.warranty || "Not specified";

        setSpecificationVisibility(
            modalProductWarranty,
            Boolean(product.warranty)
        );

    }


    if (modalProductAvailability) {

        modalProductAvailability.textContent =
            product.availability;

    }


    // Display general specifications where available.
    // The existing HTML does not have a separate specifications
    // field, so include it in the product description.

    if (
        modalProductDescription &&
        product.specifications
    ) {

        modalProductDescription.textContent +=
            "\n\nSpecifications: " + product.specifications;

    }


    if (modalAddToCart) {

        modalAddToCart.disabled = !isProductAvailable(product);

        modalAddToCart.textContent =
            isProductAvailable(product)
                ? "Add to Shopping Cart"
                : "Currently Unavailable";

    }


    productModal.classList.add("active");

    document.body.classList.add("product-modal-open");

    productModal.setAttribute("aria-hidden", "false");

}


function closeProductModal() {

    if (!productModal) {
        return;
    }

    productModal.classList.remove("active");

    document.body.classList.remove("product-modal-open");

    productModal.setAttribute("aria-hidden", "true");

    activeModalProduct = null;

}


if (productModalBackdrop) {

    productModalBackdrop.addEventListener(
        "click",
        closeProductModal
    );

}


if (closeProductModalButton) {

    closeProductModalButton.addEventListener(
        "click",
        closeProductModal
    );

}


if (modalProductImage) {

    modalProductImage.addEventListener("error", () => {

        modalProductImage.src = FALLBACK_IMAGE;

    });

}


/* =========================================================
   16. CART STORAGE
========================================================= */

function loadCart() {

    try {

        const savedCart = localStorage.getItem(STORAGE_KEY);

        if (!savedCart) {
            return [];
        }

        const parsedCart = JSON.parse(savedCart);

        if (!Array.isArray(parsedCart)) {
            return [];
        }

        return parsedCart
            .filter(item => {

                return (
                    item &&
                    item.id !== undefined &&
                    Number.isInteger(Number(item.qty)) &&
                    Number(item.qty) > 0
                );

            })
            .map(item => ({

                id: String(item.id),

                qty: Math.min(
                    Number(item.qty),
                    MAX_CART_QUANTITY
                )

            }));

    } catch (error) {

        console.error(
            "Could not load saved cart:",
            error
        );

        return [];

    }

}


function saveCart() {

    try {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(
                cart.map(item => ({

                    id: String(item.id),

                    qty: item.qty

                }))
            )
        );

    } catch (error) {

        console.error(
            "Could not save cart:",
            error
        );

        showToast(
            "Your cart could not be saved in this browser."
        );

    }

}


/* =========================================================
   17. CART SYNCHRONIZATION
========================================================= */

function synchronizeCartWithProducts() {

    const updatedCart = [];

    cart.forEach(cartItem => {

        const latestProduct = findProduct(cartItem.id);

        if (!latestProduct) {
            return;
        }

        if (!isProductAvailable(latestProduct)) {
            return;
        }

        updatedCart.push({

            id: String(latestProduct.id),

            qty: Math.min(
                Math.max(1, Number(cartItem.qty) || 1),
                MAX_CART_QUANTITY
            )

        });

    });

    cart = updatedCart;

    saveCart();

}


/* =========================================================
   18. CART PRODUCT RESOLUTION
========================================================= */

function getResolvedCart() {

    return cart
        .map(item => {

            const product = findProduct(item.id);

            if (!product) {
                return null;
            }

            return {

                ...product,

                qty: item.qty

            };

        })
        .filter(Boolean);

}


function getCartQuantity() {

    return cart.reduce((total, item) => {

        return total + item.qty;

    }, 0);

}


function getCartSubtotal() {

    return getResolvedCart().reduce((total, item) => {

        return total + (item.price * item.qty);

    }, 0);

}


/* =========================================================
   19. CART DISPLAY
========================================================= */

function updateCart() {

    const quantity = getCartQuantity();

    const resolvedCart = getResolvedCart();

    const subtotal = getCartSubtotal();


    if (cartCount) {

        cartCount.textContent = quantity;

    }

    if (cartTotal) {

        cartTotal.textContent = formatMoney(subtotal);

    }

    if (checkoutButton) {

        checkoutButton.disabled =
            resolvedCart.length === 0;

    }


    if (!cartItemsContainer) {

        saveCart();

        return;

    }


    if (resolvedCart.length === 0) {

        cartItemsContainer.innerHTML = `

            <div class="empty-cart">

                <span>⌑</span>

                <h3>Your cart is empty</h3>

                <p>
                    Explore our products and add something you love.
                </p>

            </div>

        `;

        saveCart();

        return;

    }


    cartItemsContainer.innerHTML = resolvedCart.map(item => `

        <div class="cart-line">

            <img
                src="${escapeHTML(item.image)}"
                alt="${escapeHTML(item.name)}"
            >

            <div>

                <h4>${escapeHTML(item.name)}</h4>

                <small>
                    ${escapeHTML(getProductCategoryName(item))}
                </small>

                <br>

                <strong>
                    ${formatMoney(item.price * item.qty)}
                </strong>

                <div class="cart-quantity">

                    <button
                        type="button"
                        data-quantity-minus="${escapeHTML(item.id)}"
                        aria-label="Decrease quantity"
                    >
                        −
                    </button>

                    <span>${item.qty}</span>

                    <button
                        type="button"
                        data-quantity-plus="${escapeHTML(item.id)}"
                        aria-label="Increase quantity"
                    >
                        +
                    </button>

                </div>

            </div>

            <button
                class="remove-item"
                type="button"
                data-remove="${escapeHTML(item.id)}"
                aria-label="Remove product"
            >
                ×
            </button>

        </div>

    `).join("");


    cartItemsContainer.querySelectorAll("img").forEach(image => {

        image.addEventListener("error", () => {

            image.src = FALLBACK_IMAGE;

        }, { once: true });

    });


    saveCart();

}


/* =========================================================
   20. ADD TO CART
========================================================= */

function addToCart(productId) {

    const product = findProduct(productId);

    if (!product) {

        showToast("This product could not be found.");

        return false;

    }

    if (!isProductAvailable(product)) {

        showToast("This product is currently unavailable.");

        return false;

    }


    const existingItem = cart.find(item => {

        return String(item.id) === String(product.id);

    });


    if (existingItem) {

        if (existingItem.qty >= MAX_CART_QUANTITY) {

            showToast("Maximum quantity reached.");

            return false;

        }

        existingItem.qty += 1;

    } else {

        cart.push({

            id: String(product.id),

            qty: 1

        });

    }


    updateCart();

    showToast(`${product.name} added to your cart.`);

    return true;

}


/* =========================================================
   21. PRODUCT GRID EVENTS
========================================================= */

if (productGrid) {

    productGrid.addEventListener("click", event => {

        const addButton = event.target.closest("[data-add]");

        const detailsButton = event.target.closest("[data-view-details]");


        if (addButton) {

            addToCart(addButton.dataset.add);

            return;

        }


        if (detailsButton) {

            openProductModal(
                detailsButton.dataset.viewDetails
            );

            return;

        }


        const productCard = event.target.closest("[data-product]");

        if (productCard) {

            openProductModal(
                productCard.dataset.product
            );

        }

    });

}


/* =========================================================
   22. PRODUCT MODAL ADD TO CART
========================================================= */

if (modalAddToCart) {

    modalAddToCart.addEventListener("click", () => {

        if (!activeModalProduct) {
            return;
        }

        const added = addToCart(activeModalProduct.id);

        if (added) {

            closeProductModal();

        }

    });

}


/* =========================================================
   23. CART QUANTITY AND REMOVAL
========================================================= */

if (cartItemsContainer) {

    cartItemsContainer.addEventListener("click", event => {

        const plusButton =
            event.target.closest("[data-quantity-plus]");

        const minusButton =
            event.target.closest("[data-quantity-minus]");

        const removeButton =
            event.target.closest("[data-remove]");


        if (plusButton) {

            const item = cart.find(item => {

                return String(item.id) === String(
                    plusButton.dataset.quantityPlus
                );

            });

            if (item && item.qty < MAX_CART_QUANTITY) {

                item.qty += 1;

                updateCart();

            } else if (item) {

                showToast("Maximum quantity reached.");

            }

            return;

        }


        if (minusButton) {

            const item = cart.find(item => {

                return String(item.id) === String(
                    minusButton.dataset.quantityMinus
                );

            });

            if (item) {

                item.qty -= 1;

                if (item.qty <= 0) {

                    cart = cart.filter(cartItem => {

                        return String(cartItem.id) !== String(item.id);

                    });

                }

                updateCart();

            }

            return;

        }


        if (removeButton) {

            const productId = removeButton.dataset.remove;

            cart = cart.filter(item => {

                return String(item.id) !== String(productId);

            });

            updateCart();

            showToast("Product removed from your cart.");

        }

    });

}


/* =========================================================
   24. IPHONE CONDITION FILTERS
========================================================= */

if (conditionFilters) {

    conditionFilters.addEventListener("click", event => {

        const button = event.target.closest("[data-condition]");

        if (!button) {
            return;
        }

        activeCondition = button.dataset.condition;

        updateConditionFilterButtons();

        renderProducts();

    });

}


/* =========================================================
   25. SEARCH AND SORT
========================================================= */

if (searchInput) {

    searchInput.addEventListener("input", renderProducts);

}


if (sortSelect) {

    sortSelect.addEventListener("change", renderProducts);

}


/* =========================================================
   26. SEARCH BUTTON
========================================================= */

if (searchFocusButton) {

    searchFocusButton.addEventListener("click", () => {

        const shopSection = document.getElementById("shop");

        if (shopSection) {

            shopSection.scrollIntoView({
                behavior: "smooth"
            });

        }

        setTimeout(() => {

            if (searchInput) {
                searchInput.focus();
            }

        }, 450);

    });

}


/* =========================================================
   27. CART OPEN AND CLOSE
========================================================= */

function openCart() {

    closeProductModal();

    document.body.classList.add("cart-open");

    if (cartDrawer) {

        cartDrawer.setAttribute("aria-hidden", "false");

    }

}


function closeCart() {

    document.body.classList.remove("cart-open");

    if (cartDrawer) {

        cartDrawer.setAttribute("aria-hidden", "true");

    }

}


if (openCartButton) {

    openCartButton.addEventListener("click", openCart);

}


if (closeCartButton) {

    closeCartButton.addEventListener("click", closeCart);

}


if (cartBackdrop) {

    cartBackdrop.addEventListener("click", closeCart);

}


/* =========================================================
   28. CHECKOUT SUMMARY
========================================================= */

function renderCheckoutSummary() {

    if (!checkoutOrderItems) {
        return;
    }

    const resolvedCart = getResolvedCart();

    if (resolvedCart.length === 0) {

        checkoutOrderItems.innerHTML = `
            <p>Your shopping cart is empty.</p>
        `;

        if (checkoutSubtotal) {
            checkoutSubtotal.textContent = formatMoney(0);
        }

        if (checkoutDeliveryFee) {
            checkoutDeliveryFee.textContent = formatMoney(0);
        }

        if (checkoutGrandTotal) {
            checkoutGrandTotal.textContent = formatMoney(0);
        }

        return;

    }


    checkoutOrderItems.innerHTML = resolvedCart.map(item => `

        <div class="checkout-order-item">

            <div>

                <div class="checkout-order-item-name">
                    ${escapeHTML(item.name)}
                </div>

                <div class="checkout-order-item-details">
                    ${escapeHTML(getProductCategoryName(item))}
                    · Quantity: ${item.qty}
                </div>

            </div>

            <div class="checkout-order-item-price">
                ${formatMoney(item.price * item.qty)}
            </div>

        </div>

    `).join("");


    updateCheckoutSummary();

}


/* =========================================================
   29. CHECKOUT TOTALS
========================================================= */

function updateCheckoutSummary() {

    const subtotal = getCartSubtotal();

    const deliveryMethod = checkoutDelivery
        ? checkoutDelivery.value
        : "";

    if (checkoutSubtotal) {

        checkoutSubtotal.textContent = formatMoney(subtotal);

    }


    if (deliveryMethod === "pickup") {

        if (checkoutDeliveryFee) {

            checkoutDeliveryFee.textContent = formatMoney(0);

        }

        if (checkoutGrandTotal) {

            checkoutGrandTotal.textContent =
                formatMoney(subtotal);

        }

    } else {

        if (checkoutDeliveryFee) {

            checkoutDeliveryFee.textContent = "To be confirmed";

        }

        if (checkoutGrandTotal) {

            checkoutGrandTotal.textContent = "To be confirmed";

        }

    }

}


/* =========================================================
   30. CHECKOUT DELIVERY FIELDS
========================================================= */

function updateCheckoutDeliveryFields() {

    if (!checkoutDeliveryFields || !checkoutDelivery) {
        return;
    }

    const isDelivery =
        checkoutDelivery.value === "delivery";

    const isPickup =
        checkoutDelivery.value === "pickup";

    checkoutDeliveryFields.hidden = !isDelivery;


    if (checkoutRegion) {

        checkoutRegion.required = isDelivery;

    }

    if (checkoutCity) {

        checkoutCity.required = isDelivery;

    }

    if (checkoutAddress) {

        checkoutAddress.required = isDelivery;

    }


    if (isPickup) {

        if (checkoutRegion) {
            checkoutRegion.value = "";
        }

        if (checkoutCity) {
            checkoutCity.value = "";
        }

        if (checkoutAddress) {
            checkoutAddress.value = "";
        }

    }


    updateCheckoutSummary();

}


if (checkoutDelivery) {

    checkoutDelivery.addEventListener(
        "change",
        updateCheckoutDeliveryFields
    );

}


/* =========================================================
   31. OPEN AND CLOSE CHECKOUT
========================================================= */

function openCheckout() {

    if (getResolvedCart().length === 0) {

        showToast("Your shopping cart is empty.");

        return;

    }

    closeCart();

    closeProductModal();

    renderCheckoutSummary();

    updateCheckoutDeliveryFields();

    if (checkoutModal) {

        checkoutModal.classList.add("active");

        checkoutModal.setAttribute("aria-hidden", "false");

        document.body.classList.add("checkout-open");

    }

}


function closeCheckout() {

    if (!checkoutModal) {
        return;
    }

    checkoutModal.classList.remove("active");

    checkoutModal.setAttribute("aria-hidden", "true");

    document.body.classList.remove("checkout-open");

}


if (checkoutButton) {

    checkoutButton.addEventListener("click", openCheckout);

}


if (closeCheckoutButton) {

    closeCheckoutButton.addEventListener("click", closeCheckout);

}


if (checkoutBackdrop) {

    checkoutBackdrop.addEventListener("click", closeCheckout);

}


/* =========================================================
   32. PAYMENT METHOD
========================================================= */

if (checkoutPayment) {

    checkoutPayment.addEventListener("change", () => {

        console.log(
            "Selected payment method:",
            checkoutPayment.value
        );

    });

}


/* =========================================================
   33. CHECKOUT FORM SUBMISSION
========================================================= */

if (checkoutForm) {

    checkoutForm.addEventListener("submit", event => {

        event.preventDefault();

        if (getResolvedCart().length === 0) {

            showToast("Your shopping cart is empty.");

            return;

        }

        if (!checkoutForm.reportValidity()) {
            return;
        }


        const deliveryMethod = checkoutDelivery
            ? checkoutDelivery.value
            : "";

        const paymentMethod = checkoutPayment
            ? checkoutPayment.value
            : "";


        if (!deliveryMethod) {

            showToast("Please select a delivery method.");

            return;

        }


        if (!paymentMethod) {

            showToast("Please select a payment method.");

            return;

        }


        if (deliveryMethod === "delivery") {

            showToast(
                "Delivery details are ready. Delivery pricing and order submission still need to be connected."
            );

            return;

        }


        showToast(
            "Your details are valid. Order submission and payment processing are not connected yet."
        );

    });

}


/* =========================================================
   34. MOBILE NAVIGATION
========================================================= */

if (menuToggle && mainNav) {

    menuToggle.addEventListener("click", () => {

        const isOpen = mainNav.classList.toggle("open");

        menuToggle.setAttribute(
            "aria-expanded",
            String(isOpen)
        );

    });


    mainNav.querySelectorAll("a").forEach(link => {

        link.addEventListener("click", () => {

            mainNav.classList.remove("open");

            menuToggle.setAttribute(
                "aria-expanded",
                "false"
            );

        });

    });

}


/* =========================================================
   35. WHATSAPP CONTACT
========================================================= */

if (contactButton) {

    contactButton.addEventListener("click", event => {

        const link =
            contactButton.getAttribute("href") || "";

        if (
            link === "https://wa.me/" ||
            link.endsWith("wa.me/")
        ) {

            event.preventDefault();

            showToast(
                "The shop's WhatsApp number has not been added yet."
            );

        }

    });

}


/* =========================================================
   36. FOOTER YEAR
========================================================= */

if (yearElement) {

    yearElement.textContent =
        new Date().getFullYear();

}


/* =========================================================
   37. KEYBOARD SUPPORT
========================================================= */

document.addEventListener("keydown", event => {

    if (event.key !== "Escape") {
        return;
    }

    closeCart();

    closeProductModal();

    closeCheckout();

    if (mainNav) {

        mainNav.classList.remove("open");

    }

    if (menuToggle) {

        menuToggle.setAttribute(
            "aria-expanded",
            "false"
        );

    }

});


/* =========================================================
   38. LOAD PRODUCTS FROM FIRESTORE
========================================================= */

async function loadProducts() {

    try {

        console.log(
            "Loading products from Firestore..."
        );

        const snapshot = await getDocs(
            collection(db, "products")
        );

        products = snapshot.docs
            .map(convertFirebaseProduct)
            .filter(product => {

                return product.isActive;

            });

        productsSource = "firebase";

        synchronizeCartWithProducts();

        renderProducts();

        updateCart();

        console.log(
            "Active Firestore products loaded:",
            products.length
        );


        if (products.length === 0) {

            console.log(
                "There are currently no active products in Firestore."
            );

        }

    } catch (error) {

        console.error(
            "Firestore product loading failed:",
            error
        );

        products = [];

        productsSource = "error";

        cart = [];

        saveCart();

        renderProducts();

        updateCart();

        showToast(
            "Products could not be loaded. Please check your Firestore connection and product permissions."
        );

    }

}


/* =========================================================
   39. INITIALIZE STOREFRONT
========================================================= */

async function initializeStorefront() {

    if (yearElement) {

        yearElement.textContent =
            new Date().getFullYear();

    }

    renderCategories();

    renderProducts();

    updateCart();

    await Promise.allSettled([

        loadCategories(),

        loadProducts()

    ]);

    updateConditionFilterButtons();

    renderCategories();

    renderProducts();

    updateCart();

    console.log(
        "Mr.Sly's multi-category storefront initialized.",
        {
            productCount: products.length,
            categoryCount: categories.length,
            productSource: productsSource
        }
    );

}


initializeStorefront();
