
"use strict";

/* =========================================================
   MR.SLY'S IPHONE CENTRE
   PROFESSIONAL ADMIN DASHBOARD

   Firebase Authentication
   Firestore product management
   Cloudinary direct image uploads
   Inventory tracking
   Stock alerts
   Bulk product actions
   CSV export

   Firebase Storage is NOT used.
========================================================= */

import { initializeApp, getApps, getApp } from
    "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";

import {
    getAuth,
    signInWithEmailAndPassword,
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";

import {
    getFirestore,
    collection,
    doc,
    getDoc,
    getDocs,
    addDoc,
    updateDoc,
    deleteDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";


/* =========================================================
   1. FIREBASE CONFIGURATION
========================================================= */

const firebaseConfig = {
    apiKey: "AIzaSyAdrs0dxRvtXWDHCkF1S4k7N_rINRn_-S4",
    authDomain: "mr-sly-iphone-centre.firebaseapp.com",
    projectId: "mr-sly-iphone-centre",
    storageBucket: "mr-sly-iphone-centre.firebasestorage.app",
    messagingSenderId: "524079598816",
    appId: "1:524079598816:web:6a6ce81349bebb6aa6d485",
    measurementId: "G-4XX0E8ZWWZ"
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);


/* =========================================================
   2. CLOUDINARY CONFIGURATION
========================================================= */

const CLOUDINARY_CLOUD_NAME = "q3gpx421";
const CLOUDINARY_UPLOAD_PRESET = "mr_sly_products";

const CLOUDINARY_UPLOAD_URL =
    `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`;

const MAX_IMAGE_SIZE = 8 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif"
];


/* =========================================================
   3. DOM ELEMENTS
========================================================= */

const $ = id => document.getElementById(id);

const loginScreen = $("loginScreen");
const dashboardScreen = $("dashboardScreen");

const loginForm = $("loginForm");
const loginEmail = $("loginEmail");
const loginPassword = $("loginPassword");
const loginButton = $("loginButton");
const loginError = $("loginError");

const logoutButton = $("logoutButton");
const adminEmailLabel = $("adminEmailLabel");
const adminAvatar = $("adminAvatar");

const pageTitle = $("pageTitle");
const currentDate = $("currentDate");
const sidebar = $("sidebar");
const mobileMenuButton = $("mobileMenuButton");

const sections = {
    overview: $("overviewSection"),
    products: $("productsSection"),
    inventory: $("inventorySection"),
    orders: $("ordersSection"),
    customers: $("customersSection"),
    reports: $("reportsSection"),
    staff: $("staffSection"),
    settings: $("settingsSection")
};

const sectionTitles = {
    overview: "Overview",
    products: "Products",
    inventory: "Inventory",
    orders: "Orders",
    customers: "Customers",
    reports: "Reports",
    staff: "Staff & Permissions",
    settings: "Settings"
};

const totalProducts = $("totalProducts");
const newProducts = $("newProducts");
const usedProducts = $("usedProducts");
const activeProducts = $("activeProducts");

const recentProducts = $("recentProducts");
const lowStockCount = $("lowStockCount");
const outOfStockCount = $("outOfStockCount");
const trackedStockCount = $("trackedStockCount");

const inventoryTracked = $("inventoryTracked");
const inventoryLow = $("inventoryLow");
const inventoryOut = $("inventoryOut");
const inventoryUntracked = $("inventoryUntracked");
const inventoryList = $("inventoryList");

const productFormPanel = $("productFormPanel");
const productForm = $("productForm");
const productFormTitle = $("productFormTitle");
const productFormMessage = $("productFormMessage");

const editingProductId = $("editingProductId");

const productName = $("productName");
const productModel = $("productModel");
const productCondition = $("productCondition");
const productStorage = $("productStorage");
const productPrice = $("productPrice");
const productAvailability = $("productAvailability");
const productBattery = $("productBattery");
const productWarranty = $("productWarranty");
const productDescription = $("productDescription");

const productStockQuantity = $("productStockQuantity");
const productLowStockThreshold = $("productLowStockThreshold");

const productImage = $("productImage");
const productIsActive = $("productIsActive");
const imagePreview = $("imagePreview");
const imageUploadStatus = $("imageUploadStatus");

const showProductFormButton = $("showProductFormButton");
const cancelProductButton = $("cancelProductButton");
const cancelProductButtonBottom = $("cancelProductButtonBottom");
const saveProductButton = $("saveProductButton");

const productSearch = $("productSearch");
const conditionFilter = $("conditionFilter");
const availabilityFilter = $("availabilityFilter");
const productSort = $("productSort");
const productList = $("productList");

const selectAllProducts = $("selectAllProducts");
const selectedCount = $("selectedCount");

const bulkActivateButton = $("bulkActivateButton");
const bulkDeactivateButton = $("bulkDeactivateButton");
const bulkDeleteButton = $("bulkDeleteButton");

const exportProductsButton = $("exportProductsButton");

const toast = $("toast");

const staffCurrentEmail = $("staffCurrentEmail");
const staffCurrentUid = $("staffCurrentUid");


/* =========================================================
   4. APPLICATION STATE
========================================================= */

let products = [];
let currentAdmin = null;
let toastTimeout = null;
let savingProduct = false;
let currentPreviewObjectURL = null;
let selectedProductIds = new Set();
let loadingProducts = false;


/* =========================================================
   5. GENERAL HELPERS
========================================================= */

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}


