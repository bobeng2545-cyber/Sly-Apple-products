
"use strict";

/* =========================================================
   MR.SLY'S IPHONE CENTRE
   FIREBASE-POWERED PREMIUM STOREFRONT
========================================================= */

import { db } from "./firebase-config.js";

import {
    collection,
    getDocs,
    query,
    where
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";


/* =========================================================
   1. DEMONSTRATION PRODUCT INVENTORY

   These products are temporary examples.
   Actual products will eventually come from Firestore.
========================================================= */

const demoProducts = [

    {
        id: "demo-1",
        name: "iPhone 13",
        model: "iPhone 13",
        condition: "UK-used",
        storage: "128GB",
        price: 4200,
        availability: "Available",
        battery: "Ask us for the current battery health",
        warranty: "Confirm available warranty before purchase",
        description: "A stylish iPhone with a powerful camera system, smooth performance and a premium Apple experience.",
        image: "https://images.unsplash.com/photo-1632633173522-6b5b3f5f2d7b?auto=format&fit=crop&w=700&q=85"
    },

    {
        id: "demo-2",
        name: "iPhone 14",
        model: "iPhone 14",
        condition: "Brand-new",
        storage: "128GB",
        price: 5900,
        availability: "Available",
        battery: "Brand-new device",
        warranty: "Confirm available warranty before purchase",
        description: "Enjoy an elegant design, impressive camera capabilities and reliable everyday performance.",
        image: "https://images.unsplash.com/photo-1663499482523-1c0c1cae5b0b?auto=format&fit=crop&w=700&q=85"
    },

    {
        id: "demo-3",
        name: "iPhone 14 Pro",
        model: "iPhone 14 Pro",
        condition: "UK-used",
        storage: "256GB",
        price: 6100,
        availability: "Available",
        battery: "Ask us for the current battery health",
        warranty: "Confirm available warranty before purchase",
        description: "A premium iPhone featuring advanced camera capabilities, a refined design and generous storage.",
        image: "https://images.unsplash.com/photo-1663499482523-1c0c1cae5b0b?auto=format&fit=crop&w=700&q=85"
    },

    {
        id: "demo-4",
        name: "iPhone 15",
        model: "iPhone 15",
        condition: "Brand-new",
        storage: "128GB",
        price: 7600,
        availability: "Available",
        battery: "Brand-new device",
        warranty: "Confirm available warranty before purchase",
        description: "A modern iPhone combining an attractive design, excellent photography and smooth everyday use.",
        image: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=700&q=85"
    },

    {
        id: "demo-5",
        name: "iPhone 15 Pro",
        model: "iPhone 15 Pro",
        condition: "UK-used",
        storage: "256GB",
        price: 7900,
        availability: "Available",
        battery: "Ask us for the current battery health",
        warranty: "Confirm available warranty before purchase",
        description: "A premium Pro model designed for demanding users who value performance, photography and storage.",
        image: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=700&q=85"
    },

    {
        id: "demo-6",
        name: "iPhone 15 Pro Max",
        model: "iPhone 15 Pro Max",
        condition: "Brand-new",
        storage: "256GB",
        price: 10500,
        availability: "Available",
        battery: "Brand-new device",
        warranty: "Confirm available warranty before purchase",
        description: "A premium large-screen iPhone offering an advanced camera experience and powerful performance.",
        image: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=700&q=85"
    },

    {
        id: "demo-7",
        name: "iPhone 16",
        model: "iPhone 16",
        condition: "Brand-new",
        storage: "128GB",
        price: 9900,
        availability: "Available",
        battery: "Brand-new device",
        warranty: "Confirm available warranty before purchase",
        description: "A modern Apple smartphone with powerful everyday performance, an advanced camera and a refined design.",
        image: "https://images.unsplash.com/photo-1727190064583-9a4e7b3b9c9b?auto=format&fit=crop&w=700&q=85"
    },

    {
        id: "demo-8",
        name: "iPhone 16 Pro Max",
        model: "iPhone 16 Pro Max",
        condition: "UK-used",
        storage: "256GB",
        price: 11800,
        availability: "Available",
        battery: "Ask us for the current battery health",
        warranty: "Confirm available warranty before purchase",
        description: "A high-end iPhone designed for users who want a large display, advanced features and premium performance.",
        image: "https://images.unsplash.com/photo-1727190064583-9a4e7b3b9c9b?auto=format&fit=crop&w=700&q=85"
    }

];


/* =========================================================
   2. LIVE PRODUCT STATE
========================================================= */

let products = [...demoProducts];

let productsSource = "demo";


/* =========================================================
   3. WEBSITE ELEMENTS
========================================================= */

const productGrid = document.getElementById("productGrid");
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");

const cartCount = document.getElementById("cartCount");
const cartTotal = document.getElementById("cartTotal");
const cartItemsContainer = document.getElementById("cartItems");
const checkoutButton = document.getElementById("checkoutButton");

const cartDrawer = document.getElementById("cartDrawer");
const openCartButton = document.getElementById("openCart");
const closeCartButton = document.getElementById("closeCart");
const cartBackdrop = document.getElementById("cartBackdrop");

const conditionFilters = document.getElementById("conditionFilters");
const searchFocusButton = document.getElementById("searchFocus");

const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");

const contactButton = document.getElementById("contactButton");
const yearElement = document.getElementById("year");


/* CHECKOUT ELEMENTS */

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


/* PRODUCT DETAILS MODAL ELEMENTS */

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
   4. STORAGE AND STATE
========================================================= */

const STORAGE_KEY = "mr_slys_iphone_cart_v1";

let activeCondition = "all";
let activeModalProduct = null;

let cart = loadCart();

let toastTimer = null;


/* =========================================================
   5. GENERAL HELPERS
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


function findProduct(productId) {

    return products.find(product => {

        return String(product.id) === String(productId);

    });

}


/* =========================================================
   6. CART STORAGE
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

        return parsedCart.filter(item => {

            return (
                demoProducts.some(product =>
                    String(product.id) === String(item.id)
                ) &&
                Number.isInteger(item.qty) &&
                item.qty > 0
            );

        }).map(item => {

            const product = demoProducts.find(product =>
                String(product.id) === String(item.id)
            );

            return {
                ...product,
                qty: Math.min(item.qty, 99)
            };

        });

    } catch (error) {

        console.error("Could not load saved cart:", error);

        return [];

    }

}


function saveCart() {

    try {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(
                cart.map(item => ({
                    id: item.id,
                    qty: item.qty
                }))
            )
        );

    } catch (error) {

        console.error("Could not save cart:", error);

        showToast("Your cart could not be saved in this browser.");

    }

}


/* =========================================================
   7. PRODUCT FILTERING
========================================================= */

function getFilteredProducts() {

    const searchTerm = searchInput
        ? searchInput.value.trim().toLowerCase()
        : "";

    let filtered = products.filter(product => {

        const matchesCondition =
            activeCondition === "all" ||
            product.condition === activeCondition;

        const searchableContent = [
            product.name,
            product.model,
            product.storage,
            product.condition,
            product.availability
        ].join(" ").toLowerCase();

        const matchesSearch =
            searchableContent.includes(searchTerm);

        return matchesCondition && matchesSearch;

    });


    if (sortSelect && sortSelect.value === "low") {

        filtered.sort((a, b) => a.price - b.price);

    } else if (sortSelect && sortSelect.value === "high") {

        filtered.sort((a, b) => b.price - a.price);

    }

    return filtered;

}


/* =========================================================
   8. PRODUCT DISPLAY
========================================================= */

function renderProducts() {

    if (!productGrid) {
        return;
    }

    const filteredProducts = getFilteredProducts();

    if (filteredProducts.length === 0) {

        productGrid.innerHTML = `

            <div class="empty-cart">

                <span>⌕</span>

                <h3>No matching iPhones found</h3>

                <p>
                    Try another search or select a different
                    product condition.
                </p>

            </div>

        `;

        return;

    }


    productGrid.innerHTML = filteredProducts.map(product => {

        const conditionClass =
            product.condition === "UK-used" ? "used" : "";

        return `

            <article class="product-card" data-product="${escapeHTML(product.id)}">

                <div class="product-image">

                    <span class="condition-badge ${conditionClass}">
                        ${escapeHTML(product.condition)}
                    </span>

                    <img
                        src="${escapeHTML(product.image)}"
                        alt="${escapeHTML(product.name)}"
                        loading="lazy"
                    >

                </div>

                <div class="product-info">

                    <span class="model">
                        APPLE IPHONE
                    </span>

                    <h3>
                        ${escapeHTML(product.name)}
                    </h3>

                    <div class="product-meta">
                        ${escapeHTML(product.storage)}
                        ·
                        ${escapeHTML(product.condition)}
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

            image.style.visibility = "hidden";

            image.alt = "Product photograph unavailable";

        }, { once: true });

    });

}


/* =========================================================
   9. PRODUCT DETAILS MODAL
========================================================= */

function openProductModal(productId) {

    const product = findProduct(productId);

    if (!product || !productModal) {
        return;
    }

    activeModalProduct = product;


    if (modalProductImage) {

        modalProductImage.style.visibility = "visible";

        modalProductImage.src = product.image;

        modalProductImage.alt = product.name;

    }

    if (modalProductCondition) {

        modalProductCondition.textContent = product.condition;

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
        modalProductConditionText.textContent = product.condition;
    }

    if (modalProductStorage) {
        modalProductStorage.textContent = product.storage;
    }

    if (modalProductBattery) {
        modalProductBattery.textContent = product.battery;
    }

    if (modalProductWarranty) {
        modalProductWarranty.textContent = product.warranty;
    }

    if (modalProductAvailability) {
        modalProductAvailability.textContent = product.availability;
    }

    if (modalAddToCart) {

        modalAddToCart.disabled = false;

        modalAddToCart.textContent = "Add to Cart";

    }


    productModal.classList.add("active");

    document.body.classList.add("product-modal-open");

    productModal.setAttribute("aria-hidden", "false");

    if (modalProductName) {

        modalProductName.setAttribute("tabindex", "-1");

        modalProductName.focus();

    }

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

    productModalBackdrop.addEventListener("click", closeProductModal);

}


if (closeProductModalButton) {

    closeProductModalButton.addEventListener("click", closeProductModal);

}


if (modalProductImage) {

    modalProductImage.addEventListener("error", () => {

        modalProductImage.style.visibility = "hidden";

        modalProductImage.alt = "Product photograph unavailable";

    });

}


/* =========================================================
   10. CART TOTALS
========================================================= */

function getCartQuantity() {

    return cart.reduce((total, item) => {

        return total + item.qty;

    }, 0);

}


function getCartSubtotal() {

    return cart.reduce((total, item) => {

        return total + (item.price * item.qty);

    }, 0);

}


/* =========================================================
   11. UPDATE CART DISPLAY
========================================================= */

function updateCart() {

    const quantity = getCartQuantity();

    const subtotal = getCartSubtotal();


    if (cartCount) {
        cartCount.textContent = quantity;
    }

    if (cartTotal) {
        cartTotal.textContent = formatMoney(subtotal);
    }

    if (checkoutButton) {
        checkoutButton.disabled = cart.length === 0;
    }


    if (!cartItemsContainer) {

        saveCart();

        return;

    }


    if (cart.length === 0) {

        cartItemsContainer.innerHTML = `

            <div class="empty-cart">

                <span>⌑</span>

                <h3>Your cart is empty</h3>

                <p>
                    Explore our collection and add an iPhone
                    you love.
                </p>

            </div>

        `;

        saveCart();

        return;

    }


    cartItemsContainer.innerHTML = cart.map(item => `

        <div class="cart-line">

            <img
                src="${escapeHTML(item.image)}"
                alt="${escapeHTML(item.name)}"
            >

            <div>

                <h4>${escapeHTML(item.name)}</h4>

                <small>
                    ${escapeHTML(item.condition)}
                    ·
                    ${escapeHTML(item.storage)}
                </small>

                <br>

                <strong>
                    ${formatMoney(item.price * item.qty)}
                </strong>

                <div class="cart-quantity">

                    <button
                        type="button"
                        data-quantity-minus="${escapeHTML(item.id)}"
                        aria-label="Decrease ${escapeHTML(item.name)} quantity"
                    >
                        −
                    </button>

                    <span>${item.qty}</span>

                    <button
                        type="button"
                        data-quantity-plus="${escapeHTML(item.id)}"
                        aria-label="Increase ${escapeHTML(item.name)} quantity"
                    >
                        +
                    </button>

                </div>

            </div>

            <button
                class="remove-item"
                type="button"
                data-remove="${escapeHTML(item.id)}"
                aria-label="Remove ${escapeHTML(item.name)}"
            >
                ×
            </button>

        </div>

    `).join("");


    saveCart();

}


/* =========================================================
   12. ADD PRODUCT TO CART
========================================================= */

function addToCart(productId) {

    const product = findProduct(productId);

    if (!product) {

        showToast("This product could not be found.");

        return false;

    }

    if (product.availability !== "Available") {

        showToast("This product is currently unavailable.");

        return false;

    }


    const existingItem = cart.find(item => {

        return String(item.id) === String(product.id);

    });


    if (existingItem) {

        if (existingItem.qty >= 99) {

            showToast("Maximum quantity reached.");

            return false;

        }

        existingItem.qty += 1;

    } else {

        cart.push({
            ...product,
            qty: 1
        });

    }


    updateCart();

    showToast(`${product.name} added to your cart.`);

    return true;

}


/* PRODUCT GRID CLICK HANDLING */

if (productGrid) {

    productGrid.addEventListener("click", event => {

        const addButton = event.target.closest("[data-add]");

        const detailsButton = event.target.closest("[data-view-details]");


        if (addButton) {

            addToCart(addButton.dataset.add);

            return;

        }


        if (detailsButton) {

            openProductModal(detailsButton.dataset.viewDetails);

            return;

        }


        const productCard = event.target.closest("[data-product]");

        if (productCard) {

            openProductModal(productCard.dataset.product);

        }

    });

}


/* ADD TO CART FROM PRODUCT DETAILS MODAL */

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
   13. CART QUANTITY AND REMOVAL
========================================================= */

if (cartItemsContainer) {

    cartItemsContainer.addEventListener("click", event => {

        const plusButton = event.target.closest("[data-quantity-plus]");

        const minusButton = event.target.closest("[data-quantity-minus]");

        const removeButton = event.target.closest("[data-remove]");


        if (plusButton) {

            const item = cart.find(item => {

                return String(item.id) === String(
                    plusButton.dataset.quantityPlus
                );

            });

            if (item && item.qty < 99) {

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
   14. CONDITION FILTERS
========================================================= */

if (conditionFilters) {

    conditionFilters.addEventListener("click", event => {

        const button = event.target.closest("[data-condition]");

        if (!button) {
            return;
        }

        activeCondition = button.dataset.condition;


        conditionFilters.querySelectorAll("[data-condition]").forEach(tab => {

            tab.classList.toggle("active", tab === button);

        });


        renderProducts();

    });

}


/* =========================================================
   15. SEARCH AND SORT
========================================================= */

if (searchInput) {

    searchInput.addEventListener("input", renderProducts);

}


if (sortSelect) {

    sortSelect.addEventListener("change", renderProducts);

}


/* =========================================================
   16. SEARCH BUTTON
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
   17. TOAST NOTIFICATIONS
========================================================= */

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

    }, 2600);

}


/* =========================================================
   18. OPEN AND CLOSE CART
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
   19. KEYBOARD SUPPORT
========================================================= */

document.addEventListener("keydown", event => {

    if (event.key === "Escape") {

        closeCart();

        closeProductModal();

        closeCheckout();

        if (mainNav) {
            mainNav.classList.remove("open");
        }

        if (menuToggle) {

            menuToggle.setAttribute("aria-expanded", "false");

        }

    }

});


/* =========================================================
   20. MOBILE NAVIGATION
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

            menuToggle.setAttribute("aria-expanded", "false");

        });

    });

}


/* =========================================================
   21. CUSTOMER CHECKOUT SYSTEM
========================================================= */


/* OPEN CHECKOUT */

function openCheckout() {

    if (cart.length === 0) {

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


/* CLOSE CHECKOUT */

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


/* RENDER ORDER SUMMARY */

function renderCheckoutSummary() {

    if (!checkoutOrderItems) {
        return;
    }

    if (cart.length === 0) {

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


    checkoutOrderItems.innerHTML = cart.map(item => `

        <div class="checkout-order-item">

            <div>

                <div class="checkout-order-item-name">
                    ${escapeHTML(item.name)}
                </div>

                <div class="checkout-order-item-details">
                    ${escapeHTML(item.condition)}
                    ·
                    ${escapeHTML(item.storage)}
                    ·
                    Quantity: ${item.qty}
                </div>

            </div>

            <div class="checkout-order-item-price">
                ${formatMoney(item.price * item.qty)}
            </div>

        </div>

    `).join("");


    updateCheckoutSummary();

}


/* CALCULATE CHECKOUT TOTAL */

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
            checkoutGrandTotal.textContent = formatMoney(subtotal);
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


/* DELIVERY METHOD HANDLING */

function updateCheckoutDeliveryFields() {

    if (!checkoutDeliveryFields || !checkoutDelivery) {
        return;
    }

    const isDelivery = checkoutDelivery.value === "delivery";

    const isPickup = checkoutDelivery.value === "pickup";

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

    checkoutDelivery.addEventListener("change", () => {

        updateCheckoutDeliveryFields();

    });

}


/* PAYMENT METHOD SELECTION */

if (checkoutPayment) {

    checkoutPayment.addEventListener("change", () => {

        if (checkoutPayment.value) {

            console.log(
                "Selected payment method:",
                checkoutPayment.value
            );

        }

    });

}


/* CHECKOUT FORM SUBMISSION */

if (checkoutForm) {

    checkoutForm.addEventListener("submit", event => {

        event.preventDefault();


        if (cart.length === 0) {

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
                "Your delivery details are ready. Contact the shop to confirm the delivery fee."
            );

            return;

        }


        showToast(
            "Your checkout details are valid. Order submission and payment processing are not connected yet."
        );

    });

}


/* =========================================================
   22. WHATSAPP CONTACT
========================================================= */

if (contactButton) {

    contactButton.addEventListener("click", event => {

        const link = contactButton.getAttribute("href") || "";

        if (link === "https://wa.me/" || link.endsWith("wa.me/")) {

            event.preventDefault();

            showToast(
                "The shop's WhatsApp number has not been added yet."
            );

        }

    });

}


/* =========================================================
   23. FOOTER YEAR
========================================================= */

if (yearElement) {

    yearElement.textContent = new Date().getFullYear();

}


/* =========================================================
   24. FIREBASE PRODUCT DATA CONVERSION
========================================================= */

function convertFirebaseProduct(documentSnapshot) {

    const data = documentSnapshot.data();

    const price = Number(data.price);

    return {

        id: documentSnapshot.id,

        name: data.name || "iPhone",

        model: data.model || data.name || "iPhone",

        condition: data.condition || "UK-used",

        storage: data.storage || "Not specified",

        price: Number.isFinite(price) && price >= 0
            ? price
            : 0,

        availability: data.availability || "Available",

        battery: data.battery || "Contact the shop for details",

        warranty: data.warranty || "Contact the shop for details",

        description: data.description || "Contact us for more product information.",

        image: data.image || data.imageUrl || data.image_url || ""

    };

}


/* =========================================================
   25. SYNCHRONIZE CART WITH LIVE PRODUCTS
========================================================= */

function synchronizeCartWithProducts() {

    const updatedCart = [];

    cart.forEach(cartItem => {

        const latestProduct = findProduct(cartItem.id);

        if (!latestProduct) {
            return;
        }

        if (latestProduct.availability !== "Available") {
            return;
        }

        updatedCart.push({

            ...latestProduct,

            qty: Math.min(
                Math.max(1, Number(cartItem.qty) || 1),
                99
            )

        });

    });

    cart = updatedCart;

    saveCart();

}


/* =========================================================
   26. LOAD PRODUCTS FROM FIREBASE FIRESTORE
========================================================= */

async function loadProductsFromFirebase() {

    try {

        console.log("Connecting to Firebase products...");

        const productsQuery = query(
            collection(db, "products"),
            where("isActive", "==", true)
        );

        const snapshot = await getDocs(productsQuery);


        if (snapshot.empty) {

            console.log(
                "No active Firebase products found. Using demonstration products."
            );

            products = [...demoProducts];

            productsSource = "demo";

            synchronizeCartWithProducts();

            renderProducts();

            updateCart();

            return;

        }


        const firebaseProducts = snapshot.docs
            .map(convertFirebaseProduct)
            .filter(product => {

                return (
                    product.name &&
                    product.price > 0 &&
                    product.image
                );

            });


        if (firebaseProducts.length === 0) {

            console.warn(
                "Firebase contains no valid active products. Using demonstration products."
            );

            products = [...demoProducts];

            productsSource = "demo";

            synchronizeCartWithProducts();

            renderProducts();

            updateCart();

            return;

        }


        products = firebaseProducts;

        productsSource = "firebase";


        synchronizeCartWithProducts();

        renderProducts();

        updateCart();


        console.log(
            "Firebase products successfully loaded:",
            products.length
        );

    } catch (error) {

        console.error(
            "Firebase product loading failed:",
            error
        );

        products = [...demoProducts];

        productsSource = "demo";

        synchronizeCartWithProducts();

        renderProducts();

        updateCart();

        showToast(
            "Could not load live products. Showing demonstration products."
        );

    }

}


/* =========================================================
   27. INITIALIZE STOREFRONT
========================================================= */

renderProducts();

updateCart();

loadProductsFromFirebase();

console.log(
    "Mr.Sly's Iphone Centre storefront initialized."
);
