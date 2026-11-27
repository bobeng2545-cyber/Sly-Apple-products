
"use strict";

/* =========================================================
   MR.SLY'S IPHONE CENTRE
   MULTI-CATEGORY ADMIN DASHBOARD

   Firebase Authentication
   Firestore product and category management
   Cloudinary image uploads
   Inventory tracking
   Stock alerts
   Bulk product actions
   CSV export
   New Arrivals management
   Flash Sales management

   Firebase Storage is NOT used.
========================================================= */

import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";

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
    serverTimestamp,
    Timestamp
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

const app = getApps().length
    ? getApp()
    : initializeApp(firebaseConfig);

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
   3. GENERAL HELPERS
========================================================= */

const $ = id => document.getElementById(id);

const el = {
    loginScreen: $("loginScreen"),
    dashboardScreen: $("dashboardScreen"),

    loginForm: $("loginForm"),
    loginEmail: $("loginEmail"),
    loginPassword: $("loginPassword"),
    loginButton: $("loginButton"),
    loginError: $("loginError"),

    logoutButton: $("logoutButton"),
    adminEmailLabel: $("adminEmailLabel"),
    adminAvatar: $("adminAvatar"),

    pageTitle: $("pageTitle"),
    currentDate: $("currentDate"),

    sidebar: $("sidebar"),
    mobileMenuButton: $("mobileMenuButton"),
    toast: $("toast"),

    staffCurrentEmail: $("staffCurrentEmail"),
    staffCurrentUid: $("staffCurrentUid"),

    totalProducts: $("totalProducts"),
    newProducts: $("newProducts"),
    usedProducts: $("usedProducts"),
    activeProducts: $("activeProducts"),
    recentProducts: $("recentProducts"),

    lowStockCount: $("lowStockCount"),
    outOfStockCount: $("outOfStockCount"),
    trackedStockCount: $("trackedStockCount"),

    inventoryTracked: $("inventoryTracked"),
    inventoryLow: $("inventoryLow"),
    inventoryOut: $("inventoryOut"),
    inventoryUntracked: $("inventoryUntracked"),
    inventoryList: $("inventoryList"),

    productFormPanel: $("productFormPanel"),
    productForm: $("productForm"),
    productFormTitle: $("productFormTitle"),
    productFormMessage: $("productFormMessage"),
    editingProductId: $("editingProductId"),

    productCategory: $("productCategory"),
    productSubcategory: $("productSubcategory"),

    productName: $("productName"),
    productModel: $("productModel"),
    productBrand: $("productBrand"),

    productCondition: $("productCondition"),
    productStorage: $("productStorage"),
    productPrice: $("productPrice"),
    productAvailability: $("productAvailability"),

    productBattery: $("productBattery"),
    productWarranty: $("productWarranty"),

    productSize: $("productSize"),
    productColour: $("productColour"),
    productMaterial: $("productMaterial"),
    productPlatform: $("productPlatform"),

    productSpecifications: $("productSpecifications"),
    productDescription: $("productDescription"),

    productStockQuantity: $("productStockQuantity"),
    productLowStockThreshold: $("productLowStockThreshold"),

    productImage: $("productImage"),
    productIsActive: $("productIsActive"),

    // NEW ARRIVALS
    productIsNewArrival: $("productIsNewArrival"),

    imagePreview: $("imagePreview"),
    imageUploadStatus: $("imageUploadStatus"),

    showProductFormButton: $("showProductFormButton"),
    cancelProductButton: $("cancelProductButton"),
    cancelProductButtonBottom: $("cancelProductButtonBottom"),
    saveProductButton: $("saveProductButton"),

    productSearch: $("productSearch"),
    categoryFilter: $("categoryFilter"),
    conditionFilter: $("conditionFilter"),
    availabilityFilter: $("availabilityFilter"),
    productSort: $("productSort"),

    productList: $("productList"),

    selectAllProducts: $("selectAllProducts"),
    selectedCount: $("selectedCount"),

    bulkActivateButton: $("bulkActivateButton"),
    bulkDeactivateButton: $("bulkDeactivateButton"),
    bulkDeleteButton: $("bulkDeleteButton"),

    exportProductsButton: $("exportProductsButton"),

    categoryFormPanel: $("categoryFormPanel"),
    categoryForm: $("categoryForm"),
    categoryFormTitle: $("categoryFormTitle"),
    categoryFormMessage: $("categoryFormMessage"),
    editingCategoryId: $("editingCategoryId"),

    categoryName: $("categoryName"),
    categoryDescription: $("categoryDescription"),
    categorySubcategories: $("categorySubcategories"),
    categoryIsActive: $("categoryIsActive"),

    showCategoryFormButton: $("showCategoryFormButton"),
    cancelCategoryButton: $("cancelCategoryButton"),
    cancelCategoryButtonBottom: $("cancelCategoryButtonBottom"),
    saveCategoryButton: $("saveCategoryButton"),

    categoryList: $("categoryList"),

    // FLASH SALES
    totalFlashSales: $("totalFlashSales"),
    liveFlashSales: $("liveFlashSales"),
    scheduledFlashSales: $("scheduledFlashSales"),

    addFlashSaleButton: $("addFlashSaleButton"),
    flashSaleFormPanel: $("flashSaleFormPanel"),
    flashSaleFormTitle: $("flashSaleFormTitle"),
    closeFlashSaleForm: $("closeFlashSaleForm"),
    flashSaleForm: $("flashSaleForm"),
    editingFlashSaleId: $("editingFlashSaleId"),

    flashSaleProduct: $("flashSaleProduct"),
    flashSaleOriginalPrice: $("flashSaleOriginalPrice"),
    flashSaleDiscountedPrice: $("flashSaleDiscountedPrice"),
    flashSaleStart: $("flashSaleStart"),
    flashSaleEnd: $("flashSaleEnd"),
    flashSaleActive: $("flashSaleActive"),

    flashSaleFormMessage: $("flashSaleFormMessage"),
    cancelFlashSaleButton: $("cancelFlashSaleButton"),
    saveFlashSaleButton: $("saveFlashSaleButton"),
    flashSalesList: $("flashSalesList")
};


const sectionIds = [
    "overview",
    "products",
    "categories",
    "inventory",
    "flashSales",
    "orders",
    "customers",
    "reports",
    "staff",
    "settings"
];

const sectionTitles = Object.fromEntries(
    sectionIds.map(s => [
        s,
        s === "staff"
            ? "Staff & Permissions"
            : s === "flashSales"
                ? "Flash Sales"
                : s[0].toUpperCase() + s.slice(1)
    ])
);

const sections = Object.fromEntries(
    sectionIds.map(s => [
        s,
        $(`${s}Section`)
    ])
);


/* =========================================================
   4. APPLICATION STATE
========================================================= */

let products = [];
let categories = [];

let currentAdmin = null;

let savingProduct = false;
let savingCategory = false;

let loadingProducts = false;
let loadingCategories = false;

let toastTimer = null;
let previewObjectURL = null;

let selectedProductIds = new Set();

let flashSales = [];
let savingFlashSale = false;
let loadingFlashSales = false;


/* =========================================================
   5. GENERAL UTILITIES
========================================================= */

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, c => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    }[c]));
}


function formatMoney(value) {
    return new Intl.NumberFormat("en-GH", {
        style: "currency",
        currency: "GHS",
        maximumFractionDigits: 2
    }).format(Number(value) || 0);
}


function toast(message, type = "success") {
    clearTimeout(toastTimer);

    el.toast.textContent = message;

    el.toast.className =
        `toast show ${type === "error" ? "error" : ""}`;

    toastTimer = setTimeout(() => {
        el.toast.className = "toast";
    }, 3500);
}


function errorMessage(error) {
    const code = error?.code || "";

    const known = {
        "auth/invalid-credential":
            "The email or password is incorrect.",

        "auth/user-not-found":
            "No account was found with that email.",

        "auth/wrong-password":
            "The password is incorrect.",

        "auth/invalid-email":
            "Enter a valid email address.",

        "auth/too-many-requests":
            "Too many attempts. Please wait before trying again.",

        "auth/network-request-failed":
            "Network error. Check your connection.",

        "permission-denied":
            "Access denied. Check your Firestore security rules.",

        "firestore/permission-denied":
            "Access denied. Check your Firestore security rules."
    };

    return known[code] ||
        error?.message ||
        "Something went wrong.";
}


function setMessage(node, message = "", isError = false) {
    node.textContent = message;

    node.className =
        `message ${message && isError ? "error-message" : ""}`;
}


function safeImageURL(value) {
    if (typeof value !== "string" || !value.trim()) {
        return "";
    }

    try {
        const u = new URL(value.trim());

        return ["https:", "http:"].includes(u.protocol)
            ? u.href
            : "";

    } catch {
        return "";
    }
}


function timestamp(value) {
    if (!value) return 0;

    if (typeof value.toMillis === "function") {
        return value.toMillis();
    }

    if (value instanceof Date) {
        return value.getTime();
    }

    return typeof value === "number"
        ? value
        : 0;
}