function formatMoney(value) {
    return new Intl.NumberFormat("en-GH", {
        style: "currency",
        currency: "GHS",
        maximumFractionDigits: 2
    }).format(Number(value) || 0);
}


function showToast(message, type = "success") {
    clearTimeout(toastTimeout);

    toast.textContent = message;
    toast.className =
        `toast show ${type === "error" ? "error" : ""}`;

    toastTimeout = setTimeout(() => {
        toast.className = "toast";
    }, 3500);
}


function setLoginError(message = "") {
    loginError.textContent = message;
}


function setFormMessage(message = "", type = "error") {
    productFormMessage.textContent = message;

    productFormMessage.className =
        `message ${message && type === "error" ? "error-message" : ""}`;
}


function setImageStatus(message = "", type = "normal") {
    imageUploadStatus.textContent = message;

    imageUploadStatus.className =
        `message ${type === "error" ? "error-message" : ""}`;
}


function getErrorMessage(error) {
    const code = error?.code || "";

    const messages = {
        "auth/invalid-credential":
            "The email or password is incorrect.",

        "auth/user-not-found":
            "No administrator account was found with that email.",

        "auth/wrong-password":
            "The password is incorrect.",

        "auth/invalid-email":
            "Please enter a valid email address.",

        "auth/too-many-requests":
            "Too many attempts. Please wait before trying again.",

        "auth/network-request-failed":
            "Network error. Check your internet connection.",

        "permission-denied":
            "Access denied. Check your Firebase security rules.",

        "firestore/permission-denied":
            "Access denied. Check your Firestore security rules."
    };

    return messages[code] || error?.message || "Something went wrong.";
}


function safeImageURL(value) {
    if (!value || typeof value !== "string") return "";

    try {
        const url = new URL(value.trim());

        if (!["https:", "http:"].includes(url.protocol)) {
            return "";
        }

        return url.href;
    } catch {
        return "";
    }
}


function getTimestampValue(value) {
    if (!value) return 0;

    if (typeof value.toMillis === "function") {
        return value.toMillis();
    }

    if (value instanceof Date) {
        return value.getTime();
    }

    if (typeof value === "number") {
        return value;
    }

    return 0;
}


function getStockQuantity(product) {
    const value = product.stockQuantity;

    if (value === null || value === undefined || value === "") {
        return null;
    }

    const number = Number(value);

    return Number.isFinite(number) && number >= 0
        ? number
        : null;
}


function getLowStockThreshold(product) {
    const value = Number(product.lowStockThreshold);

    return Number.isFinite(value) && value >= 0
        ? value
        : 2;
}


function getStockStatus(product) {
    const quantity = getStockQuantity(product);

    if (quantity === null) {
        return {
            label: "Not tracked",
            className: "",
            type: "untracked"
        };
    }

    if (quantity === 0) {
        return {
            label: "Out of stock",
            className: "inactive",
            type: "out"
        };
    }

    if (quantity <= getLowStockThreshold(product)) {
        return {
            label: "Low stock",
            className: "warning",
            type: "low"
        };
    }

    return {
        label: "In stock",
        className: "",
        type: "good"
    };
}


/* =========================================================
   6. IMAGE PREVIEW
========================================================= */

function clearImagePreview() {
    if (currentPreviewObjectURL) {
        URL.revokeObjectURL(currentPreviewObjectURL);
        currentPreviewObjectURL = null;
    }

    imagePreview.onload = null;
    imagePreview.onerror = null;
    imagePreview.hidden = true;
    imagePreview.removeAttribute("src");
}


function displayExistingImage(imageURL) {
    clearImagePreview();

    const validURL = safeImageURL(imageURL);

    if (!validURL) return;

    imagePreview.onerror = () => {
        imagePreview.hidden = true;
        imagePreview.removeAttribute("src");
    };

    imagePreview.onload = () => {
        imagePreview.hidden = false;
    };

    imagePreview.src = validURL;
}


/* =========================================================
   7. CLOUDINARY VALIDATION AND UPLOAD
========================================================= */

function validateImageFile(file) {
    if (!file) return "Please select an image.";

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        return "Select a JPG, PNG, WEBP or GIF image.";
    }

    if (file.size > MAX_IMAGE_SIZE) {
        return "Image is too large. Maximum allowed size is 8MB.";
    }

    return "";
}


