
"use strict";

/* =========================================================
   MR.SLY'S IPHONE CENTRE
   MULTI-CATEGORY FIREBASE STOREFRONT

   Firebase:
   - Firestore products
   - Firestore categories
   - Firestore flash_sales

   Flash Sales:
   - Active promotion detection
   - Start/end date validation
   - Live countdown
   - Original and discounted prices
   - Discount percentage
   - Sale prices in product cards
   - Sale prices in product details
   - Sale prices in cart and checkout
   - Automatic expiry handling

   Existing features:
   - Dynamic categories
   - Multi-category products
   - Synchronized search fields
   - Product filtering and sorting
   - iPhone-specific condition filters
   - Product details modal
   - Persistent shopping cart
   - Checkout interface
   - Mobile navigation

   Image uploads: Cloudinary (admin dashboard only)
   Firebase Storage is NOT used.

   IMPORTANT:
   Checkout is currently a front-end interface.
   Real order submission and payment processing
   have not yet been connected.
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
let flashSales = [];

let cart = loadCart();

let activeCategory = "all";
let activeCondition = "all";
let activeModalProduct = null;

let productsSource = "loading";
let toastTimer = null;
let flashSaleTimer = null;

let lastFlashSaleSignature = "";


/* =========================================================
   3. WEBSITE ELEMENTS
========================================================= */

const productGrid = document.getElementById("productGrid");

const newArrivalsGrid =
    document.getElementById("newArrivalsGrid");

const newArrivalsSection =
    document.getElementById("new-arrivals");

const searchInput = document.getElementById("searchInput");

const searchInputSecondary =
    document.getElementById("searchInputSecondary");

const sortSelect = document.getElementById("sortSelect");

const categoryFilters =
    document.getElementById("categoryFilters");

const conditionFilters =
    document.getElementById("conditionFilters");

const flashSalesSection =
    document.getElementById("flash-sales");

const flashSalesGrid =
    document.getElementById("flashSalesGrid");

const cartCount = document.getElementById("cartCount");

const cartTotal = document.getElementById("cartTotal");

const cartItemsContainer =
    document.getElementById("cartItems");

const checkoutButton =
    document.getElementById("checkoutButton");

const cartDrawer = document.getElementById("cartDrawer");

const openCartButton =
    document.getElementById("openCart");

const closeCartButton =
    document.getElementById("closeCart");

const cartBackdrop =
    document.getElementById("cartBackdrop");

const searchFocusButton =
    document.getElementById("searchFocus");

const searchOverlay =
    document.getElementById("searchModal");

const searchBackdrop =
    document.getElementById("searchModalBackdrop");

const closeSearchButton =
    document.getElementById("closeSearchModal");

const menuToggle = document.getElementById("menuToggle");

const mainNav = document.getElementById("mainNav");

const yearElement = document.getElementById("year");


/* =========================================================
   4. CHECKOUT ELEMENTS
========================================================= */

const checkoutModal =
    document.getElementById("checkoutModal");

const checkoutBackdrop =
    document.getElementById("checkoutBackdrop");

const closeCheckoutButton =
    document.getElementById("closeCheckout");

const checkoutForm =
    document.getElementById("checkoutForm");

const checkoutDelivery =
    document.getElementById("checkoutDelivery");

const checkoutDeliveryFields =
    document.getElementById("checkoutDeliveryFields");

const checkoutRegion =
    document.getElementById("checkoutRegion");

const checkoutCity =
    document.getElementById("checkoutCity");

const checkoutAddress =
    document.getElementById("checkoutAddress");

const checkoutPayment =
    document.getElementById("checkoutPayment");

const checkoutOrderItems =
    document.getElementById("checkoutOrderItems");

const checkoutSubtotal =
    document.getElementById("checkoutSubtotal");

const checkoutDeliveryFee =
    document.getElementById("checkoutDeliveryFee");

const checkoutGrandTotal =
    document.getElementById("checkoutGrandTotal");

const placeOrderButton =
    document.getElementById("placeOrderButton");


/* =========================================================
   5. PRODUCT DETAILS MODAL ELEMENTS
========================================================= */

const productModal =
    document.getElementById("productModal");

const productModalBackdrop =
    document.getElementById("productModalBackdrop");

const closeProductModalButton =
    document.getElementById("closeProductModal");

const modalProductImage =
    document.getElementById("modalProductImage");

const modalProductCondition =
    document.getElementById("modalProductCondition");

const modalProductName =
    document.getElementById("modalProductName");

const modalProductPrice =
    document.getElementById("modalProductPrice");

const modalProductDescription =
    document.getElementById("modalProductDescription");

const modalProductConditionText =
    document.getElementById("modalProductConditionText");

const modalProductStorage =
    document.getElementById("modalProductStorage");

const modalProductBattery =
    document.getElementById("modalProductBattery");

const modalProductWarranty =
    document.getElementById("modalProductWarranty");

const modalProductAvailability =
    document.getElementById("modalProductAvailability");

const modalAddToCart =
    document.getElementById("modalAddToCart");


/* =========================================================
   6. GENERAL HELPERS
========================================================= */