function quantity(product) {
    if (
        product.stockQuantity === null ||
        product.stockQuantity === undefined ||
        product.stockQuantity === ""
    ) {
        return null;
    }

    const n = Number(product.stockQuantity);

    return Number.isFinite(n) && n >= 0
        ? n
        : null;
}


function threshold(product) {
    const n = Number(product.lowStockThreshold);

    return Number.isInteger(n) && n >= 0
        ? n
        : 2;
}


function stockStatus(product) {
    const q = quantity(product);

    if (q === null) {
        return {
            label: "Not tracked",
            className: "",
            type: "untracked"
        };
    }

    if (q === 0) {
        return {
            label: "Out of stock",
            className: "inactive",
            type: "out"
        };
    }

    if (q <= threshold(product)) {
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


function categoryFor(product) {
    return categories.find(
        c => c.id === product.categoryId
    ) || categories.find(c =>
        c.name.toLowerCase() ===
        String(
            product.categoryName ||
            product.category ||
            ""
        ).toLowerCase()
    ) || null;
}


function isIPhone(product) {
    const category = categoryFor(product);

    const categoryText = `
        ${category?.name || product.categoryName || product.category || ""}
        ${product.name || ""}
        ${product.model || ""}
    `.toLowerCase();

    return categoryText.includes("iphone") ||
        categoryText.includes("phone") ||
        categoryText.includes("mobile");
}


function isIPhoneCategory(category) {
    return /iphone|phone|mobile|tablet/i.test(
        category?.name || ""
    );
}


/* =========================================================
   6. CATEGORY DROPDOWNS
========================================================= */

function updateCategorySelects(selectedId = "") {
    const active = categories
        .filter(c => c.isActive !== false)
        .sort((a, b) => a.name.localeCompare(b.name));

    el.productCategory.innerHTML =
        `<option value="">Select a category</option>` +
        active.map(c =>
            `<option value="${escapeHTML(c.id)}">${escapeHTML(c.name)}</option>`
        ).join("");

    if (
        selectedId &&
        active.some(c => c.id === selectedId)
    ) {
        el.productCategory.value = selectedId;
    }

    const currentFilter =
        el.categoryFilter.value || "all";

    el.categoryFilter.innerHTML =
        `<option value="all">All categories</option>` +
        categories.map(c =>
            `<option value="${escapeHTML(c.id)}">
                ${escapeHTML(c.name)}
                ${c.isActive === false ? " (Inactive)" : ""}
            </option>`
        ).join("");

    if (
        [...el.categoryFilter.options].some(
            o => o.value === currentFilter
        )
    ) {
        el.categoryFilter.value = currentFilter;
    }

    refreshSubcategoryOptions();
}


function refreshSubcategoryOptions(selected = "") {
    const category = categories.find(
        c => c.id === el.productCategory.value
    );

    const subs = Array.isArray(category?.subcategories)
        ? category.subcategories
        : [];

    el.productSubcategory.innerHTML =
        `<option value="">Select subcategory (optional)</option>` +
        subs.map(s =>
            `<option value="${escapeHTML(s)}">${escapeHTML(s)}</option>`
        ).join("");

    if (selected && subs.includes(selected)) {
        el.productSubcategory.value = selected;
    }
}


/* =========================================================
   7. DYNAMIC PRODUCT FIELDS
========================================================= */

function applyCategoryFields() {
    const category = categories.find(
        c => c.id === el.productCategory.value
    );

    const name = category?.name || "";

    const iphone = /iphone/i.test(name);

    const phoneTablet = isIPhoneCategory(category);

    const fashion =
        /fashion|clothing|apparel|shoe|footwear/i.test(name);

    const beauty =
        /beauty|personal care|cosmetic|skincare/i.test(name);

    const gaming = /gaming|game/i.test(name);

    const show = {
        condition: phoneTablet,

        storage:
            phoneTablet ||
            /computer|laptop|electronic/i.test(name),

        battery: iphone,

        warranty: !fashion && !beauty,

        size: fashion || beauty,

        colour:
            fashion ||
            /home|kitchen|accessor/i.test(name),

        material:
            fashion ||
            /home|kitchen/i.test(name),

        platform: gaming
    };

    document.querySelectorAll(
        "[data-field-group]"
    ).forEach(field => {
        const key = field.dataset.fieldGroup;

        field.hidden = !show[key];
    });

    el.productCondition.required = false;
    el.productStorage.required = false;
    el.productBattery.required = false;

    if (iphone) {
        el.productCondition.required = true;
        el.productStorage.required = true;
    }
}


/* =========================================================
   8. IMAGE PREVIEW AND CLOUDINARY UPLOAD
========================================================= */

function clearPreview() {
    if (previewObjectURL) {
        URL.revokeObjectURL(previewObjectURL);
    }

    previewObjectURL = null;

    el.imagePreview.onload = null;
    el.imagePreview.onerror = null;

    el.imagePreview.hidden = true;

    el.imagePreview.removeAttribute("src");
}


function showImage(url) {
    clearPreview();

    const valid = safeImageURL(url);

    if (!valid) return;

    el.imagePreview.onload = () => {
        el.imagePreview.hidden = false;
    };

    el.imagePreview.onerror = () => {
        el.imagePreview.hidden = true;

        el.imagePreview.removeAttribute("src");
    };

    el.imagePreview.src = valid;
}


function validateImage(file) {
    if (!file) {
        return "Choose an image.";
    }

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        return "Use JPG, PNG, WEBP or GIF.";
    }

    if (file.size > MAX_IMAGE_SIZE) {
        return "Image must not exceed 8MB.";
    }

    return "";
}


async function uploadImage(file) {
    const issue = validateImage(file);

    if (issue) {
        throw new Error(issue);
    }

    const body = new FormData();

    body.append("file", file);

    body.append(
        "upload_preset",
        CLOUDINARY_UPLOAD_PRESET
    );

    const response = await fetch(
        CLOUDINARY_UPLOAD_URL,
        {
            method: "POST",
            body
        }
    );

    const result = await response.json().catch(
        () => ({})
    );

    if (!response.ok) {
        throw new Error(
            result?.error?.message ||
            "Cloudinary image upload failed."
        );
    }

    const url = safeImageURL(result.secure_url);

    if (!url || !url.startsWith("https://")) {
        throw new Error(
            "Cloudinary did not return a secure image URL."
        );
    }

    return url;
}


/* =========================================================
   9. ADMIN AUTHORIZATION
========================================================= */

async function verifyAdministrator(user) {
    if (!user) return false;

    const snap = await getDoc(
        doc(db, "admins", user.uid)
    );

    if (!snap.exists()) return false;

    const data = snap.data();

    return data.role === "admin" &&
        data.active !== false;
}


function showLogin() {
    currentAdmin = null;

    products = [];
    categories = [];

    selectedProductIds.clear();

    el.dashboardScreen.hidden = true;
    el.loginScreen.hidden = false;

    el.sidebar.classList.remove("mobile-open");
}


function showDashboard(user) {
    currentAdmin = user;

    el.loginScreen.hidden = true;
    el.dashboardScreen.hidden = false;

    el.adminEmailLabel.textContent =
        user.email || "Administrator";

    el.adminAvatar.textContent =
        (user.email || "A").charAt(0).toUpperCase();

    el.staffCurrentEmail.textContent =
        user.email || "Not available";

    el.staffCurrentUid.textContent =
        `UID: ${user.uid}`;

    showSection("overview");

    loadAllData();
}


/* =========================================================
   10. LOGIN AND LOGOUT
========================================================= */

el.loginForm.addEventListener(
    "submit",
    async event => {
        event.preventDefault();

        setMessage(el.loginError, "");

        el.loginButton.disabled = true;

        el.loginButton.textContent = "Signing in...";

        try {
            await signInWithEmailAndPassword(
                auth,
                el.loginEmail.value.trim(),
                el.loginPassword.value
            );

        } catch (error) {
            console.error(
                "Admin login error:",
                error
            );

            setMessage(
                el.loginError,
                errorMessage(error),
                true
            );

        } finally {
            el.loginButton.disabled = false;

            el.loginButton.textContent =
                "Sign in securely";
        }
    }
);


onAuthStateChanged(auth, async user => {
    if (!user) {
        showLogin();
        return;
    }

    try {
        if (!(await verifyAdministrator(user))) {
            await signOut(auth);

            showLogin();

            setMessage(
                el.loginError,
                "This account is not authorized to access the admin dashboard.",
                true
            );

            return;
        }

        showDashboard(user);

    } catch (error) {
        console.error(
            "Administrator verification failed:",
            error
        );

        try {
            await signOut(auth);
        } catch (e) {
            console.error(e);
        }

        showLogin();

        setMessage(
            el.loginError,
            "Could not verify administrator access. Check your connection and Firebase rules.",
            true
        );
    }
});


el.logoutButton.addEventListener(
    "click",
    async () => {
        el.logoutButton.disabled = true;

        try {
            await signOut(auth);

            toast("You have signed out.");

        } catch (error) {
            toast(
                errorMessage(error),
                "error"
            );

        } finally {
            el.logoutButton.disabled = false;
        }
    }
);


/* =========================================================
   11. DASHBOARD NAVIGATION
========================================================= */

function showSection(key) {
    if (!sections[key]) return;

    Object.entries(sections).forEach(
        ([name, node]) => {
            if (node) {
                node.hidden = name !== key;
            }
        }
    );

    el.pageTitle.textContent =
        sectionTitles[key] || "Dashboard";

    document.querySelectorAll(
        ".side-link"
    ).forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.section === key
        );
    });

    el.sidebar.classList.remove("mobile-open");

    if (key === "inventory") {
        renderInventory();
    }

    if (key === "categories") {
        renderCategories();
    }

    if (key === "products") {
        renderProducts();
    }

    if (key === "flashSales") {
        renderFlashSales();
    }
}