async function uploadProductImage(file) {
    const validationError = validateImageFile(file);

    if (validationError) {
        throw new Error(validationError);
    }

    const formData = new FormData();

    formData.append("file", file);
    formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);

    const response = await fetch(CLOUDINARY_UPLOAD_URL, {
        method: "POST",
        body: formData
    });

    let result;

    try {
        result = await response.json();
    } catch {
        throw new Error("Cloudinary returned an invalid response.");
    }

    if (!response.ok) {
        console.error("Cloudinary upload error:", result);

        throw new Error(
            result?.error?.message ||
            "Image upload failed. Check your Cloudinary settings."
        );
    }

    const secureURL = safeImageURL(result.secure_url);

    if (!secureURL || !secureURL.startsWith("https://")) {
        throw new Error("Cloudinary did not return a valid secure image URL.");
    }

    return secureURL;
}


/* =========================================================
   8. ADMINISTRATOR AUTHORIZATION
========================================================= */

async function verifyAdministrator(user) {
    if (!user) return false;

    const adminReference = doc(db, "admins", user.uid);
    const adminSnapshot = await getDoc(adminReference);

    if (!adminSnapshot.exists()) return false;

    const adminData = adminSnapshot.data();

    return adminData.role === "admin" &&
        adminData.active !== false;
}


function showLogin() {
    currentAdmin = null;
    products = [];
    selectedProductIds.clear();

    dashboardScreen.hidden = true;
    loginScreen.hidden = false;

    if (sidebar) sidebar.classList.remove("mobile-open");
}


function showDashboard(user) {
    currentAdmin = user;

    loginScreen.hidden = true;
    dashboardScreen.hidden = false;

    adminEmailLabel.textContent = user.email || "Administrator";
    adminAvatar.textContent =
        (user.email || "A").charAt(0).toUpperCase();

    staffCurrentEmail.textContent = user.email || "Not available";
    staffCurrentUid.textContent = `UID: ${user.uid}`;

    showSection("overview");
    loadProducts();
}


/* =========================================================
   9. LOGIN
========================================================= */

loginForm.addEventListener("submit", async event => {
    event.preventDefault();

    setLoginError("");

    const email = loginEmail.value.trim();
    const password = loginPassword.value;

    if (!email || !password) {
        setLoginError("Enter your email and password.");
        return;
    }

    loginButton.disabled = true;
    loginButton.textContent = "Signing in...";

    try {
        await signInWithEmailAndPassword(auth, email, password);
    } catch (error) {
        console.error("Admin login error:", error);
        setLoginError(getErrorMessage(error));
    } finally {
        loginButton.disabled = false;
        loginButton.textContent = "Sign in securely";
    }
});


/* =========================================================
   10. AUTHENTICATION STATE
========================================================= */

onAuthStateChanged(auth, async user => {
    if (!user) {
        showLogin();
        return;
    }

    try {
        const isAdmin = await verifyAdministrator(user);

        if (!isAdmin) {
            await signOut(auth);
            showLogin();

            setLoginError(
                "This account is not authorized to access the admin dashboard."
            );

            return;
        }

        showDashboard(user);

    } catch (error) {
        console.error("Administrator verification failed:", error);

        try {
            await signOut(auth);
        } catch (signOutError) {
            console.error("Sign-out after verification failure:", signOutError);
        }

        showLogin();

        setLoginError(
            "Could not verify administrator access. Check your connection and Firebase rules."
        );
    }
});


/* =========================================================
   11. LOGOUT
========================================================= */

logoutButton.addEventListener("click", async () => {
    logoutButton.disabled = true;

    try {
        await signOut(auth);
        showToast("You have signed out.");
    } catch (error) {
        console.error("Logout error:", error);
        showToast(getErrorMessage(error), "error");
    } finally {
        logoutButton.disabled = false;
    }
});


/* =========================================================
   12. NAVIGATION
========================================================= */

function showSection(section) {
    if (!sections[section]) return;

    Object.entries(sections).forEach(([key, element]) => {
        element.hidden = key !== section;
    });

    pageTitle.textContent = sectionTitles[section] || "Dashboard";

    document.querySelectorAll(".side-link").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.section === section
        );
    });

    sidebar.classList.remove("mobile-open");

    if (section === "inventory") {
        renderInventory();
    }
}


document.querySelectorAll(".side-link").forEach(button => {
    button.addEventListener("click", () => {
        showSection(button.dataset.section);
    });
});


document.querySelectorAll("[data-open-products]").forEach(button => {
    button.addEventListener("click", () => {
        showSection("products");
    });
});


document.querySelectorAll("[data-open-inventory]").forEach(button => {
    button.addEventListener("click", () => {
        showSection("inventory");
    });
});


mobileMenuButton.addEventListener("click", () => {
    sidebar.classList.toggle("mobile-open");
});