function formatMoney(amount) {

    const value = Number(amount);

    return "GH₵" + (
        Number.isFinite(value) ? value : 0
    ).toLocaleString("en-GH", {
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


function getCategoryById(categoryId) {

    return categories.find(category => {

        return String(category.id) === String(categoryId);

    }) || null;

}


/* =========================================================
   7. PRODUCT HELPERS
========================================================= */

function isIPhone(product) {

    const name = normalizeText(product.name);

    const model = normalizeText(product.model);

    const category = normalizeText(
        getProductCategoryName(product)
    );

    return (
        name.includes("iphone") ||
        model.includes("iphone") ||
        category === "iphone" ||
        category.includes("iphone")
    );

}


function isProductAvailable(product) {

    if (!product) {
        return false;
    }

    const availability = normalizeText(
        product.availability
    );

    const unavailableStatuses = [
        "out of stock",
        "unavailable",
        "sold out",
        "inactive",
        "not available"
    ];

    if (unavailableStatuses.includes(availability)) {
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

    if (!product) {
        return "Uncategorised";
    }

    if (product.categoryName) {
        return product.categoryName;
    }

    const categoryId = product.categoryId;

    if (categoryId) {

        const category = getCategoryById(categoryId);

        if (category) {
            return category.name;
        }

    }

    const categoryValue = product.category;

    if (categoryValue) {

        const matchingCategory = categories.find(category => {

            return (
                normalizeText(category.name) ===
                normalizeText(categoryValue)
            ) || (
                String(category.id) === String(categoryValue)
            );

        });

        if (matchingCategory) {
            return matchingCategory.name;
        }

        return String(categoryValue);

    }

    return "Uncategorised";

}


function getProductImage(product) {

    if (!product) {
        return FALLBACK_IMAGE;
    }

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


function getProductStockLabel(product) {

    if (!product) {
        return "Unavailable";
    }

    if (!isProductAvailable(product)) {
        return "Out of Stock";
    }

    if (
        typeof product.stock === "number" &&
        product.stock > 0 &&
        product.stock <= 3
    ) {
        return `Only ${product.stock} left`;
    }

    return product.availability || "Available";

}


/* =========================================================
   8. FIRESTORE PRODUCT CONVERSION
========================================================= */

function convertFirebaseProduct(documentSnapshot) {

    const data = documentSnapshot.data();

    const price = Number(data.price ?? 0);

    const rawCategory =
        typeof data.category === "string"
            ? data.category
            : "";

    const categoryId = String(
        data.categoryId ||
        data.category_id ||
        (
            data.categoryId === 0
                ? data.categoryId
                : ""
        ) ||
        ""
    );

    const categoryName =
        data.categoryName ||
        data.categoryTitle ||
        data.category_name ||
        (
            rawCategory && !categoryId
                ? rawCategory
                : ""
        );

    // Support both stock field names.
    // The admin dashboard may use stockQuantity.

    const rawStock =
        data.stock ??
        data.stockQuantity ??
        data.stock_quantity ??
        null;

    const stockValue =
        rawStock === null || rawStock === undefined
            ? null
            : Number(rawStock);

    const stock =
        stockValue !== null && Number.isFinite(stockValue)
            ? stockValue
            : null;

    let availability = data.availability || "";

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
            rawCategory ||
            categoryName ||
            categoryId,

        categoryId,

        categoryName,

        subcategory:
            data.subcategory ||
            data.subcategoryName ||
            data.subcategory_name ||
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
          data.isActive !== false &&
          data.is_active !== false &&
          data.active !== false,

    };

}


/* =========================================================
   9. CATEGORY CONVERSION
========================================================= */

function convertFirebaseCategory(documentSnapshot) {

    const data = documentSnapshot.data();

    const orderValue = Number(
        data.order ?? data.sortOrder ?? data.sort_order ?? 9999
    );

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
            data.active !== false &&
            data.is_active !== false,

        order:
            Number.isFinite(orderValue)
                ? orderValue
                : 9999

    };

}


/* =========================================================
   10. FLASH SALE DATE HELPERS
========================================================= */

function convertFirestoreDate(value) {

    if (!value) {
        return null;
    }

    // Firestore Timestamp

    if (typeof value.toDate === "function") {

        const date = value.toDate();

        return Number.isNaN(date.getTime())
            ? null
            : date;

    }

    // JavaScript Date

    if (value instanceof Date) {

        return Number.isNaN(value.getTime())
            ? null
            : value;

    }

    // Timestamp-like object

    if (
        typeof value.seconds === "number"
    ) {

        const date = new Date(value.seconds * 1000);

        return Number.isNaN(date.getTime())
            ? null
            : date;

    }

    // ISO date string or timestamp

    const date = new Date(value);

    return Number.isNaN(date.getTime())
        ? null
        : date;

}


function convertFirebaseFlashSale(documentSnapshot) {

    const data = documentSnapshot.data();

    const discountedPrice = Number(
        data.discountedPrice
    );

    return {

        id: documentSnapshot.id,

        productId: String(data.productId || ""),

        discountedPrice,

        startAt: convertFirestoreDate(data.startAt),

        endAt: convertFirestoreDate(data.endAt),

        isActive: data.isActive === true

    };

}


/* =========================================================
   11. FLASH SALE RESOLUTION
========================================================= */

function getActiveFlashSale(product) {

    if (!product || !isProductAvailable(product)) {
        return null;
    }

    const now = Date.now();

    const matchingSale = flashSales.find(sale => {

        if (!sale.isActive) {
            return false;
        }

        if (
            String(sale.productId) !== String(product.id)
        ) {
            return false;
        }

        if (
            !sale.startAt ||
            !sale.endAt
        ) {
            return false;
        }

        const startTime = sale.startAt.getTime();

        const endTime = sale.endAt.getTime();

        if (
            !Number.isFinite(startTime) ||
            !Number.isFinite(endTime) ||
            endTime <= startTime
        ) {
            return false;
        }

        if (now < startTime || now >= endTime) {
            return false;
        }

        if (
            !Number.isFinite(sale.discountedPrice) ||
            sale.discountedPrice <= 0 ||
            sale.discountedPrice >= product.price
        ) {
            return false;
        }

        return true;

    });

    return matchingSale || null;

}


function getProductSellingPrice(product) {

    const sale = getActiveFlashSale(product);

    return sale
        ? sale.discountedPrice
        : product.price;

}


function getDiscountPercentage(product, sale) {

    if (!product || !sale || product.price <= 0) {
        return 0;
    }

    return Math.round(
        ((product.price - sale.discountedPrice) /
            product.price) * 100
    );

}


function getProductPriceHTML(product) {

    const sale = getActiveFlashSale(product);

    if (!sale) {

        return `
            <span class="price">
                ${formatMoney(product.price)}
            </span>
        `;

    }

    const percentage = getDiscountPercentage(
        product,
        sale
    );

    return `

        <span class="price sale-price">
            ${formatMoney(sale.discountedPrice)}
        </span>

        <span class="original-price">
            ${formatMoney(product.price)}
        </span>

        <span class="discount-badge">
            -${percentage}%
        </span>

    `;

}


function formatCountdown(milliseconds) {

    const totalSeconds = Math.max(
        0,
        Math.floor(milliseconds / 1000)
    );

    const days = Math.floor(totalSeconds / 86400);

    const hours = Math.floor(
        (totalSeconds % 86400) / 3600
    );

    const minutes = Math.floor(
        (totalSeconds % 3600) / 60
    );

    const seconds = totalSeconds % 60;

    const pad = value => String(value).padStart(2, "0");

    if (days > 0) {

        return `${days}d ${pad(hours)}h ${pad(minutes)}m`;

    }

    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;

}


/* =========================================================
   12. LOAD CATEGORIES FROM FIRESTORE
========================================================= */

async function loadCategories() {

    try {

        console.log("Loading Firestore categories...");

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

        renderProducts();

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

        renderProducts();

        showToast(
            "Categories could not be loaded. Check Firestore category permissions."
        );

    }

}


/* =========================================================
   13. LOAD FLASH SALES FROM FIRESTORE
========================================================= */

async function loadFlashSales() {

    try {

        console.log("Loading Flash Sales from Firestore...");

        const snapshot = await getDocs(
            collection(db, "flash_sales")
        );

        flashSales = snapshot.docs
            .map(convertFirebaseFlashSale)
            .filter(sale => {

                return (
                    sale.productId &&
                    sale.isActive &&
                    sale.startAt &&
                    sale.endAt
                );

            });

        console.log(
            "Flash Sales loaded:",
            flashSales.length
        );

        renderFlashSales();
       
        renderProducts();
       
        renderNewArrivals();

    } catch (error) {

        console.error(
            "Flash Sales loading failed:",
            error
        );

        flashSales = [];

        renderFlashSales();

        // Flash Sale loading failure should not stop
        // the rest of the storefront from working.

    }

}



/* =========================================================
   14. RENDER FLASH SALES
========================================================= */

function renderFlashSales() {

    const liveSales = [];

    flashSales.forEach(sale => {

        const product = findProduct(sale.productId);

        if (!product) {
            return;
        }

        const activeSale = getActiveFlashSale(product);

        if (
            activeSale &&
            activeSale.id === sale.id
        ) {

            liveSales.push({
                product,
                sale
            });

        }

    });

    const signature = liveSales
        .map(item => item.sale.id)
        .sort()
        .join("|");

    lastFlashSaleSignature = signature;

    if (!flashSalesSection || !flashSalesGrid) {
        return;
    }

    if (liveSales.length === 0) {

        flashSalesSection.hidden = true;
        flashSalesGrid.innerHTML = "";

        return;

    }

    flashSalesSection.hidden = false;

    flashSalesGrid.innerHTML = liveSales.map(item => {

        const product = item.product;
        const sale = item.sale;

        const percentage = getDiscountPercentage(
            product,
            sale
        );

        const remainingTime =
            sale.endAt.getTime() - Date.now();

        const unavailable = !isProductAvailable(product);

        return `

            <article
                class="product-card flash-sale-card"
                data-product="${escapeHTML(product.id)}"
            >

                <div class="product-image">

                    <span class="flash-sale-product-label">
                        FLASH SALE
                    </span>

                    <span class="discount-badge">
                        -${percentage}%
                    </span>

                    <img
                        src="${escapeHTML(product.image)}"
                        alt="${escapeHTML(product.name)}"
                        loading="lazy"
                    >

                </div>

                <div class="product-info">

                    <span class="model">
                        ${escapeHTML(
                            product.brand ||
                            getProductCategoryName(product)
                        )}
                    </span>

                    <h3>
                        ${escapeHTML(product.name)}
                    </h3>

                    <div class="product-meta">
                        ${escapeHTML(getProductCategoryName(product))}
                    </div>

                    <div class="flash-sale-prices">

                        <span class="price sale-price">
                            ${formatMoney(sale.discountedPrice)}
                        </span>

                        <span class="original-price">
                            ${formatMoney(product.price)}
                        </span>

                    </div>

                    <div class="flash-sale-countdown">

                        <span>Offer ends in</span>

                        <strong
                            data-sale-countdown="${escapeHTML(sale.id)}"
                        >
                            ${formatCountdown(remainingTime)}
                        </strong>

                    </div>

                    <div class="product-bottom">

                        <span class="product-meta">
                            ${escapeHTML(getProductStockLabel(product))}
                        </span>

                        <button
                            class="add-to-cart ${unavailable ? "out-of-stock" : ""}"
                            type="button"
                            data-add="${escapeHTML(product.id)}"
                            aria-label="${unavailable ? "Out of stock" : "Add " + escapeHTML(product.name) + " to cart"}"
                            ${unavailable ? "disabled" : ""}
                        >
                            ${unavailable ? "Out of Stock" : "Add to Cart"}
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

    flashSalesGrid
        .querySelectorAll("img")
        .forEach(image => {

            image.addEventListener("error", () => {

                image.src = FALLBACK_IMAGE;

            }, { once: true });

        });

}



/* =========================================================
   15. FLASH SALE COUNTDOWN UPDATER

   Updates countdowns on:
   - Normal product cards
   - Dedicated Flash Sale cards

   Automatically refreshes products when promotions
   start or expire.
========================================================= */

function updateFlashSaleCountdowns() {

    const now = Date.now();

    const currentLiveSales = [];

    flashSales.forEach(sale => {

        const product = findProduct(sale.productId);

        if (!product) {
            return;
        }

        const activeSale = getActiveFlashSale(product);

        if (
            activeSale &&
            activeSale.id === sale.id
        ) {

            currentLiveSales.push(sale);

        }

    });

    const signature = currentLiveSales
        .map(sale => sale.id)
        .sort()
        .join("|");


    // Detect a promotion that has started or expired.

    if (signature !== lastFlashSaleSignature) {

        renderFlashSales();

        renderProducts();

        updateCart();

        if (activeModalProduct) {

            openProductModal(activeModalProduct.id);

        }

        if (
            checkoutModal &&
            checkoutModal.classList.contains("active")
        ) {

            renderCheckoutSummary();

        }

        return;

    }


    // Update every countdown displayed on the storefront.
    // This includes both normal product cards and
    // dedicated Flash Sale cards.

    document
        .querySelectorAll("[data-sale-countdown]")
        .forEach(element => {

            const saleId = element.dataset.saleCountdown;

            const sale = flashSales.find(item => {

                return String(item.id) === String(saleId);

            });

            if (!sale || !sale.endAt) {
                return;
            }

            const remaining =
                sale.endAt.getTime() - now;

            element.textContent =
                formatCountdown(remaining);

        });

}


/* =========================================================
   16. CATEGORY DISPLAY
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
            aria-pressed="${activeCategory === "all"}"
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

    categoryFilters.innerHTML =
        allButton + categoryButtons;

    categoryFilters
        .querySelectorAll("[data-category]")
        .forEach(button => {

            button.addEventListener("click", () => {

                activeCategory = button.dataset.category;

                activeCondition = "all";

                renderCategories();

                updateConditionFilterButtons();

                renderProducts();

            });

        });

}


/* =========================================================
   17. PRODUCT CATEGORY MATCHING
========================================================= */

function matchesCategory(product) {

    if (activeCategory === "all") {
        return true;
    }

    const selectedCategory =
        getCategoryById(activeCategory);

    if (!selectedCategory) {
        return false;
    }

    const selectedId = String(selectedCategory.id);

    const selectedName = normalizeText(
        selectedCategory.name
    );

    const productCategoryId = String(
        product.categoryId || ""
    );

    const productCategory = String(
        product.category || ""
    );

    const productCategoryName = normalizeText(
        product.categoryName || ""
    );

    const productCategoryValue = normalizeText(
        product.category
    );

    return (

        productCategoryId === selectedId ||

        productCategory === selectedId ||

        productCategoryName === selectedName ||

        productCategoryValue === selectedName

    );

}


/* =========================================================
   18. CONDITION FILTER VISIBILITY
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

    const shouldShowFilters =
        hasIPhones && !hasOtherProducts;

    conditionFilters.hidden = !shouldShowFilters;

    if (!shouldShowFilters) {
        activeCondition = "all";
    }

    conditionFilters
        .querySelectorAll("[data-condition]")
        .forEach(button => {

            const isActive =
                button.dataset.condition === activeCondition;

            button.classList.toggle("active", isActive);

            button.setAttribute(
                "aria-pressed",
                String(isActive)
            );

        });

}


/* =========================================================
   19. SEARCH AND PRODUCT FILTERING
========================================================= */

function getCurrentSearchTerm() {

    const primaryValue = searchInput
        ? searchInput.value
        : "";

    const secondaryValue = searchInputSecondary
        ? searchInputSecondary.value
        : "";

    return normalizeText(
        primaryValue || secondaryValue
    );

}


function getFilteredProducts() {

    const searchTerm = getCurrentSearchTerm();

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
                normalizeText(product.condition) !==
                normalizeText(activeCondition)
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
            getProductCategoryName(product),
            product.subcategory,
            product.description,
            product.storage,
            product.condition,
            product.availability,
            product.specifications,
            product.size,
            product.colour,
            product.material,
            product.ingredients

        ].join(" ");

        return normalizeText(searchableContent)
            .includes(searchTerm);

    });


    if (sortSelect) {

        if (sortSelect.value === "low") {

            filtered.sort((a, b) => {

                return (
                    getProductSellingPrice(a) -
                    getProductSellingPrice(b)
                );

            });

        } else if (sortSelect.value === "high") {

            filtered.sort((a, b) => {

                return (
                    getProductSellingPrice(b) -
                    getProductSellingPrice(a)
                );

            });

        }

    }

    return filtered;

}



/* =========================================================
   20. PRODUCT CARD DISPLAY

   Active Flash Sales display:
   - Flash Sale badge
   - Discounted price
   - Original price
   - Discount percentage
   - Live countdown directly on the product card

   Shopping:
   - Full-width Add to Cart button
   - Added to Cart confirmation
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
            normalizeText(product.condition) === "uk-used"
                ? "used"
                : "";

        const conditionBadge =
            iphone && product.condition
                ? `
                    <span class="condition-badge ${conditionClass}">
                        ${escapeHTML(product.condition)}
                    </span>
                `
                : "";

        const productLabel = iphone
            ? "APPLE IPHONE"
            : escapeHTML(
                product.brand ||
                getProductCategoryName(product) ||
                "PRODUCT"
            );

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

        if (product.subcategory) {
            metaParts.push(product.subcategory);
        }

        const meta = metaParts.length
            ? escapeHTML(metaParts.join(" · "))
            : escapeHTML(getProductCategoryName(product));

        const unavailable = !isProductAvailable(product);

        const sale = getActiveFlashSale(product);

        const saleLabel = sale
            ? `
                <span class="flash-sale-product-label">
                    FLASH SALE
                </span>
            `
            : "";

        const saleCountdown = sale
            ? `
                <div class="flash-sale-countdown product-card-countdown">

                    <span>
                        <span class="countdown-clock">⏱</span>
                        Offer ends in
                    </span>

                    <strong
                        data-sale-countdown="${escapeHTML(sale.id)}"
                    >
                        ${formatCountdown(
                            sale.endAt.getTime() - Date.now()
                        )}
                    </strong>

                </div>
            `
            : "";

        return `

            <article
                class="product-card new-arrival-product-card"
                data-product="${escapeHTML(product.id)}"
            >

                <div class="product-image">

                    ${conditionBadge}

                    ${saleLabel}

                    <span class="new-arrival-badge">
                        NEW
                    </span>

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
                        ${escapeHTML(getProductStockLabel(product))}
                    </div>

                    <div class="product-bottom">

                        <div class="product-prices">
                            ${getProductPriceHTML(product)}
                        </div>

                        <button
                            class="add-to-cart ${unavailable ? "out-of-stock" : ""}"
                            type="button"
                            data-add="${escapeHTML(product.id)}"
                            aria-label="${unavailable ? "Out of stock" : "Add " + escapeHTML(product.name) + " to cart"}"
                            ${unavailable ? "disabled" : ""}
                        >
                            ${unavailable ? "Out of Stock" : "Add to Cart"}
                        </button>

                    </div>

                    ${saleCountdown}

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


    productGrid
        .querySelectorAll(".product-image img")
        .forEach(image => {

            image.addEventListener("error", () => {

                image.src = FALLBACK_IMAGE;

            }, { once: true });

        });

}





/* =========================================================
   NEW ARRIVALS DISPLAY
========================================================= */

function renderNewArrivals() {

    if (!newArrivalsGrid) {
        return;
    }

    // Only display products explicitly marked
    // as New Arrivals by the administrator.

    const newArrivalProducts = products
        .filter(product => {
            return product.isActive && product.isNewArrival === true;
        })
        .slice(0, 8);


    // Hide the entire section when no qualifying products exist.

    if (newArrivalProducts.length === 0) {

        if (newArrivalsSection) {
            newArrivalsSection.hidden = true;
        }

        newArrivalsGrid.innerHTML = "";

        return;
    }


    if (newArrivalsSection) {
        newArrivalsSection.hidden = false;
    }


    newArrivalsGrid.innerHTML =
        newArrivalProducts.map(product => {

            const iphone = isIPhone(product);

            const sale = getActiveFlashSale(product);

            const unavailable = !isProductAvailable(product);


            const conditionBadge =
                iphone && product.condition
                    ? `
                        <span class="condition-badge ${
                            normalizeText(product.condition) === "uk-used"
                                ? "used"
                                : ""
                        }">
                            ${escapeHTML(product.condition)}
                        </span>
                    `
                    : "";


            const newBadge = `
                <span class="new-arrival-badge">
                    NEW
                </span>
            `;


            const saleBadge = sale
                ? `
                    <span class="flash-sale-product-label">
                        FLASH SALE
                    </span>
                `
                : "";


            const saleCountdown = sale
                ? `
                    <div class="flash-sale-countdown product-card-countdown">

                        <span>
                            <span class="countdown-clock">⏱</span>
                            Offer ends in
                        </span>

                        <strong
                            data-sale-countdown="${escapeHTML(sale.id)}"
                        >
                            ${formatCountdown(
                                sale.endAt.getTime() - Date.now()
                            )}
                        </strong>

                    </div>
                `
                : "";


            return `

                <article
                    class="product-card new-arrival-product-card"
                    data-product="${escapeHTML(product.id)}"
                >

                    <div class="product-image">

                        ${conditionBadge}

                        ${saleBadge}

                        ${newBadge}

                        <img
                            src="${escapeHTML(product.image)}"
                            alt="${escapeHTML(product.name)}"
                            loading="lazy"
                        >

                    </div>


                    <div class="product-info">

                        <span class="model">
                            ${escapeHTML(
                                product.brand ||
                                getProductCategoryName(product)
                            )}
                        </span>

                        <h3>
                            ${escapeHTML(product.name)}
                        </h3>

                        <div class="product-meta">
                            ${escapeHTML(
                                getProductCategoryName(product)
                            )}
                        </div>

                        <div class="product-meta">
                            ${escapeHTML(getProductStockLabel(product))}
                        </div>


                        <div class="product-bottom">

                            <div class="product-prices">
                                ${getProductPriceHTML(product)}
                            </div>

                            <button
                                class="add-to-cart ${unavailable ? "out-of-stock" : ""}"
                                type="button"
                                data-add="${escapeHTML(product.id)}"
                                aria-label="${unavailable ? "Out of stock" : "Add " + escapeHTML(product.name) + " to cart"}"
                                ${unavailable ? "disabled" : ""}
                            >
                                ${unavailable ? "Out of Stock" : "Add to Cart"}
                            </button>
                            
                        </div>


                        ${saleCountdown}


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


    newArrivalsGrid
        .querySelectorAll("img")
        .forEach(image => {

            image.addEventListener(
                "error",
                () => {
                    image.src = FALLBACK_IMAGE;
                },
                { once: true }
            );

        });

}



/* =========================================================
   21. PRODUCT DETAILS MODAL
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

        modalProductCondition.textContent =
            product.condition || "";

        modalProductCondition.hidden =
            !iphone || !product.condition;

        modalProductCondition.classList.toggle(
            "used",
            normalizeText(product.condition) === "uk-used"
        );

    }


    if (modalProductName) {

        modalProductName.textContent = product.name;

    }


    if (modalProductPrice) {

        // Display the actual selling price and, when applicable,
        // the original price and discount.

        modalProductPrice.innerHTML =
            getProductPriceHTML(product);

    }


    if (modalProductDescription) {

        let description = product.description || "";

        if (product.specifications) {

            description +=
                "\n\nSpecifications: " +
                product.specifications;

        }

        if (product.size) {

            description +=
                "\n\nSize: " + product.size;

        }

        if (product.colour) {

            description +=
                "\n\nColour: " + product.colour;

        }

        if (product.material) {

            description +=
                "\n\nMaterial: " + product.material;

        }

        if (product.ingredients) {

            description +=
                "\n\nIngredients: " + product.ingredients;

        }

        modalProductDescription.textContent = description;

    }


    if (modalProductConditionText) {

        modalProductConditionText.textContent =
            iphone
                ? product.condition || "Not specified"
                : "Not applicable";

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
            getProductStockLabel(product);

    }


    if (modalAddToCart) {

        const available = isProductAvailable(product);

        modalAddToCart.disabled = !available;

        modalAddToCart.textContent = available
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
   22. CART STORAGE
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
   23. CART SYNCHRONIZATION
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
   24. CART PRODUCT RESOLUTION
========================================================= */

function getResolvedCart() {

    return cart
        .map(item => {

            const product = findProduct(item.id);

            if (!product) {
                return null;
            }

            const sale = getActiveFlashSale(product);

            const unitPrice = sale
                ? sale.discountedPrice
                : product.price;

            return {

                ...product,

                qty: item.qty,

                sale,

                unitPrice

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

        return total + (item.unitPrice * item.qty);

    }, 0);

}


/* =========================================================
   25. CART DISPLAY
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
                    ${formatMoney(item.unitPrice * item.qty)}
                </strong>

                ${
                    item.sale
                        ? `
                            <br>
                            <small class="original-price">
                                Regular price: ${formatMoney(item.price)}
                            </small>
                        `
                        : ""
                }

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


    cartItemsContainer
        .querySelectorAll("img")
        .forEach(image => {

            image.addEventListener("error", () => {

                image.src = FALLBACK_IMAGE;

            }, { once: true });

        });


    saveCart();

}



/* =========================================================
   26. ADD TO CART

   Features:
   - Adds products to the shopping cart
   - Checks availability
   - Checks maximum cart quantity
   - Checks available stock
   - Updates cart totals and item count
   - Shows temporary Added to Cart feedback
========================================================= */

function addToCart(productId, button = null) {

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


        if (
            typeof product.stock === "number" &&
            existingItem.qty >= product.stock
        ) {

            showToast(
                "You have reached the available stock quantity."
            );

            return false;

        }


        existingItem.qty += 1;

    } else {

        cart.push({

            id: String(product.id),

            qty: 1

        });

    }


    // Refresh cart count, totals and saved cart.

    updateCart();


    showToast(`${product.name} added to your cart.`);


    // Give the clicked product button temporary feedback.

    if (button) {

        const originalText = button.textContent;

        button.textContent = "Added to Cart";

        button.classList.add("added");

        button.disabled = true;


        setTimeout(() => {

            button.textContent = originalText;

            button.classList.remove("added");

            button.disabled = !isProductAvailable(product);

        }, 1000);

    }


    return true;

}




/* =========================================================
   27. PRODUCT GRID EVENTS
========================================================= */

if (productGrid) {

    productGrid.addEventListener("click", event => {

        const addButton =
            event.target.closest("[data-add]");

        const detailsButton =
            event.target.closest("[data-view-details]");


        // ADD PRODUCT TO CART

        if (addButton) {

            addToCart(
                addButton.dataset.add,
                addButton
            );

            return;

        }


        // OPEN PRODUCT DETAILS

        if (detailsButton) {

            openProductModal(
                detailsButton.dataset.viewDetails
            );

            return;

        }


        // CLICKING THE PRODUCT CARD ALSO OPENS DETAILS

        const productCard =
            event.target.closest("[data-product]");

        if (productCard) {

            openProductModal(
                productCard.dataset.product
            );

        }

    });

}




/* =========================================================
   28. FLASH SALES GRID EVENTS
========================================================= */

if (flashSalesGrid) {

    flashSalesGrid.addEventListener("click", event => {

        const addButton =
            event.target.closest("[data-add]");

        const detailsButton =
            event.target.closest("[data-view-details]");


        // ADD FLASH SALE PRODUCT TO CART

        if (addButton) {

            addToCart(
                addButton.dataset.add,
                addButton
            );

            return;

        }


        // OPEN PRODUCT DETAILS

        if (detailsButton) {

            openProductModal(
                detailsButton.dataset.viewDetails
            );

            return;

        }


        // CLICKING THE PRODUCT CARD ALSO OPENS DETAILS

        const productCard =
            event.target.closest("[data-product]");

        if (productCard) {

            openProductModal(
                productCard.dataset.product
            );

        }

    });

}




/* =========================================================
   NEW ARRIVALS GRID EVENTS
========================================================= */

if (newArrivalsGrid) {

    newArrivalsGrid.addEventListener("click", event => {

        const addButton =
            event.target.closest("[data-add]");

        const detailsButton =
            event.target.closest("[data-view-details]");


        // ADD NEW ARRIVAL TO CART

        if (addButton) {

            addToCart(
                addButton.dataset.add,
                addButton
            );

            return;

        }


        // OPEN PRODUCT DETAILS

        if (detailsButton) {

            openProductModal(
                detailsButton.dataset.viewDetails
            );

            return;

        }


        // CLICKING THE PRODUCT CARD ALSO OPENS DETAILS

        const productCard =
            event.target.closest("[data-product]");

        if (productCard) {

            openProductModal(
                productCard.dataset.product
            );

        }

    });

}



/* =========================================================
   29. PRODUCT MODAL ADD TO CART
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
   30. CART QUANTITY AND REMOVAL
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

            const product = item
                ? findProduct(item.id)
                : null;

            if (item && product && !isProductAvailable(product)) {

                showToast("This product is currently unavailable.");

                return;

            }

            if (item && item.qty >= MAX_CART_QUANTITY) {

                showToast("Maximum quantity reached.");

                return;

            }

            if (
                item &&
                product &&
                typeof product.stock === "number" &&
                item.qty >= product.stock
            ) {

                showToast("You have reached the available stock quantity.");

                return;

            }

            if (item) {

                item.qty += 1;

                updateCart();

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

                        return String(cartItem.id) !==
                            String(item.id);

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
   31. IPHONE CONDITION FILTERS
========================================================= */

if (conditionFilters) {

    conditionFilters.addEventListener("click", event => {

        const button =
            event.target.closest("[data-condition]");

        if (!button) {
            return;
        }

        activeCondition = button.dataset.condition;

        updateConditionFilterButtons();

        renderProducts();

    });

}


/* =========================================================
   32. SEARCH FIELD SYNCHRONIZATION
========================================================= */

function synchronizeSearchFields(source) {

    const value = source.value;

    if (searchInput && searchInput !== source) {

        searchInput.value = value;

    }

    if (
        searchInputSecondary &&
        searchInputSecondary !== source
    ) {

        searchInputSecondary.value = value;

    }

    renderProducts();

}


if (searchInput) {

    searchInput.addEventListener("input", () => {

        synchronizeSearchFields(searchInput);

    });

}


if (searchInputSecondary) {

    searchInputSecondary.addEventListener("input", () => {

        synchronizeSearchFields(searchInputSecondary);

    });

}


if (sortSelect) {

    sortSelect.addEventListener("change", renderProducts);

}



/* =========================================================
   33. SEARCH POPUP
========================================================= */

function openSearch() {

    if (!searchOverlay) {
        return;
    }

    // Close other open interfaces first.
    closeCart();
    closeProductModal();
    closeCheckout();

    searchOverlay.classList.add("active");

    searchOverlay.setAttribute(
        "aria-hidden",
        "false"
    );

    document.body.classList.add(
        "search-modal-open"
    );

    // Focus the search field.
    setTimeout(() => {

        if (searchInput) {
            searchInput.focus();
        }

    }, 150);

}


function closeSearch() {

    if (!searchOverlay) {
        return;
    }

    const wasOpen =
        searchOverlay.classList.contains("active");

    searchOverlay.classList.remove("active");

    searchOverlay.setAttribute(
        "aria-hidden",
        "true"
    );

    document.body.classList.remove(
        "search-modal-open"
    );

    // Return focus only when the popup was actually open.
    if (wasOpen && searchFocusButton) {
        searchFocusButton.focus();
    }

}


// OPEN SEARCH POPUP
if (searchFocusButton) {

    searchFocusButton.addEventListener(
        "click",
        openSearch
    );

}


// CLOSE BUTTON
if (closeSearchButton) {

    closeSearchButton.addEventListener(
        "click",
        closeSearch
    );

}


// CLICK OUTSIDE THE SEARCH CONTENT
if (searchBackdrop) {

    searchBackdrop.addEventListener(
        "click",
        closeSearch
    );

}


// PRESS ENTER TO VIEW SEARCH RESULTS
if (searchInput) {

    searchInput.addEventListener(
        "keydown",
        event => {

            if (event.key === "Enter") {

                event.preventDefault();

                closeSearch();

                const shopSection =
                    document.getElementById("shop");

                if (shopSection) {

                    shopSection.scrollIntoView({
                        behavior: "smooth",
                        block: "start"
                    });

                }

            }

        }
    );

}


/* =========================================================
   34. CART OPEN AND CLOSE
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
   35. CHECKOUT SUMMARY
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

                ${
                    item.sale
                        ? `
                            <div class="checkout-order-item-details">
                                Flash Sale price applied
                            </div>
                        `
                        : ""
                }

            </div>

            <div class="checkout-order-item-price">
                ${formatMoney(item.unitPrice * item.qty)}
            </div>

        </div>

    `).join("");


    updateCheckoutSummary();

}


/* =========================================================
   36. CHECKOUT TOTALS
========================================================= */

function updateCheckoutSummary() {

    const subtotal = getCartSubtotal();

    const deliveryMethod = checkoutDelivery
        ? checkoutDelivery.value
        : "";

    if (checkoutSubtotal) {

        checkoutSubtotal.textContent =
            formatMoney(subtotal);

    }


    if (deliveryMethod === "pickup") {

        if (checkoutDeliveryFee) {

            checkoutDeliveryFee.textContent =
                formatMoney(0);

        }

        if (checkoutGrandTotal) {

            checkoutGrandTotal.textContent =
                formatMoney(subtotal);

        }

    } else {

        if (checkoutDeliveryFee) {

            checkoutDeliveryFee.textContent =
                "To be confirmed";

        }

        if (checkoutGrandTotal) {

            checkoutGrandTotal.textContent =
                "To be confirmed";

        }

    }

}


/* =========================================================
   37. CHECKOUT DELIVERY FIELDS
========================================================= */

function updateCheckoutDeliveryFields() {

    if (!checkoutDelivery) {
        return;
    }

    const isDelivery =
        checkoutDelivery.value === "delivery";

    const isPickup =
        checkoutDelivery.value === "pickup";


    if (checkoutDeliveryFields) {

        checkoutDeliveryFields.hidden = !isDelivery;

    }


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
   38. OPEN AND CLOSE CHECKOUT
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

        checkoutModal.setAttribute(
            "aria-hidden",
            "false"
        );

        document.body.classList.add("checkout-open");

    }

}


function closeCheckout() {

    if (!checkoutModal) {
        return;
    }

    checkoutModal.classList.remove("active");

    checkoutModal.setAttribute(
        "aria-hidden",
        "true"
    );

    document.body.classList.remove("checkout-open");

}


if (checkoutButton) {

    checkoutButton.addEventListener(
        "click",
        openCheckout
    );

}


if (closeCheckoutButton) {

    closeCheckoutButton.addEventListener(
        "click",
        closeCheckout
    );

}


if (checkoutBackdrop) {

    checkoutBackdrop.addEventListener(
        "click",
        closeCheckout
    );

}


/* =========================================================
   39. PAYMENT METHOD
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
   40. CHECKOUT FORM SUBMISSION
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
                "Your delivery details are valid. Delivery pricing and order submission still need to be connected."
            );

            return;

        }


        showToast(
            "Your details are valid. Order submission and payment processing are not connected yet."
        );

    });

}


/* =========================================================
   41. MOBILE NAVIGATION
========================================================= */

if (menuToggle && mainNav) {

    menuToggle.addEventListener("click", () => {

        const isOpen =
            mainNav.classList.toggle("open");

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
   42. FOOTER YEAR
========================================================= */

if (yearElement) {

    yearElement.textContent =
        new Date().getFullYear();

}



/* =========================================================
   43. KEYBOARD SUPPORT
========================================================= */

document.addEventListener("keydown", event => {

    if (event.key !== "Escape") {
        return;
    }

    // Close search popup.
    closeSearch();

    // Close shopping cart.
    closeCart();

    // Close product details.
    closeProductModal();

    // Close checkout.
    closeCheckout();

    // Close mobile navigation.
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
   44. LOAD PRODUCTS FROM FIRESTORE
========================================================= */

async function loadProducts() {

    try {

        console.log("Loading products from Firestore...");

        const snapshot = await getDocs(
            collection(db, "products")
        );

        products = snapshot.docs
           .map(convertFirebaseProduct);

        productsSource = "firebase";

        synchronizeCartWithProducts();

        // Refresh all product sections.
        renderProducts();

        // IMPORTANT: Refresh New Arrivals after Firestore loads.
        renderNewArrivals();

        // Refresh Flash Sales.
        renderFlashSales();

        // Refresh shopping cart.
        updateCart();

        console.log(
            "Active Firestore products loaded:",
            products.length
        );

        console.log(
            "New Arrival products loaded:",
            products.filter(product => product.isNewArrival).length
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

        // Keep the storefront sections synchronized.
        renderProducts();

        renderNewArrivals();

        renderFlashSales();

        updateCart();

        showToast(
            "Products could not be loaded. Check your Firestore connection and product permissions."
        );

    }

}




/* =========================================================
   WELCOME AUDIO ANNOUNCEMENT

   - One-tap playback
   - Mobile and desktop support
   - Female-sounding English voice where available
   - Maximum 15 seconds of actual playback
   - Prevents repeated taps from interrupting speech
========================================================= */

const welcomeAudio =
    document.getElementById("welcomeAudio");

const welcomeAudioButton =
    document.getElementById("welcomeAudioButton");

const welcomeAudioLabel =
    document.getElementById("welcomeAudioLabel");

const welcomeAudioIcon =
    document.getElementById("welcomeAudioIcon");

const welcomeAnnouncementText =
    "Welcome to Mr. Sly's iPhone Centre. Explore quality smartphones, electronics and great deals. Find what you love and enjoy shopping with us.";

let welcomeSpeechTimer = null;
let welcomeStartTimer = null;
let welcomeSpeechStarted = false;
let welcomeSpeechPending = false;
let welcomeUtterance = null;


function getWelcomeFemaleVoice() {

    if (!("speechSynthesis" in window)) {
        return null;
    }

    const voices = window.speechSynthesis.getVoices();

    const englishVoices = voices.filter(voice => {
        return /^en[-_]/i.test(voice.lang);
    });

    const preferredNames = [
        "samantha",
        "aria",
        "jenny",
        "sonia",
        "ava",
        "zira",
        "female",
        "google uk english female"
    ];

    for (const preferredName of preferredNames) {

        const matchingVoice = englishVoices.find(voice => {
            return voice.name.toLowerCase().includes(preferredName);
        });

        if (matchingVoice) {
            return matchingVoice;
        }

    }

    return (
        englishVoices.find(voice => {
            return /en-GB/i.test(voice.lang);
        }) ||
        englishVoices[0] ||
        null
    );

}


function resetWelcomeAnnouncementUI() {

    clearTimeout(welcomeSpeechTimer);
    clearTimeout(welcomeStartTimer);

    welcomeSpeechStarted = false;
    welcomeSpeechPending = false;
    welcomeUtterance = null;

    if (welcomeAudioLabel) {
        welcomeAudioLabel.textContent =
            "Listen to our welcome message";
    }

    if (welcomeAudioIcon) {
        welcomeAudioIcon.textContent = "🔊";
    }

}


function stopWelcomeAnnouncement() {

    if (!("speechSynthesis" in window)) {
        return;
    }

    clearTimeout(welcomeSpeechTimer);
    clearTimeout(welcomeStartTimer);

    window.speechSynthesis.cancel();

    resetWelcomeAnnouncementUI();

}


function playWelcomeAnnouncement() {

    if (!("speechSynthesis" in window)) {

        showToast("Audio is not supported by this browser.");

        return;

    }

    // Ignore repeated taps while speech is starting or playing.
    if (welcomeSpeechPending || welcomeSpeechStarted) {
        return;
    }

    const speech = window.speechSynthesis;

    const utterance = new SpeechSynthesisUtterance(
        welcomeAnnouncementText
    );

    welcomeUtterance = utterance;
    welcomeSpeechPending = true;

    const voice = getWelcomeFemaleVoice();

    if (voice) {
        utterance.voice = voice;
        utterance.lang = voice.lang;
    } else {
        utterance.lang = "en-GB";
    }

    utterance.rate = 0.9;
    utterance.pitch = 1.05;
    utterance.volume = 1;

    utterance.onstart = () => {

        if (welcomeUtterance !== utterance) {
            return;
        }

        clearTimeout(welcomeStartTimer);

        welcomeSpeechPending = false;
        welcomeSpeechStarted = true;

        if (welcomeAudioLabel) {
            welcomeAudioLabel.textContent =
                "Playing welcome message...";
        }

        if (welcomeAudioIcon) {
            welcomeAudioIcon.textContent = "🔈";
        }

        // Limit actual playback to 10 seconds.
        welcomeSpeechTimer = setTimeout(() => {

            stopWelcomeAnnouncement();

        }, 15000);

    };

    utterance.onend = () => {

        if (welcomeUtterance !== utterance) {
            return;
        }

        // Do not call speech.cancel() after normal completion.
        resetWelcomeAnnouncementUI();

    };

    utterance.onerror = event => {

        if (welcomeUtterance !== utterance) {
            return;
        }

        console.error(
            "Welcome announcement error:",
            event.error
        );

        resetWelcomeAnnouncementUI();

        if (welcomeAudioLabel) {
            welcomeAudioLabel.textContent =
                "Tap to try the welcome message again";
        }

    };

    // Allow the browser a few seconds to begin speaking.
    welcomeStartTimer = setTimeout(() => {

        if (
            welcomeSpeechPending &&
            welcomeUtterance === utterance
        ) {

            console.error(
                "Welcome announcement did not start."
            );

            stopWelcomeAnnouncement();

            showToast(
                "Audio could not start. Please try again."
            );

        }

    }, 15000);

    // Start directly from the visitor's button tap.
    speech.speak(utterance);

}


function initializeWelcomeAnnouncement() {

    if (!welcomeAudio || !welcomeAudioButton) {
        return;
    }

    if (!("speechSynthesis" in window)) {

        welcomeAudio.hidden = true;

        return;

    }

    welcomeAudioButton.addEventListener("click", event => {

        event.preventDefault();

        playWelcomeAnnouncement();

    });

    window.speechSynthesis.addEventListener(
        "voiceschanged",
        () => {
            getWelcomeFemaleVoice();
        }
    );

}




/* =========================================================
   46. INITIALIZE STOREFRONT
========================================================= */

async function initializeStorefront() {

    if (yearElement) {

        yearElement.textContent =
            new Date().getFullYear();

    }

    // Initialize the welcome audio announcement.
    initializeWelcomeAnnouncement();

    renderCategories();

    renderProducts();
   
    renderNewArrivals();

    renderFlashSales();

    updateCart();


    // Load products, categories and promotions independently.
    // A problem loading one collection should not stop the others.

    await Promise.allSettled([

        loadCategories(),

        loadProducts(),

        loadFlashSales()

    ]);


    updateConditionFilterButtons();

    renderCategories();

    renderProducts();

    renderNewArrivals();

    renderFlashSales();

    updateCart();


    // Refresh countdowns every second.
    // Also detect promotions that have just started or expired.

    if (flashSaleTimer) {

        clearInterval(flashSaleTimer);

    }

    flashSaleTimer = setInterval(() => {

        updateFlashSaleCountdowns();

    }, 1000);


    console.log(
        "Mr.Sly's multi-category storefront initialized.",
        {
            productCount: products.length,
            categoryCount: categories.length,
            flashSaleCount: flashSales.length,
            productSource: productsSource
        }
    );

}


initializeStorefront();