document.querySelectorAll(
    ".side-link"
).forEach(button => {
    button.addEventListener(
        "click",
        () => {
            const section = button.dataset.section;

            if (section) {
                showSection(section);
            }
        }
    );
});


document.querySelectorAll(
    "[data-open-products]"
).forEach(button => {
    button.addEventListener(
        "click",
        () => showSection("products")
    );
});


document.querySelectorAll(
    "[data-open-inventory]"
).forEach(button => {
    button.addEventListener(
        "click",
        () => showSection("inventory")
    );
});


el.mobileMenuButton.addEventListener(
    "click",
    () => {
        el.sidebar.classList.toggle(
            "mobile-open"
        );
    }
);


document.addEventListener(
    "click",
    event => {
        if (
            window.innerWidth <= 760 &&
            el.sidebar.classList.contains("mobile-open") &&
            !el.sidebar.contains(event.target) &&
            !el.mobileMenuButton.contains(event.target)
        ) {
            el.sidebar.classList.remove(
                "mobile-open"
            );
        }
    }
);


el.currentDate.textContent =
    new Intl.DateTimeFormat("en-GH", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric"
    }).format(new Date());


/* =========================================================
   12. LOAD DATABASE DATA
========================================================= */

async function loadAllData() {
    await Promise.all([
        loadCategories(),
        loadProducts()
    ]);

    await loadFlashSales();
}


async function loadCategories() {
    if (!currentAdmin || loadingCategories) return;

    loadingCategories = true;

    el.categoryList.innerHTML =
        '<p class="empty-state">Loading categories...</p>';

    try {
        const snap = await getDocs(
            collection(db, "categories")
        );

        categories = snap.docs.map(d => {
            const data = d.data();

            return {
                id: d.id,

                name: String(data.name || ""),

                description:
                    String(data.description || ""),

                subcategories:
                    Array.isArray(data.subcategories)
                        ? data.subcategories
                        : [],

                isActive: data.isActive !== false,

                createdAt: data.createdAt || null,

                updatedAt: data.updatedAt || null
            };

        }).filter(c => c.name.trim());

        categories.sort(
            (a, b) => a.name.localeCompare(b.name)
        );

        updateCategorySelects();

        renderCategories();

        renderProducts();

    } catch (error) {
        console.error(
            "Category loading error:",
            error
        );

        el.categoryList.innerHTML =
            `<p class="empty-state">
                Could not load categories.
                ${escapeHTML(errorMessage(error))}
            </p>`;

        toast(
            errorMessage(error),
            "error"
        );

    } finally {
        loadingCategories = false;
    }
}


async function loadProducts() {
    if (!currentAdmin || loadingProducts) return;

    loadingProducts = true;

    el.productList.innerHTML =
        '<p class="empty-state">Loading products...</p>';

    el.recentProducts.innerHTML =
        '<p class="empty-state">Loading inventory...</p>';

    try {
        const snap = await getDocs(
            collection(db, "products")
        );

        products = snap.docs.map(d => {
            const x = d.data();

            const legacyCategory =
                x.categoryName ||
                x.category ||
                (
                    x.condition || x.storage
                        ? "Phones & Tablets"
                        : "Uncategorised"
                );

            return {
                id: d.id,

                name: x.name || x.model || "Unnamed product",

                model: x.model || x.name || "",

                categoryId: x.categoryId || "",

                categoryName: legacyCategory,

                subcategory: x.subcategory || "",

                brand: x.brand || "",

                condition: x.condition || "",

                storage: x.storage || "",

                price: Number(x.price) || 0,

                availability:
                    x.availability || "In Stock",

                battery: x.battery || "",

                warranty: x.warranty || "",

                size: x.size || "",

                colour: x.colour || "",

                material: x.material || "",

                platform: x.platform || "",

                specifications: x.specifications || "",

                description: x.description || "",

                image:
                    x.image ||
                    x.imageUrl ||
                    x.image_url ||
                    "",

                isActive: x.isActive !== false,

                // NEW ARRIVALS SUPPORT
                isNewArrival:
                    x.isNewArrival === true ||
                    x.is_new_arrival === true,

                stockQuantity:
                    x.stockQuantity !== undefined
                        ? x.stockQuantity
                        : null,

                lowStockThreshold:
                    x.lowStockThreshold !== undefined
                        ? x.lowStockThreshold
                        : 2,

                createdAt: x.createdAt || null,

                updatedAt: x.updatedAt || null
            };
        });

        products.sort(
            (a, b) =>
                timestamp(b.createdAt) -
                timestamp(a.createdAt)
        );

        selectedProductIds.clear();

        renderProducts();

        renderStatistics();

        renderRecentProducts();

        renderInventory();

    } catch (error) {
        console.error(
            "Product loading error:",
            error
        );

        el.productList.innerHTML =
            `<p class="empty-state">
                Could not load products.
                ${escapeHTML(errorMessage(error))}
            </p>`;

        el.recentProducts.innerHTML =
            '<p class="empty-state">Inventory could not be loaded.</p>';

        el.inventoryList.innerHTML =
            '<p class="empty-state">Inventory could not be loaded.</p>';

        toast(
            errorMessage(error),
            "error"
        );

    } finally {
        loadingProducts = false;
    }
}


/* =========================================================
   13. OVERVIEW STATISTICS
========================================================= */

function renderStatistics() {
    el.totalProducts.textContent =
        products.length;

    el.newProducts.textContent =
        products.filter(
            p =>
                isIPhone(p) &&
                p.condition === "Brand-new"
        ).length;

    el.usedProducts.textContent =
        products.filter(
            p =>
                isIPhone(p) &&
                p.condition === "UK-used"
        ).length;

    el.activeProducts.textContent =
        products.filter(
            p => p.isActive
        ).length;

    const tracked = products.filter(
        p => quantity(p) !== null
    );

    el.lowStockCount.textContent =
        products.filter(
            p => stockStatus(p).type === "low"
        ).length;

    el.outOfStockCount.textContent =
        products.filter(
            p => stockStatus(p).type === "out"
        ).length;

    el.trackedStockCount.textContent =
        tracked.length;

    el.inventoryTracked.textContent =
        tracked.length;

    el.inventoryLow.textContent =
        products.filter(
            p => stockStatus(p).type === "low"
        ).length;

    el.inventoryOut.textContent =
        products.filter(
            p => stockStatus(p).type === "out"
        ).length;

    el.inventoryUntracked.textContent =
        products.length - tracked.length;
}


function renderRecentProducts() {
    if (!products.length) {
        el.recentProducts.innerHTML =
            '<p class="empty-state">No products have been added yet.</p>';

        return;
    }

    el.recentProducts.innerHTML =
        products.slice(0, 5).map(p => `
            <div class="recent-item">

                ${
                    safeImageURL(p.image)
                        ? `<img
                            src="${escapeHTML(safeImageURL(p.image))}"
                            alt="${escapeHTML(p.name)}"
                        >`
                        : '<span class="product-image-placeholder">IMG</span>'
                }

                <div>
                    <strong>${escapeHTML(p.name)}</strong>

                    <small>
                        ${escapeHTML(p.categoryName)}
                        ·
                        ${formatMoney(p.price)}
                    </small>
                </div>

            </div>
        `).join("");
}


/* =========================================================
   14. PRODUCT FILTERING
========================================================= */

function filteredProducts() {
    const term =
        el.productSearch.value.trim().toLowerCase();

    const cat = el.categoryFilter.value;

    const cond = el.conditionFilter.value;

    const avail = el.availabilityFilter.value;

    let list = products.filter(p => {
        const text = [
            p.name,
            p.model,
            p.brand,
            p.categoryName,
            p.subcategory,
            p.condition,
            p.storage,
            p.availability,
            p.isNewArrival ? "new arrival featured" : ""
        ].join(" ").toLowerCase();

        return text.includes(term) &&

            (
                cat === "all" ||
                p.categoryId === cat ||
                (
                    !p.categoryId &&
                    categoryFor(p)?.id === cat
                )
            ) &&

            (
                cond === "all" ||
                p.condition === cond
            ) &&

            (
                avail === "all" ||
                p.availability === avail
            );
    });

    list = [...list];

    const sort = el.productSort.value;

    if (sort === "oldest") {
        list.sort(
            (a, b) =>
                timestamp(a.createdAt) -
                timestamp(b.createdAt)
        );

    } else if (sort === "price-high") {
        list.sort(
            (a, b) => b.price - a.price
        );

    } else if (sort === "price-low") {
        list.sort(
            (a, b) => a.price - b.price
        );

    } else if (sort === "name") {
        list.sort(
            (a, b) => a.name.localeCompare(b.name)
        );

    } else {
        list.sort(
            (a, b) =>
                timestamp(b.createdAt) -
                timestamp(a.createdAt)
        );
    }

    return list;
}