document.addEventListener("click", event => {
    if (
        window.innerWidth <= 760 &&
        sidebar.classList.contains("mobile-open") &&
        !sidebar.contains(event.target) &&
        !mobileMenuButton.contains(event.target)
    ) {
        sidebar.classList.remove("mobile-open");
    }
});


/* =========================================================
   13. DATE DISPLAY
========================================================= */

currentDate.textContent = new Intl.DateTimeFormat("en-GH", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric"
}).format(new Date());


/* =========================================================
   14. LOAD PRODUCTS FROM FIRESTORE
========================================================= */

async function loadProducts() {
    if (!currentAdmin || loadingProducts) return;

    loadingProducts = true;

    productList.innerHTML =
        '<p class="empty-state">Loading products...</p>';

    recentProducts.innerHTML =
        '<p class="empty-state">Loading inventory...</p>';

    inventoryList.innerHTML =
        '<p class="empty-state">Loading inventory...</p>';

    try {
        const snapshot = await getDocs(collection(db, "products"));

        products = snapshot.docs.map(productDocument => {
            const data = productDocument.data();

            return {
                id: productDocument.id,

                name: data.name || data.model || "Unnamed iPhone",
                model: data.model || data.name || "",
                condition: data.condition || "Brand-new",
                storage: data.storage || "",
                price: Number(data.price) || 0,
                availability: data.availability || "In Stock",
                battery: data.battery || "",
                warranty: data.warranty || "",
                description: data.description || "",

                image:
                    data.image ||
                    data.imageUrl ||
                    data.image_url ||
                    "",

                isActive: data.isActive !== false,

                stockQuantity:
                    data.stockQuantity !== undefined
                        ? data.stockQuantity
                        : null,

                lowStockThreshold:
                    data.lowStockThreshold !== undefined
                        ? data.lowStockThreshold
                        : 2,

                createdAt: data.createdAt || null,
                updatedAt: data.updatedAt || null
            };
        });

        products.sort((a, b) => {
            return getTimestampValue(b.createdAt) -
                getTimestampValue(a.createdAt);
        });

        selectedProductIds.clear();

        renderProducts();
        renderStatistics();
        renderRecentProducts();
        renderInventory();

        console.log("Products loaded:", products.length);

    } catch (error) {
        console.error("Product loading error:", error);

        productList.innerHTML =
            '<p class="empty-state">Could not load products. Check Firestore rules and your connection.</p>';

        recentProducts.innerHTML =
            '<p class="empty-state">Inventory could not be loaded.</p>';

        inventoryList.innerHTML =
            '<p class="empty-state">Inventory could not be loaded.</p>';

        showToast(getErrorMessage(error), "error");

    } finally {
        loadingProducts = false;
    }
}


/* =========================================================
   15. DASHBOARD STATISTICS
========================================================= */

function renderStatistics() {
    totalProducts.textContent = products.length;

    newProducts.textContent = products.filter(
        product => product.condition === "Brand-new"
    ).length;

    usedProducts.textContent = products.filter(
        product => product.condition === "UK-used"
    ).length;

    activeProducts.textContent = products.filter(
        product => product.isActive
    ).length;

    const tracked = products.filter(
        product => getStockQuantity(product) !== null
    );

    const low = products.filter(
        product => getStockStatus(product).type === "low"
    );

    const out = products.filter(
        product => getStockStatus(product).type === "out"
    );

    lowStockCount.textContent = low.length;
    outOfStockCount.textContent = out.length;
    trackedStockCount.textContent = tracked.length;

    inventoryTracked.textContent = tracked.length;
    inventoryLow.textContent = low.length;
    inventoryOut.textContent = out.length;
    inventoryUntracked.textContent = products.length - tracked.length;
}


/* =========================================================
   16. RECENT PRODUCTS
========================================================= */

function renderRecentProducts() {
    if (!products.length) {
        recentProducts.innerHTML =
            '<p class="empty-state">No products have been added yet.</p>';
        return;
    }

    recentProducts.innerHTML = products.slice(0, 5).map(product => {
        const image = safeImageURL(product.image);

        return `
            <div class="recent-item">
                <img
                    src="${escapeHTML(image)}"
                    alt="${escapeHTML(product.name)}"
                    onerror="this.style.visibility='hidden'"
                >
                <div>
                    <strong>${escapeHTML(product.name)}</strong>
                    <small>
                        ${escapeHTML(product.condition)} ·
                        ${escapeHTML(product.storage)} ·
                        ${formatMoney(product.price)}
                    </small>
                </div>
            </div>
        `;
    }).join("");
}


/* =========================================================
   17. PRODUCT FILTERING AND SORTING
========================================================= */

function getFilteredProducts() {
    const searchTerm = productSearch.value.trim().toLowerCase();
    const selectedCondition = conditionFilter.value;
    const selectedAvailability = availabilityFilter.value;
    const sortOption = productSort.value;

    let filtered = products.filter(product => {
        const searchableText = [
            product.name,
            product.model,
            product.condition,
            product.storage,
            product.availability
        ].join(" ").toLowerCase();

        const matchesSearch = searchableText.includes(searchTerm);

        const matchesCondition =
            selectedCondition === "all" ||
            product.condition === selectedCondition;

        const matchesAvailability =
            selectedAvailability === "all" ||
            product.availability === selectedAvailability;

        return matchesSearch && matchesCondition && matchesAvailability;
    });

    filtered = [...filtered];

    switch (sortOption) {
        case "oldest":
            filtered.sort((a, b) =>
                getTimestampValue(a.createdAt) -
                getTimestampValue(b.createdAt)
            );
            break;

        case "price-high":
            filtered.sort((a, b) => b.price - a.price);
            break;

        case "price-low":
            filtered.sort((a, b) => a.price - b.price);
            break;

        case "name":
            filtered.sort((a, b) =>
                a.name.localeCompare(b.name)
            );
            break;

        default:
            filtered.sort((a, b) =>
                getTimestampValue(b.createdAt) -
                getTimestampValue(a.createdAt)
            );
    }

    return filtered;
}


/* =========================================================
   18. RENDER PRODUCT LIST
========================================================= */

function renderProducts() {
    const filteredProducts = getFilteredProducts();

    if (!filteredProducts.length) {
        productList.innerHTML =
            '<p class="empty-state">No matching products found.</p>';

        updateSelectionInterface([]);
        return;
    }

    productList.innerHTML = filteredProducts.map(product => {
        const image = safeImageURL(product.image);
        const stock = getStockStatus(product);

        return `
            <article class="product-row">

                <div class="product-info">
                    <input
                        class="product-select"
                        type="checkbox"
                        data-select-product="${escapeHTML(product.id)}"
                        ${selectedProductIds.has(product.id) ? "checked" : ""}
                        aria-label="Select ${escapeHTML(product.name)}"
                    >

                    <img
                        src="${escapeHTML(image)}"
                        alt="${escapeHTML(product.name)}"
                        onerror="this.style.visibility='hidden'"
                    >

                    <div>
                        <strong>${escapeHTML(product.name)}</strong>
                        <small>
                            ${escapeHTML(product.condition)} ·
                            ${escapeHTML(product.storage)}
                        </small>
                    </div>
                </div>

                <div class="product-meta">
                    ${formatMoney(product.price)}
                </div>

                <div class="product-meta">
                    <span class="status-pill ${product.isActive ? "" : "inactive"}">
                        ${product.isActive ? "Active" : "Inactive"}
                    </span>
                </div>

                <div class="product-meta availability-cell">
                    <span class="status-pill ${stock.className}">
                        ${escapeHTML(stock.label)}
                    </span>
                </div>

                <div class="row-actions">
                    <button type="button" data-edit="${escapeHTML(product.id)}">
                        Edit
                    </button>

                    <button type="button" data-toggle="${escapeHTML(product.id)}">
                        ${product.isActive ? "Deactivate" : "Activate"}
                    </button>

                    <button type="button"
                            class="delete-button"
                            data-delete="${escapeHTML(product.id)}">
                        Delete
                    </button>
                </div>

            </article>
        `;
    }).join("");

    updateSelectionInterface(filteredProducts);
}


function updateSelectionInterface(visibleProducts) {
    const visibleIds = visibleProducts.map(product => product.id);

    const selectedVisible = visibleIds.filter(
        id => selectedProductIds.has(id)
    );

    selectedCount.textContent =
        `${selectedProductIds.size} selected`;

    selectAllProducts.checked =
        visibleIds.length > 0 &&
        selectedVisible.length === visibleIds.length;

    selectAllProducts.indeterminate =
        selectedVisible.length > 0 &&
        selectedVisible.length < visibleIds.length;

    const hasSelection = selectedProductIds.size > 0;

    bulkActivateButton.disabled = !hasSelection;
    bulkDeactivateButton.disabled = !hasSelection;
    bulkDeleteButton.disabled = !hasSelection;
}


/* =========================================================
   19. PRODUCT FILTER EVENTS
========================================================= */

productSearch.addEventListener("input", renderProducts);
conditionFilter.addEventListener("change", renderProducts);
availabilityFilter.addEventListener("change", renderProducts);
productSort.addEventListener("change", renderProducts);


selectAllProducts.addEventListener("change", () => {
    const visibleProducts = getFilteredProducts();

    if (selectAllProducts.checked) {
        visibleProducts.forEach(product => {
            selectedProductIds.add(product.id);
        });
    } else {
        visibleProducts.forEach(product => {
            selectedProductIds.delete(product.id);
        });
    }

    renderProducts();
});


productList.addEventListener("change", event => {
    const checkbox = event.target.closest("[data-select-product]");

    if (!checkbox) return;

    const productId = checkbox.dataset.selectProduct;

    if (checkbox.checked) {
        selectedProductIds.add(productId);
    } else {
        selectedProductIds.delete(productId);
    }

    updateSelectionInterface(getFilteredProducts());
});