/* =========================================================
   15. PRODUCT DISPLAY
========================================================= */

function renderProducts() {
    const list = filteredProducts();

    if (!list.length) {
        el.productList.innerHTML =
            '<p class="empty-state">No matching products found. Add a category first if this is a new store.</p>';

        updateSelection(list);

        return;
    }

    el.productList.innerHTML = list.map(p => {
        const stock = stockStatus(p);

        const img = safeImageURL(p.image);

        return `
            <article class="product-row">

                <div class="product-info">

                    <input
                        class="product-select"
                        type="checkbox"
                        data-select-product="${escapeHTML(p.id)}"
                        ${selectedProductIds.has(p.id) ? "checked" : ""}
                        aria-label="Select ${escapeHTML(p.name)}"
                    >

                    ${
                        img
                            ? `<img
                                src="${escapeHTML(img)}"
                                alt="${escapeHTML(p.name)}"
                            >`
                            : '<span class="product-image-placeholder">IMG</span>'
                    }

                    <div>
                        <strong>${escapeHTML(p.name)}</strong>

                        <small>
                            ${escapeHTML(p.categoryName)}

                            ${
                                p.subcategory
                                    ? " · " + escapeHTML(p.subcategory)
                                    : ""
                            }

                            ${
                                p.brand
                                    ? " · " + escapeHTML(p.brand)
                                    : ""
                            }

                            ${
                                p.isNewArrival
                                    ? ' · <span class="new-arrival-badge">NEW ARRIVAL</span>'
                                    : ""
                            }
                        </small>
                    </div>

                </div>

                <div class="product-meta">
                    ${formatMoney(p.price)}
                </div>

                <div class="product-meta">
                    <span class="status-pill ${p.isActive ? "" : "inactive"}">
                        ${p.isActive ? "Active" : "Inactive"}
                    </span>
                </div>

                <div class="product-meta availability-cell">
                    <span class="status-pill ${stock.className}">
                        ${escapeHTML(stock.label)}
                    </span>
                </div>

                <div class="row-actions">

                    <button
                        type="button"
                        data-edit="${escapeHTML(p.id)}"
                    >Edit</button>

                    <button
                        type="button"
                        data-toggle="${escapeHTML(p.id)}"
                    >
                        ${p.isActive ? "Deactivate" : "Activate"}
                    </button>

                    <button
                        type="button"
                        class="delete-button"
                        data-delete="${escapeHTML(p.id)}"
                    >Delete</button>

                </div>

            </article>
        `;
    }).join("");

    updateSelection(list);
}


function updateSelection(visible) {
    const ids = visible.map(p => p.id);

    const selected = ids.filter(
        id => selectedProductIds.has(id)
    );

    el.selectedCount.textContent =
        `${selectedProductIds.size} selected`;

    el.selectAllProducts.checked =
        ids.length > 0 &&
        selected.length === ids.length;

    el.selectAllProducts.indeterminate =
        selected.length > 0 &&
        selected.length < ids.length;

    const has = selectedProductIds.size > 0;

    el.bulkActivateButton.disabled = !has;

    el.bulkDeactivateButton.disabled = !has;

    el.bulkDeleteButton.disabled = !has;
}


/* =========================================================
   16. PRODUCT FILTER EVENTS
========================================================= */

[
    el.productSearch,
    el.categoryFilter,
    el.conditionFilter,
    el.availabilityFilter,
    el.productSort
].forEach(node => {
    node.addEventListener(
        node === el.productSearch
            ? "input"
            : "change",
        renderProducts
    );
});


el.selectAllProducts.addEventListener(
    "change",
    () => {
        filteredProducts().forEach(p => {
            el.selectAllProducts.checked
                ? selectedProductIds.add(p.id)
                : selectedProductIds.delete(p.id);
        });

        renderProducts();
    }
);


el.productList.addEventListener(
    "change",
    event => {
        const cb = event.target.closest(
            "[data-select-product]"
        );

        if (!cb) return;

        cb.checked
            ? selectedProductIds.add(
                cb.dataset.selectProduct
            )
            : selectedProductIds.delete(
                cb.dataset.selectProduct
            );

        updateSelection(filteredProducts());
    }
);


/* =========================================================
   17. INVENTORY DISPLAY
========================================================= */

function renderInventory() {
    if (!products.length) {
        el.inventoryList.innerHTML =
            '<p class="empty-state">No products are available.</p>';

        return;
    }

    const rank = {
        out: 0,
        low: 1,
        untracked: 2,
        good: 3
    };

    const list = [...products].sort(
        (a, b) =>
            rank[stockStatus(a).type] -
            rank[stockStatus(b).type]
    );

    el.inventoryList.innerHTML = `
        <div class="inventory-row inventory-heading">
            <span>Product</span>
            <span>Quantity</span>
            <span class="inventory-extra">Alert level</span>
            <span>Status</span>
            <span>Action</span>
        </div>

    ` + list.map(p => {
        const q = quantity(p);

        const s = stockStatus(p);

        const cls =
            s.type === "low"
                ? "stock-warning"
                : s.type === "out"
                    ? "stock-danger"
                    : "stock-good";

        return `
            <div class="inventory-row">

                <strong>
                    ${escapeHTML(p.name)}

                    ${
                        p.isNewArrival
                            ? '<span class="new-arrival-badge">NEW ARRIVAL</span>'
                            : ""
                    }
                </strong>

                <span class="${cls}">
                    ${q === null ? "Not recorded" : q}
                </span>

                <span class="inventory-extra">
                    ${q === null ? "—" : threshold(p)}
                </span>

                <span class="${cls}">
                    ${escapeHTML(s.label)}
                </span>

                <button
                    type="button"
                    data-inventory-edit="${escapeHTML(p.id)}"
                >Edit</button>

            </div>
        `;
    }).join("");
}


el.inventoryList.addEventListener(
    "click",
    event => {
        const b = event.target.closest(
            "[data-inventory-edit]"
        );

        if (!b) return;

        const p = products.find(
            x => x.id === b.dataset.inventoryEdit
        );

        if (p) {
            showSection("products");

            openProductForm(p);
        }
    }
);


/* =========================================================
   18. PRODUCT FORM
========================================================= */

function openProductForm(product = null) {
    if (
        !categories.some(
            c => c.isActive !== false
        )
    ) {
        toast(
            "Create and activate a category before adding products.",
            "error"
        );

        showSection("categories");

        return;
    }

    el.productForm.reset();

    clearPreview();

    setMessage(el.productFormMessage, "");

    setMessage(el.imageUploadStatus, "");

    el.editingProductId.value =
        product?.id || "";

    updateCategorySelects(
        product?.categoryId ||
        categoryFor(product || {})?.id ||
        ""
    );

    if (product) {
        el.productFormTitle.textContent =
            "Edit product";

        el.saveProductButton.textContent =
            "Update product";

        el.productCategory.value =
            product.categoryId ||
            categoryFor(product)?.id ||
            "";

        refreshSubcategoryOptions(
            product.subcategory
        );

        el.productName.value = product.name;

        el.productModel.value = product.model;

        el.productBrand.value = product.brand;

        el.productCondition.value =
            product.condition;

        el.productStorage.value =
            product.storage;

        el.productPrice.value =
            product.price;

        el.productAvailability.value =
            product.availability;

        el.productBattery.value =
            product.battery;

        el.productWarranty.value =
            product.warranty;

        el.productSize.value =
            product.size;

        el.productColour.value =
            product.colour;

        el.productMaterial.value =
            product.material;

        el.productPlatform.value =
            product.platform;

        el.productSpecifications.value =
            product.specifications;

        el.productDescription.value =
            product.description;

        el.productIsActive.checked =
            product.isActive;

        // RESTORE NEW ARRIVAL STATUS WHEN EDITING
        if (el.productIsNewArrival) {
            el.productIsNewArrival.checked =
                product.isNewArrival === true;
        }

        el.productStockQuantity.value =
            quantity(product) ?? "";

        el.productLowStockThreshold.value =
            threshold(product);

        if (product.image) {
            showImage(product.image);

            setMessage(
                el.imageUploadStatus,
                "Current image will be kept unless you select a new one."
            );
        }

    } else {
        el.productFormTitle.textContent =
            "Add a product";

        el.saveProductButton.textContent =
            "Save product";

        el.productIsActive.checked = true;

        // NEW PRODUCTS ARE NOT NEW ARRIVALS BY DEFAULT
        if (el.productIsNewArrival) {
            el.productIsNewArrival.checked = false;
        }

        el.productLowStockThreshold.value = "2";
    }

    applyCategoryFields();

    el.productFormPanel.hidden = false;

    el.productFormPanel.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}