/* =========================================================
   20. INVENTORY MANAGEMENT VIEW
========================================================= */

function renderInventory() {
    if (!products.length) {
        inventoryList.innerHTML =
            '<p class="empty-state">No products are available.</p>';
        return;
    }

    const sortedProducts = [...products].sort((a, b) => {
        const rank = { out: 0, low: 1, untracked: 2, good: 3 };

        return rank[getStockStatus(a).type] -
            rank[getStockStatus(b).type];
    });

    inventoryList.innerHTML = `
        <div class="inventory-row inventory-heading">
            <span>Product</span>
            <span>Quantity</span>
            <span class="inventory-extra">Alert level</span>
            <span>Status</span>
            <span>Action</span>
        </div>
        ${sortedProducts.map(product => {
            const quantity = getStockQuantity(product);
            const stock = getStockStatus(product);
            const threshold = getLowStockThreshold(product);

            let stockClass = "stock-good";

            if (stock.type === "low") stockClass = "stock-warning";
            if (stock.type === "out") stockClass = "stock-danger";

            return `
                <div class="inventory-row">
                    <strong>${escapeHTML(product.name)}</strong>

                    <span class="${stockClass}">
                        ${quantity === null ? "Not recorded" : quantity}
                    </span>

                    <span class="inventory-extra">
                        ${quantity === null ? "—" : threshold}
                    </span>

                    <span class="${stockClass}">
                        ${escapeHTML(stock.label)}
                    </span>

                    <button type="button" data-inventory-edit="${escapeHTML(product.id)}">
                        Edit
                    </button>
                </div>
            `;
        }).join("")}
    `;
}


inventoryList.addEventListener("click", event => {
    const button = event.target.closest("[data-inventory-edit]");

    if (!button) return;

    const product = products.find(
        item => item.id === button.dataset.inventoryEdit
    );

    if (!product) return;

    showSection("products");
    openProductForm(product);
});


/* =========================================================
   21. OPEN PRODUCT FORM
========================================================= */

function openProductForm(product = null) {
    productForm.reset();

    productImage.value = "";

    clearImagePreview();

    setFormMessage("");
    setImageStatus("");

    editingProductId.value = product ? product.id : "";

    if (product) {
        productFormTitle.textContent = "Edit product";
        saveProductButton.textContent = "Update product";

        productName.value = product.name;
        productModel.value = product.model;
        productCondition.value = product.condition;
        productStorage.value = product.storage;
        productPrice.value = product.price;
        productAvailability.value = product.availability;
        productBattery.value = product.battery;
        productWarranty.value = product.warranty;
        productDescription.value = product.description;
        productIsActive.checked = product.isActive;

        productStockQuantity.value =
            getStockQuantity(product) === null
                ? ""
                : getStockQuantity(product);

        productLowStockThreshold.value =
            getLowStockThreshold(product);

        if (product.image) {
            displayExistingImage(product.image);
            setImageStatus(
                "Current image will be kept unless you select a new one."
            );
        }

    } else {
        productFormTitle.textContent = "Add a product";
        saveProductButton.textContent = "Save product";

        productIsActive.checked = true;
        productStockQuantity.value = "";
        productLowStockThreshold.value = "2";
    }

    productFormPanel.hidden = false;

    productFormPanel.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}


function closeProductForm() {
    if (savingProduct) return;

    productFormPanel.hidden = true;
    productForm.reset();

    productImage.value = "";

    clearImagePreview();

    editingProductId.value = "";

    productFormTitle.textContent = "Add a product";
    saveProductButton.textContent = "Save product";

    setFormMessage("");
    setImageStatus("");
}


showProductFormButton.addEventListener("click", () => {
    openProductForm();
});

cancelProductButton.addEventListener("click", closeProductForm);
cancelProductButtonBottom.addEventListener("click", closeProductForm);


/* =========================================================
   22. DEVICE IMAGE SELECTION
========================================================= */

productImage.addEventListener("change", () => {
    const file = productImage.files?.[0];

    clearImagePreview();

    setFormMessage("");
    setImageStatus("");

    if (!file) return;

    const validationError = validateImageFile(file);

    if (validationError) {
        productImage.value = "";
        setImageStatus(validationError, "error");
        return;
    }

    currentPreviewObjectURL = URL.createObjectURL(file);

    imagePreview.onload = () => {
        imagePreview.hidden = false;
        setImageStatus("Image selected and ready to upload.");
    };

    imagePreview.onerror = () => {
        clearImagePreview();
        productImage.value = "";

        setImageStatus(
            "Could not preview this image. Please select another picture.",
            "error"
        );
    };

    imagePreview.src = currentPreviewObjectURL;
});


/* =========================================================
   23. SAVE / UPDATE PRODUCT
========================================================= */

productForm.addEventListener("submit", async event => {
    event.preventDefault();

    if (!currentAdmin || savingProduct) return;

    const name = productName.value.trim();
    const model = productModel.value.trim() || name;
    const condition = productCondition.value;
    const storageSize = productStorage.value;
    const price = Number(productPrice.value);
    const availability = productAvailability.value;
    const battery = productBattery.value.trim();
    const warranty = productWarranty.value.trim();
    const description = productDescription.value.trim();
    const isActive = productIsActive.checked;

    const selectedImage = productImage.files?.[0] || null;
    const productId = editingProductId.value;

    const existingProduct = productId
        ? products.find(item => item.id === productId)
        : null;

    const stockInput = productStockQuantity.value.trim();
    const thresholdInput = productLowStockThreshold.value.trim();

    if (!name || !condition || !storageSize || !description) {
        setFormMessage("Please complete all required fields.");
        return;
    }

    if (!Number.isFinite(price) || price < 0) {
        setFormMessage("Enter a valid product price.");
        return;
    }

    if (productId && !existingProduct) {
        setFormMessage(
            "Product not found. Refresh your inventory and try again."
        );
        return;
    }

    let stockQuantity = null;

    if (stockInput !== "") {
        stockQuantity = Number(stockInput);

        if (
            !Number.isInteger(stockQuantity) ||
            stockQuantity < 0
        ) {
            setFormMessage(
                "Stock quantity must be a whole number of zero or more."
            );
            return;
        }
    }

    let lowStockThreshold = 2;

    if (thresholdInput !== "") {
        lowStockThreshold = Number(thresholdInput);

        if (
            !Number.isInteger(lowStockThreshold) ||
            lowStockThreshold < 0
        ) {
            setFormMessage(
                "Low-stock threshold must be a whole number of zero or more."
            );
            return;
        }
    }

    if (selectedImage) {
        const validationError = validateImageFile(selectedImage);

        if (validationError) {
            setImageStatus(validationError, "error");
            return;
        }
    }

    /*
       Keep the existing image if no new image is selected.
    */

    let imageURL = existingProduct?.image || "";

    /*
       Preserve existing quantity if the field is left blank.
       New products with no quantity remain untracked.
    */

    if (stockInput === "" && existingProduct) {
        stockQuantity = getStockQuantity(existingProduct);
    }

    savingProduct = true;

    saveProductButton.disabled = true;
    cancelProductButton.disabled = true;
    cancelProductButtonBottom.disabled = true;

    saveProductButton.textContent =
        selectedImage ? "Uploading image..." : "Saving...";

    try {
        if (selectedImage) {
            setImageStatus("Uploading image to Cloudinary...");

            imageURL = await uploadProductImage(selectedImage);

            setImageStatus(
                "Image uploaded. Saving product information..."
            );
        }

        const productData = {
            name,
            model,
            condition,
            storage: storageSize,
            price,
            availability,
            battery,
            warranty,
            description,
            image: imageURL,
            isActive,
            lowStockThreshold,
            updatedAt: serverTimestamp()
        };

        /*
           Only write stockQuantity when a quantity is recorded.
           This avoids converting older products into zero-stock
           products merely because they had no quantity field.
        */

        if (stockQuantity !== null) {
            productData.stockQuantity = stockQuantity;
        } else if (existingProduct) {
            productData.stockQuantity = null;
        }

        if (productId) {
            await updateDoc(
                doc(db, "products", productId),
                productData
            );

            showToast("Product updated successfully.");

        } else {
            productData.createdAt = serverTimestamp();

            await addDoc(
                collection(db, "products"),
                productData
            );

            showToast("Product added successfully.");
        }

        /*
           Close after saving and refresh the database list.
        */

        productFormPanel.hidden = true;
        productForm.reset();
        productImage.value = "";
        clearImagePreview();
        editingProductId.value = "";
        setFormMessage("");
        setImageStatus("");

        await loadProducts();

    } catch (error) {
        console.error("Product save or image upload error:", error);

        setFormMessage(getErrorMessage(error));
        showToast(getErrorMessage(error), "error");

    } finally {
        savingProduct = false;

        saveProductButton.disabled = false;
        cancelProductButton.disabled = false;
        cancelProductButtonBottom.disabled = false;

        saveProductButton.textContent =
            editingProductId.value ? "Update product" : "Save product";
    }
});


/* =========================================================
   24. PRODUCT ACTIONS
========================================================= */