function closeProductForm() {
    if (savingProduct) return;

    el.productFormPanel.hidden = true;

    el.productForm.reset();

    el.productImage.value = "";

    clearPreview();

    el.editingProductId.value = "";

    el.productFormTitle.textContent =
        "Add a product";

    el.saveProductButton.textContent =
        "Save product";

    setMessage(el.productFormMessage, "");

    setMessage(el.imageUploadStatus, "");
}


el.showProductFormButton.addEventListener(
    "click",
    () => openProductForm()
);


el.cancelProductButton.addEventListener(
    "click",
    closeProductForm
);


el.cancelProductButtonBottom.addEventListener(
    "click",
    closeProductForm
);


el.productCategory.addEventListener(
    "change",
    () => {
        refreshSubcategoryOptions();

        applyCategoryFields();
    }
);


/* =========================================================
   19. PRODUCT IMAGE SELECTION
========================================================= */

el.productImage.addEventListener(
    "change",
    () => {
        clearPreview();

        const file = el.productImage.files?.[0];

        setMessage(el.imageUploadStatus, "");

        if (!file) return;

        const issue = validateImage(file);

        if (issue) {
            el.productImage.value = "";

            setMessage(
                el.imageUploadStatus,
                issue,
                true
            );

            return;
        }

        previewObjectURL =
            URL.createObjectURL(file);

        el.imagePreview.onload = () => {
            el.imagePreview.hidden = false;

            setMessage(
                el.imageUploadStatus,
                "Image selected and ready to upload."
            );
        };

        el.imagePreview.onerror = () => {
            clearPreview();

            el.productImage.value = "";

            setMessage(
                el.imageUploadStatus,
                "Could not preview this image.",
                true
            );
        };

        el.imagePreview.src = previewObjectURL;
    }
);


/* =========================================================
   20. SAVE AND UPDATE PRODUCTS
========================================================= */

el.productForm.addEventListener(
    "submit",
    async event => {
        event.preventDefault();

        if (!currentAdmin || savingProduct) return;

        const category = categories.find(
            c =>
                c.id === el.productCategory.value &&
                c.isActive !== false
        );

        const name = el.productName.value.trim();

        const price = Number(
            el.productPrice.value
        );

        const productId =
            el.editingProductId.value;

        const existing = productId
            ? products.find(p => p.id === productId)
            : null;

        const file =
            el.productImage.files?.[0] || null;

        const stockRaw =
            el.productStockQuantity.value.trim();

        const thresholdRaw =
            el.productLowStockThreshold.value.trim();

        if (!category) {
            setMessage(
                el.productFormMessage,
                "Select an active category.",
                true
            );

            return;
        }

        if (
            !name ||
            !el.productDescription.value.trim()
        ) {
            setMessage(
                el.productFormMessage,
                "Product name and description are required.",
                true
            );

            return;
        }

        if (
            !Number.isFinite(price) ||
            price < 0
        ) {
            setMessage(
                el.productFormMessage,
                "Enter a valid non-negative price.",
                true
            );

            return;
        }

        if (
            isIPhoneCategory(category) &&
            (
                !el.productCondition.value ||
                !el.productStorage.value.trim()
            )
        ) {
            setMessage(
                el.productFormMessage,
                "For iPhone products, select condition and enter storage.",
                true
            );

            return;
        }

        if (productId && !existing) {
            setMessage(
                el.productFormMessage,
                "Product not found. Reload the inventory and try again.",
                true
            );

            return;
        }

        let stock =
            stockRaw === ""
                ? (
                    existing
                        ? quantity(existing)
                        : null
                )
                : Number(stockRaw);

        const lowThreshold =
            thresholdRaw === ""
                ? 2
                : Number(thresholdRaw);

        if (
            stock !== null &&
            (
                !Number.isInteger(stock) ||
                stock < 0
            )
        ) {
            setMessage(
                el.productFormMessage,
                "Stock quantity must be a whole number of zero or more.",
                true
            );

            return;
        }

        if (
            !Number.isInteger(lowThreshold) ||
            lowThreshold < 0
        ) {
            setMessage(
                el.productFormMessage,
                "Low-stock threshold must be a whole number of zero or more.",
                true
            );

            return;
        }

        if (file) {
            const issue = validateImage(file);

            if (issue) {
                setMessage(
                    el.imageUploadStatus,
                    issue,
                    true
                );

                return;
            }
        }

        savingProduct = true;

        [
            el.saveProductButton,
            el.cancelProductButton,
            el.cancelProductButtonBottom
        ].forEach(b => {
            b.disabled = true;
        });

        el.saveProductButton.textContent =
            file
                ? "Uploading image..."
                : "Saving...";

        try {
            let image = existing?.image || "";

            if (file) {
                setMessage(
                    el.imageUploadStatus,
                    "Uploading image to Cloudinary..."
                );

                image = await uploadImage(file);
            }

            const data = {
                name,

                model:
                    el.productModel.value.trim(),

                brand:
                    el.productBrand.value.trim(),

                categoryId: category.id,

                categoryName: category.name,

                category: category.name,

                subcategory:
                    el.productSubcategory.value,

                condition:
                    el.productCondition.value,

                storage:
                    el.productStorage.value.trim(),

                price,

                availability:
                    el.productAvailability.value,

                battery:
                    el.productBattery.value.trim(),

                warranty:
                    el.productWarranty.value.trim(),

                size:
                    el.productSize.value.trim(),

                colour:
                    el.productColour.value.trim(),

                material:
                    el.productMaterial.value.trim(),

                platform:
                    el.productPlatform.value.trim(),

                specifications:
                    el.productSpecifications.value.trim(),

                description:
                    el.productDescription.value.trim(),

                image,

                isActive:
                    el.productIsActive.checked,

                // SAVE NEW ARRIVAL STATUS
                isNewArrival:
                    el.productIsNewArrival
                        ? el.productIsNewArrival.checked
                        : (existing?.isNewArrival === true),

                lowStockThreshold: lowThreshold,

                updatedAt: serverTimestamp()
            };

            if (stock !== null) {
                data.stockQuantity = stock;

            } else if (
                stockRaw !== "" ||
                existing
            ) {
                data.stockQuantity = null;
            }

            if (productId) {
                await updateDoc(
                    doc(db, "products", productId),
                    data
                );

                toast(
                    "Product updated successfully."
                );

            } else {
                data.createdAt = serverTimestamp();

                await addDoc(
                    collection(db, "products"),
                    data
                );

                toast(
                    "Product added successfully."
                );
            }

            closeProductForm();

            await loadProducts();

        } catch (error) {
            console.error(
                "Product save failed:",
                error
            );

            setMessage(
                el.productFormMessage,
                errorMessage(error),
                true
            );

            toast(
                errorMessage(error),
                "error"
            );

        } finally {
            savingProduct = false;

            [
                el.saveProductButton,
                el.cancelProductButton,
                el.cancelProductButtonBottom
            ].forEach(b => {
                b.disabled = false;
            });

            el.saveProductButton.textContent =
                el.editingProductId.value
                    ? "Update product"
                    : "Save product";
        }
    }
);


/* =========================================================
   21. SINGLE PRODUCT ACTIONS
========================================================= */

el.productList.addEventListener(
    "click",
    async event => {
        const button = event.target.closest("button");

        if (!button) return;

        const edit = button.dataset.edit;

        const toggle = button.dataset.toggle;

        const del = button.dataset.delete;

        if (edit) {
            const p = products.find(
                x => x.id === edit
            );

            if (p) openProductForm(p);

            return;
        }

        if (toggle) {
            const p = products.find(
                x => x.id === toggle
            );

            if (!p) return;

            button.disabled = true;

            try {
                await updateDoc(
                    doc(db, "products", toggle),
                    {
                        isActive: !p.isActive,

                        updatedAt: serverTimestamp()
                    }
                );

                toast(
                    p.isActive
                        ? "Product deactivated."
                        : "Product activated."
                );

                await loadProducts();

            } catch (error) {
                toast(
                    errorMessage(error),
                    "error"
                );
            }

            return;
        }

        if (del) {
            const p = products.find(
                x => x.id === del
            );

            if (!p) return;

            if (
                !confirm(
                    `Permanently delete "${p.name}"? This cannot be undone.`
                )
            ) {
                return;
            }

            button.disabled = true;

            try {
                await deleteDoc(
                    doc(db, "products", del)
                );

                selectedProductIds.delete(del);

                toast("Product deleted.");

                await loadProducts();

            } catch (error) {
                toast(
                    errorMessage(error),
                    "error"
                );
            }
        }
    }
);


/* =========================================================
   22. BULK PRODUCT ACTIONS
========================================================= */