productList.addEventListener("click", async event => {
    const button = event.target.closest("button");

    if (!button) return;

    const editId = button.dataset.edit;
    const toggleId = button.dataset.toggle;
    const deleteId = button.dataset.delete;

    if (editId) {
        const product = products.find(item => item.id === editId);

        if (product) openProductForm(product);

        return;
    }

    if (toggleId) {
        const product = products.find(item => item.id === toggleId);

        if (!product) return;

        button.disabled = true;

        try {
            await updateDoc(
                doc(db, "products", toggleId),
                {
                    isActive: !product.isActive,
                    updatedAt: serverTimestamp()
                }
            );

            showToast(
                product.isActive
                    ? "Product deactivated."
                    : "Product activated."
            );

            await loadProducts();

        } catch (error) {
            console.error("Product status update error:", error);
            showToast(getErrorMessage(error), "error");
        }

        return;
    }

    if (deleteId) {
        const product = products.find(item => item.id === deleteId);

        if (!product) return;

        const confirmed = window.confirm(
            `Delete ${product.name} permanently? This cannot be undone.`
        );

        if (!confirmed) return;

        button.disabled = true;

        try {
            await deleteDoc(doc(db, "products", deleteId));

            selectedProductIds.delete(deleteId);

            showToast("Product deleted.");

            await loadProducts();

        } catch (error) {
            console.error("Product delete error:", error);
            showToast(getErrorMessage(error), "error");
        }
    }
});


/* =========================================================
   25. BULK PRODUCT ACTIONS
========================================================= */

async function runBulkUpdate(activeStatus) {
    if (!currentAdmin || selectedProductIds.size === 0) return;

    const action = activeStatus ? "activate" : "deactivate";

    const confirmed = window.confirm(
        `${action.charAt(0).toUpperCase() + action.slice(1)} ${selectedProductIds.size} selected product(s)?`
    );

    if (!confirmed) return;

    const ids = [...selectedProductIds];

    bulkActivateButton.disabled = true;
    bulkDeactivateButton.disabled = true;
    bulkDeleteButton.disabled = true;

    try {
        for (const id of ids) {
            await updateDoc(
                doc(db, "products", id),
                {
                    isActive: activeStatus,
                    updatedAt: serverTimestamp()
                }
            );
        }

        selectedProductIds.clear();

        showToast(`${ids.length} product(s) updated.`);

        await loadProducts();

    } catch (error) {
        console.error("Bulk product update error:", error);
        showToast(getErrorMessage(error), "error");
        await loadProducts();
    }
}


bulkActivateButton.addEventListener("click", () => {
    runBulkUpdate(true);
});

bulkDeactivateButton.addEventListener("click", () => {
    runBulkUpdate(false);
});


bulkDeleteButton.addEventListener("click", async () => {
    if (!currentAdmin || selectedProductIds.size === 0) return;

    const ids = [...selectedProductIds];

    const confirmed = window.confirm(
        `Permanently delete ${ids.length} selected product(s)? This cannot be undone.`
    );

    if (!confirmed) return;

    bulkActivateButton.disabled = true;
    bulkDeactivateButton.disabled = true;
    bulkDeleteButton.disabled = true;

    try {
        for (const id of ids) {
            await deleteDoc(doc(db, "products", id));
        }

        selectedProductIds.clear();

        showToast(`${ids.length} product(s) deleted.`);

        await loadProducts();

    } catch (error) {
        console.error("Bulk product deletion error:", error);
        showToast(getErrorMessage(error), "error");
        await loadProducts();
    }
});


/* =========================================================
   26. EXPORT PRODUCTS TO CSV
========================================================= */

function csvEscape(value) {
    const text = String(value ?? "");
    return `"${text.replace(/"/g, '""')}"`;
}


function exportProductsToCSV() {
    if (!products.length) {
        showToast("There are no products to export.", "error");
        return;
    }

    const headers = [
        "Product ID",
        "Product Name",
        "Model",
        "Condition",
        "Storage",
        "Price GHS",
        "Availability",
        "Battery Health",
        "Warranty",
        "Stock Quantity",
        "Low Stock Threshold",
        "Active",
        "Image URL",
        "Description"
    ];

    const rows = products.map(product => [
        product.id,
        product.name,
        product.model,
        product.condition,
        product.storage,
        product.price,
        product.availability,
        product.battery,
        product.warranty,
        getStockQuantity(product) ?? "",
        getLowStockThreshold(product),
        product.isActive ? "Yes" : "No",
        product.image,
        product.description
    ]);

    const csv = [
        headers.map(csvEscape).join(","),
        ...rows.map(row => row.map(csvEscape).join(","))
    ].join("\r\n");

    const blob = new Blob(
        ["\uFEFF" + csv],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `mr-sly-products-${new Date().toISOString().slice(0, 10)}.csv`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);

    showToast("Product CSV exported successfully.");
}


exportProductsButton.addEventListener(
    "click",
    exportProductsToCSV
);


/* =========================================================
   27. INITIAL PAGE STATE
========================================================= */

showLogin();

console.log(
    "Mr.Sly's iPhone Centre professional admin dashboard initialized."
);

console.log(
    "Firebase Authentication and Firestore are enabled."
);

console.log(
    "Cloudinary direct device image uploads are enabled."
);

console.log(
    "Firebase Storage is not being used."
);

console.log(
    "Inventory management, stock alerts, bulk actions and CSV export are enabled."
);