async function bulkUpdate(active) {
    if (
        !currentAdmin ||
        !selectedProductIds.size
    ) {
        return;
    }

    const ids = [...selectedProductIds];

    if (
        !confirm(
            `${active ? "Activate" : "Deactivate"} ${ids.length} selected product(s)?`
        )
    ) {
        return;
    }

    setBulkDisabled(true);

    let failed = 0;

    for (const id of ids) {
        try {
            await updateDoc(
                doc(db, "products", id),
                {
                    isActive: active,

                    updatedAt: serverTimestamp()
                }
            );

        } catch (error) {
            failed++;

            console.error(
                "Bulk update item failed:",
                id,
                error
            );
        }
    }

    selectedProductIds.clear();

    await loadProducts();

    setBulkDisabled(false);

    toast(
        failed
            ? `${ids.length - failed} updated; ${failed} failed. Check permissions.`
            : `${ids.length} product(s) updated.`,
        failed ? "error" : "success"
    );
}


function setBulkDisabled(disabled) {
    [
        el.bulkActivateButton,
        el.bulkDeactivateButton,
        el.bulkDeleteButton
    ].forEach(b => {
        b.disabled =
            disabled ||
            !selectedProductIds.size;
    });
}


el.bulkActivateButton.addEventListener(
    "click",
    () => bulkUpdate(true)
);


el.bulkDeactivateButton.addEventListener(
    "click",
    () => bulkUpdate(false)
);


el.bulkDeleteButton.addEventListener(
    "click",
    async () => {
        if (
            !currentAdmin ||
            !selectedProductIds.size
        ) {
            return;
        }

        const ids = [...selectedProductIds];

        if (
            !confirm(
                `Permanently delete ${ids.length} selected product(s)? This cannot be undone.`
            )
        ) {
            return;
        }

        setBulkDisabled(true);

        let failed = 0;

        for (const id of ids) {
            try {
                await deleteDoc(
                    doc(db, "products", id)
                );

            } catch (error) {
                failed++;

                console.error(
                    "Bulk delete item failed:",
                    id,
                    error
                );
            }
        }

        selectedProductIds.clear();

        await loadProducts();

        setBulkDisabled(false);

        toast(
            failed
                ? `${ids.length - failed} deleted; ${failed} failed.`
                : `${ids.length} product(s) deleted.`,
            failed ? "error" : "success"
        );
    }
);


/* =========================================================
   23. CATEGORY FORM
========================================================= */

function openCategoryForm(category = null) {
    el.categoryForm.reset();

    setMessage(
        el.categoryFormMessage,
        ""
    );

    el.editingCategoryId.value =
        category?.id || "";

    if (category) {
        el.categoryFormTitle.textContent =
            "Edit category";

        el.categoryName.value =
            category.name;

        el.categoryDescription.value =
            category.description;

        el.categorySubcategories.value =
            category.subcategories.join("\n");

        el.categoryIsActive.checked =
            category.isActive;

        el.saveCategoryButton.textContent =
            "Update category";

    } else {
        el.categoryFormTitle.textContent =
            "Add category";

        el.categoryIsActive.checked = true;

        el.saveCategoryButton.textContent =
            "Save category";
    }

    el.categoryFormPanel.hidden = false;

    el.categoryFormPanel.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}


function closeCategoryForm() {
    if (savingCategory) return;

    el.categoryFormPanel.hidden = true;

    el.categoryForm.reset();

    el.editingCategoryId.value = "";

    setMessage(
        el.categoryFormMessage,
        ""
    );

    el.categoryFormTitle.textContent =
        "Add category";

    el.saveCategoryButton.textContent =
        "Save category";
}


/* =========================================================
   24. CATEGORY DISPLAY
========================================================= */

function renderCategories() {
    if (!categories.length) {
        el.categoryList.innerHTML = `
            <div class="empty-state category-empty">

                <h3>No categories created yet</h3>

                <p>
                    Create your first category to start adding products.

                    Suggested examples:

                    Phones & Tablets,
                    Computers & Laptops,
                    Electronics & Accessories,
                    Fashion,
                    Home & Kitchen,
                    Beauty & Personal Care,
                    Gaming.
                </p>

            </div>
        `;

        return;
    }

    el.categoryList.innerHTML =
        categories.map(c => {
            const count = products.filter(p =>
                p.categoryId === c.id ||
                (
                    !p.categoryId &&
                    String(p.categoryName).toLowerCase() ===
                    c.name.toLowerCase()
                )
            ).length;

            return `
                <article class="category-card">

                    <div class="category-card-main">

                        <div>
                            <h3>${escapeHTML(c.name)}</h3>

                            <p>
                                ${escapeHTML(
                                    c.description ||
                                    "No description added."
                                )}
                            </p>

                            <small>
                                ${count} assigned product(s)
                                ·
                                ${c.subcategories.length} subcategory(s)
                            </small>
                        </div>

                        <span class="status-pill ${c.isActive ? "" : "inactive"}">
                            ${c.isActive ? "Active" : "Inactive"}
                        </span>

                    </div>

                    <div class="subcategory-chips">

                        ${
                            c.subcategories.length
                                ? c.subcategories.map(s =>
                                    `<span>${escapeHTML(s)}</span>`
                                ).join("")
                                : "<small>No subcategories</small>"
                        }

                    </div>

                    <div class="row-actions">

                        <button
                            type="button"
                            data-category-edit="${escapeHTML(c.id)}"
                        >Edit</button>

                        <button
                            type="button"
                            data-category-toggle="${escapeHTML(c.id)}"
                        >
                            ${c.isActive ? "Deactivate" : "Activate"}
                        </button>

                        <button
                            type="button"
                            class="delete-button"
                            data-category-delete="${escapeHTML(c.id)}"
                        >Delete</button>

                    </div>

                </article>
            `;
        }).join("");
}


/* =========================================================
   25. CATEGORY BUTTON EVENTS
========================================================= */

el.showCategoryFormButton.addEventListener(
    "click",
    () => openCategoryForm()
);


el.cancelCategoryButton.addEventListener(
    "click",
    closeCategoryForm
);


el.cancelCategoryButtonBottom.addEventListener(
    "click",
    closeCategoryForm
);


/* =========================================================
   26. SAVE AND UPDATE CATEGORIES
========================================================= */

el.categoryForm.addEventListener(
    "submit",
    async event => {
        event.preventDefault();

        if (
            !currentAdmin ||
            savingCategory
        ) {
            return;
        }

        const name =
            el.categoryName.value.trim();

        const description =
            el.categoryDescription.value.trim();

        const subcategories = [
            ...new Set(
                el.categorySubcategories.value
                    .split(/\r?\n/)
                    .map(s => s.trim())
                    .filter(Boolean)
            )
        ];

        const id =
            el.editingCategoryId.value;

        if (!name) {
            setMessage(
                el.categoryFormMessage,
                "Enter a category name.",
                true
            );

            return;
        }

        const duplicate = categories.find(
            c =>
                c.name.toLowerCase() ===
                name.toLowerCase() &&
                c.id !== id
        );

        if (duplicate) {
            setMessage(
                el.categoryFormMessage,
                "A category with this name already exists.",
                true
            );

            return;
        }

        savingCategory = true;

        el.saveCategoryButton.disabled = true;

        try {
            const data = {
                name,

                description,

                subcategories,

                isActive:
                    el.categoryIsActive.checked,

                updatedAt: serverTimestamp()
            };

            if (id) {
                await updateDoc(
                    doc(db, "categories", id),
                    data
                );

            } else {
                data.createdAt = serverTimestamp();

                await addDoc(
                    collection(db, "categories"),
                    data
                );
            }

            closeCategoryForm();

            await loadCategories();

            await loadProducts();

            toast(
                id
                    ? "Category updated."
                    : "Category created."
            );

        } catch (error) {
            console.error(
                "Category save error:",
                error
            );

            setMessage(
                el.categoryFormMessage,
                errorMessage(error),
                true
            );

            toast(
                errorMessage(error),
                "error"
            );

        } finally {
            savingCategory = false;

            el.saveCategoryButton.disabled = false;
        }
    }
);


/* =========================================================
   27. CATEGORY EDIT, ACTIVATE, DEACTIVATE, DELETE
========================================================= */

el.categoryList.addEventListener(
    "click",
    async event => {
        const b = event.target.closest("button");

        if (!b) return;

        const edit = b.dataset.categoryEdit;

        const toggle = b.dataset.categoryToggle;

        const del = b.dataset.categoryDelete;

        if (edit) {
            const c = categories.find(
                x => x.id === edit
            );

            if (c) openCategoryForm(c);

            return;
        }

        if (toggle) {
            const c = categories.find(
                x => x.id === toggle
            );

            if (!c) return;

            b.disabled = true;

            try {
                await updateDoc(
                    doc(db, "categories", toggle),
                    {
                        isActive: !c.isActive,

                        updatedAt: serverTimestamp()
                    }
                );

                await loadCategories();

                toast(
                    c.isActive
                        ? "Category deactivated."
                        : "Category activated."
                );

            } catch (error) {
                toast(
                    errorMessage(error),
                    "error"
                );
            }

            return;
        }

        if (del) {
            const c = categories.find(
                x => x.id === del
            );

            if (!c) return;

            const assigned = products.filter(p =>
                p.categoryId === c.id ||
                (
                    !p.categoryId &&
                    String(p.categoryName).toLowerCase() ===
                    c.name.toLowerCase()
                )
            ).length;

            if (assigned) {
                toast(
                    `Cannot delete: ${assigned} product(s) are assigned. Deactivate the category instead or reassign those products.`,
                    "error"
                );

                return;
            }

            if (
                !confirm(
                    `Delete category "${c.name}"? This cannot be undone.`
                )
            ) {
                return;
            }

            b.disabled = true;

            try {
                await deleteDoc(
                    doc(db, "categories", del)
                );

                await loadCategories();

                toast("Category deleted.");

            } catch (error) {
                toast(
                    errorMessage(error),
                    "error"
                );
            }
        }
    }
);


/* =========================================================
   28. CSV EXPORT
========================================================= */

function csvCell(value) {
    return `"${String(value ?? "").replace(/"/g, '""')}"`;
}


function exportCSV() {
    if (!products.length) {
        toast(
            "There are no products to export.",
            "error"
        );

        return;
    }

    const headers = [
        "Product ID",
        "Product Name",
        "Category",
        "Subcategory",
        "Brand",
        "Model",
        "Condition",
        "Storage",
        "Price GHS",
        "Availability",
        "Battery Health",
        "Warranty",
        "Size",
        "Colour",
        "Material",
        "Platform",
        "Specifications",
        "Stock Quantity",
        "Low Stock Threshold",
        "Active",
        "New Arrival",
        "Image URL",
        "Description"
    ];

    const rows = products.map(p => [
        p.id,
        p.name,
        p.categoryName,
        p.subcategory,
        p.brand,
        p.model,
        p.condition,
        p.storage,
        p.price,
        p.availability,
        p.battery,
        p.warranty,
        p.size,
        p.colour,
        p.material,
        p.platform,
        p.specifications,
        quantity(p) ?? "",
        threshold(p),
        p.isActive ? "Yes" : "No",
        p.isNewArrival ? "Yes" : "No",
        p.image,
        p.description
    ]);

    const csv = [
        headers,
        ...rows
    ].map(
        row => row.map(csvCell).join(",")
    ).join("\r\n");

    const blob = new Blob(
        ["\uFEFF" + csv],
        {
            type: "text/csv;charset=utf-8;"
        }
    );

    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");

    a.href = url;

    a.download =
        `mr-sly-products-${new Date().toISOString().slice(0, 10)}.csv`;

    document.body.appendChild(a);

    a.click();

    a.remove();

    setTimeout(
        () => URL.revokeObjectURL(url),
        1000
    );

    toast("Product CSV exported.");
}


el.exportProductsButton.addEventListener(
    "click",
    exportCSV
);


/* =========================================================
   28A. FLASH SALES MANAGEMENT
========================================================= */

function flashSaleProductById(productId) {
    return products.find(p => p.id === productId) || null;
}


function eligibleFlashSaleProducts() {
    return products.filter(p => {
        const stock = quantity(p);

        return p.isActive === true &&
            Number.isFinite(p.price) &&
            p.price > 0 &&
            p.availability !== "Out of Stock" &&
            stock !== 0;
    });
}


function flashSaleDate(value) {
    if (!value) return null;

    if (typeof value.toDate === "function") {
        return value.toDate();
    }

    if (value instanceof Date) {
        return value;
    }

    const date = new Date(value);

    return Number.isNaN(date.getTime())
        ? null
        : date;
}


function formatFlashSaleDate(value) {
    const date = flashSaleDate(value);

    if (!date) return "Not set";

    return new Intl.DateTimeFormat("en-GH", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit"
    }).format(date);
}


function toDateTimeLocal(value) {
    const date = flashSaleDate(value);

    if (!date) return "";

    const local = new Date(
        date.getTime() - date.getTimezoneOffset() * 60000
    );

    return local.toISOString().slice(0, 16);
}


function flashSaleStatus(sale) {
    if (sale.isActive === false) {
        return {
            label: "Paused",
            className: "paused"
        };
    }

    const now = Date.now();

    const start = flashSaleDate(sale.startAt)?.getTime() || 0;
    const end = flashSaleDate(sale.endAt)?.getTime() || 0;

    if (now < start) {
        return {
            label: "Scheduled",
            className: "scheduled"
        };
    }

    if (now >= end) {
        return {
            label: "Expired",
            className: "expired"
        };
    }

    return {
        label: "Live",
        className: "live"
    };
}


function flashSaleDiscountPercentage(original, discounted) {
    const oldPrice = Number(original);
    const newPrice = Number(discounted);

    if (
        !Number.isFinite(oldPrice) ||
        oldPrice <= 0 ||
        !Number.isFinite(newPrice)
    ) {
        return 0;
    }

    return Math.round(
        ((oldPrice - newPrice) / oldPrice) * 100
    );
}


function updateFlashSaleProductOptions(selectedId = "") {
    const available = eligibleFlashSaleProducts();

    const currentSale = flashSales.find(
        s => s.id === el.editingFlashSaleId.value
    );

    if (
        currentSale &&
        !available.some(p => p.id === currentSale.productId)
    ) {
        const existingProduct = flashSaleProductById(
            currentSale.productId
        );

        if (existingProduct) {
            available.push(existingProduct);
        }
    }

    el.flashSaleProduct.innerHTML =
        `<option value="">Select a product</option>` +
        available.map(p => `
            <option value="${escapeHTML(p.id)}">
                ${escapeHTML(p.name)} — ${formatMoney(p.price)}
            </option>
        `).join("");

    if (
        selectedId &&
        [...el.flashSaleProduct.options].some(
            option => option.value === selectedId
        )
    ) {
        el.flashSaleProduct.value = selectedId;
    }

    updateFlashSaleOriginalPrice();
}


function updateFlashSaleOriginalPrice() {
    const product = flashSaleProductById(
        el.flashSaleProduct.value
    );

    el.flashSaleOriginalPrice.value = product
        ? formatMoney(product.price)
        : "";
}


async function loadFlashSales() {
    if (!currentAdmin || loadingFlashSales) return;

    loadingFlashSales = true;

    el.flashSalesList.innerHTML =
        '<p class="empty-state">Loading flash sales...</p>';

    try {
        const snap = await getDocs(
            collection(db, "flash_sales")
        );

        flashSales = snap.docs.map(d => {
            const data = d.data();

            return {
                id: d.id,
                productId: String(data.productId || ""),
                discountedPrice: Number(data.discountedPrice) || 0,
                startAt: data.startAt || null,
                endAt: data.endAt || null,
                isActive: data.isActive !== false,
                createdAt: data.createdAt || null,
                updatedAt: data.updatedAt || null
            };
        });

        flashSales.sort((a, b) => {
            const aStart = flashSaleDate(a.startAt)?.getTime() || 0;
            const bStart = flashSaleDate(b.startAt)?.getTime() || 0;

            return bStart - aStart;
        });

        updateFlashSaleProductOptions();

        renderFlashSales();

    } catch (error) {
        console.error("Flash Sales loading error:", error);

        el.flashSalesList.innerHTML = `
            <p class="empty-state">
                Could not load flash sales.
                ${escapeHTML(errorMessage(error))}
            </p>
        `;

        toast(errorMessage(error), "error");

    } finally {
        loadingFlashSales = false;
    }
}


function renderFlashSales() {
    const now = Date.now();

    const live = flashSales.filter(s => {
        const start = flashSaleDate(s.startAt)?.getTime() || 0;
        const end = flashSaleDate(s.endAt)?.getTime() || 0;

        return s.isActive &&
            start <= now &&
            end > now;
    });

    const scheduled = flashSales.filter(s => {
        const start = flashSaleDate(s.startAt)?.getTime() || 0;

        return s.isActive && start > now;
    });

    el.totalFlashSales.textContent = flashSales.length;
    el.liveFlashSales.textContent = live.length;
    el.scheduledFlashSales.textContent = scheduled.length;

    if (!flashSales.length) {
        el.flashSalesList.innerHTML = `
            <div class="flash-sale-empty">
                <h3>No flash sales yet</h3>
                <p>
                    Create your first promotion to offer customers
                    special discounted prices.
                </p>
            </div>
        `;

        return;
    }

    el.flashSalesList.innerHTML = flashSales.map(sale => {
        const product = flashSaleProductById(sale.productId);
        const status = flashSaleStatus(sale);

        const originalPrice = product?.price || 0;
        const discountedPrice = sale.discountedPrice;

        const discount = flashSaleDiscountPercentage(
            originalPrice,
            discountedPrice
        );

        const image = safeImageURL(product?.image || "");

        return `
            <article class="flash-sale-card">

                ${
                    image
                        ? `<img
                            class="flash-sale-image"
                            src="${escapeHTML(image)}"
                            alt="${escapeHTML(product?.name || "Product")}"
                        >`
                        : `<div class="flash-sale-image product-image-placeholder">
                            IMG
                        </div>`
                }

                <div class="flash-sale-info">

                    <h3>
                        ${escapeHTML(product?.name || "Product no longer available")}
                    </h3>

                    <small>
                        ${
                            product
                                ? escapeHTML(product.categoryName)
                                : "The original product has been deleted"
                        }
                    </small>

                    <div class="flash-sale-prices">

                        <span class="flash-sale-original">
                            ${formatMoney(originalPrice)}
                        </span>

                        <span class="flash-sale-discounted">
                            ${formatMoney(discountedPrice)}
                        </span>

                        <span class="flash-sale-discount">
                            ${discount}% OFF
                        </span>

                    </div>

                    <div class="flash-sale-dates">

                        <span>
                            Starts: ${escapeHTML(formatFlashSaleDate(sale.startAt))}
                        </span>

                        <span>
                            Ends: ${escapeHTML(formatFlashSaleDate(sale.endAt))}
                        </span>

                    </div>

                </div>

                <div class="flash-sale-actions">

                    <span class="flash-sale-status ${status.className}">
                        ${status.label}
                    </span>

                    <button
                        type="button"
                        data-flash-edit="${escapeHTML(sale.id)}"
                        ${!product ? "disabled" : ""}
                    >
                        Edit
                    </button>

                    <button
                        type="button"
                        data-flash-toggle="${escapeHTML(sale.id)}"
                    >
                        ${sale.isActive ? "Pause" : "Activate"}
                    </button>

                    <button
                        type="button"
                        class="delete-button"
                        data-flash-delete="${escapeHTML(sale.id)}"
                    >
                        Delete
                    </button>

                </div>

            </article>
        `;
    }).join("");
}


function openFlashSaleForm(sale = null) {
    if (savingFlashSale) return;

    el.flashSaleForm.reset();

    setMessage(el.flashSaleFormMessage, "");

    el.editingFlashSaleId.value = sale?.id || "";

    updateFlashSaleProductOptions(
        sale?.productId || ""
    );

    if (sale) {
        el.flashSaleFormTitle.textContent =
            "Edit flash sale";

        el.saveFlashSaleButton.textContent =
            "Update flash sale";

        el.flashSaleProduct.value = sale.productId;

        updateFlashSaleOriginalPrice();

        el.flashSaleDiscountedPrice.value =
            sale.discountedPrice;

        el.flashSaleStart.value =
            toDateTimeLocal(sale.startAt);

        el.flashSaleEnd.value =
            toDateTimeLocal(sale.endAt);

        el.flashSaleActive.checked =
            sale.isActive;

    } else {
        el.flashSaleFormTitle.textContent =
            "Create flash sale";

        el.saveFlashSaleButton.textContent =
            "Create flash sale";

        el.flashSaleActive.checked = true;
    }

    el.flashSaleFormPanel.hidden = false;

    el.flashSaleFormPanel.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}


function closeFlashSaleForm() {
    if (savingFlashSale) return;

    el.flashSaleFormPanel.hidden = true;

    el.flashSaleForm.reset();

    el.editingFlashSaleId.value = "";

    el.flashSaleFormTitle.textContent =
        "Create flash sale";

    el.saveFlashSaleButton.textContent =
        "Create flash sale";

    setMessage(el.flashSaleFormMessage, "");
}


function hasFlashSaleOverlap(productId, startAt, endAt, ignoredId = "") {
    const start = startAt.getTime();
    const end = endAt.getTime();

    return flashSales.some(sale => {
        if (
            sale.id === ignoredId ||
            sale.productId !== productId ||
            sale.isActive === false
        ) {
            return false;
        }

        const existingStart =
            flashSaleDate(sale.startAt)?.getTime() || 0;

        const existingEnd =
            flashSaleDate(sale.endAt)?.getTime() || 0;

        return start < existingEnd &&
            end > existingStart;
    });
}


el.addFlashSaleButton.addEventListener(
    "click",
    () => openFlashSaleForm()
);


el.closeFlashSaleForm.addEventListener(
    "click",
    closeFlashSaleForm
);


el.cancelFlashSaleButton.addEventListener(
    "click",
    closeFlashSaleForm
);


el.flashSaleProduct.addEventListener(
    "change",
    updateFlashSaleOriginalPrice
);


el.flashSaleForm.addEventListener(
    "submit",
    async event => {
        event.preventDefault();

        if (!currentAdmin || savingFlashSale) return;

        const productId = el.flashSaleProduct.value;

        const product = flashSaleProductById(productId);

        const discountedPrice = Number(
            el.flashSaleDiscountedPrice.value
        );

        const startAt = new Date(
            el.flashSaleStart.value
        );

        const endAt = new Date(
            el.flashSaleEnd.value
        );

        const editingId = el.editingFlashSaleId.value;

        if (!product || !product.isActive) {
            setMessage(
                el.flashSaleFormMessage,
                "Select an active product.",
                true
            );

            return;
        }

        if (
            !Number.isFinite(discountedPrice) ||
            discountedPrice <= 0
        ) {
            setMessage(
                el.flashSaleFormMessage,
                "Enter a valid discounted price greater than zero.",
                true
            );

            return;
        }

        if (discountedPrice >= product.price) {
            setMessage(
                el.flashSaleFormMessage,
                "The discounted price must be lower than the original product price.",
                true
            );

            return;
        }

        if (
            !el.flashSaleStart.value ||
            !el.flashSaleEnd.value ||
            Number.isNaN(startAt.getTime()) ||
            Number.isNaN(endAt.getTime())
        ) {
            setMessage(
                el.flashSaleFormMessage,
                "Enter valid start and end dates.",
                true
            );

            return;
        }

        if (endAt.getTime() <= startAt.getTime()) {
            setMessage(
                el.flashSaleFormMessage,
                "The end date and time must be later than the start date and time.",
                true
            );

            return;
        }

        if (
            hasFlashSaleOverlap(
                productId,
                startAt,
                endAt,
                editingId
            )
        ) {
            setMessage(
                el.flashSaleFormMessage,
                "This product already has an active promotion during the selected period. Choose different dates.",
                true
            );

            return;
        }

        savingFlashSale = true;

        el.saveFlashSaleButton.disabled = true;

        el.saveFlashSaleButton.textContent =
            "Saving promotion...";

        try {
            const data = {
                productId,

                discountedPrice,

                startAt: Timestamp.fromDate(startAt),

                endAt: Timestamp.fromDate(endAt),

                isActive: el.flashSaleActive.checked,

                updatedAt: serverTimestamp()
            };

            if (editingId) {
                await updateDoc(
                    doc(db, "flash_sales", editingId),
                    data
                );

                toast("Flash sale updated successfully.");

            } else {
                data.createdAt = serverTimestamp();

                await addDoc(
                    collection(db, "flash_sales"),
                    data
                );

                toast("Flash sale created successfully.");
            }

            closeFlashSaleForm();

            await loadFlashSales();

        } catch (error) {
            console.error("Flash sale save error:", error);

            setMessage(
                el.flashSaleFormMessage,
                errorMessage(error),
                true
            );

            toast(errorMessage(error), "error");

        } finally {
            savingFlashSale = false;

            el.saveFlashSaleButton.disabled = false;

            el.saveFlashSaleButton.textContent =
                el.editingFlashSaleId.value
                    ? "Update flash sale"
                    : "Create flash sale";
        }
    }
);


el.flashSalesList.addEventListener(
    "click",
    async event => {
        const button = event.target.closest("button");

        if (!button) return;

        const editId = button.dataset.flashEdit;
        const toggleId = button.dataset.flashToggle;
        const deleteId = button.dataset.flashDelete;

        if (editId) {
            const sale = flashSales.find(
                s => s.id === editId
            );

            if (sale) {
                openFlashSaleForm(sale);
            }

            return;
        }

        if (toggleId) {
            const sale = flashSales.find(
                s => s.id === toggleId
            );

            if (!sale) return;

            button.disabled = true;

            try {
                await updateDoc(
                    doc(db, "flash_sales", toggleId),
                    {
                        isActive: !sale.isActive,
                        updatedAt: serverTimestamp()
                    }
                );

                toast(
                    sale.isActive
                        ? "Flash sale paused."
                        : "Flash sale activated."
                );

                await loadFlashSales();

            } catch (error) {
                console.error("Flash sale status update failed:", error);

                toast(errorMessage(error), "error");

            } finally {
                button.disabled = false;
            }

            return;
        }

        if (deleteId) {
            const sale = flashSales.find(
                s => s.id === deleteId
            );

            if (!sale) return;

            const product = flashSaleProductById(
                sale.productId
            );

            const name = product?.name || "this promotion";

            if (
                !confirm(
                    `Permanently delete the flash sale for "${name}"?`
                )
            ) {
                return;
            }

            button.disabled = true;

            try {
                await deleteDoc(
                    doc(db, "flash_sales", deleteId)
                );

                toast("Flash sale deleted.");

                await loadFlashSales();

            } catch (error) {
                console.error("Flash sale deletion failed:", error);

                toast(errorMessage(error), "error");

            } finally {
                button.disabled = false;
            }
        }
    }
);


/* =========================================================
   29. INITIALIZE ADMIN DASHBOARD
========================================================= */

showLogin();

console.log(
    "Mr.Sly multi-category admin initialized. Firebase Auth, Firestore, Cloudinary, New Arrivals and Flash Sales configured; Firebase Storage is not used."
);
