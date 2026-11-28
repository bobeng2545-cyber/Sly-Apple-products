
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


/* =========================================================
   1. FIREBASE IMPORTS
========================================================= */

import {
    initializeApp,
    getApps,
    getApp
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";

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
   2. FIREBASE CONFIGURATION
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
   3. CLOUDINARY CONFIGURATION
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
   4. GENERAL HELPERS AND ELEMENTS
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


/* =========================================================
   5. DASHBOARD SECTIONS
========================================================= */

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
    sectionIds.map(section => [
        section,
        section === "staff"
            ? "Staff & Permissions"
            : section === "flashSales"
                ? "Flash Sales"
                : section[0].toUpperCase() + section.slice(1)
    ])
);

const sections = Object.fromEntries(
    sectionIds.map(section => [
        section,
        $(`${section}Section`)
    ])
);


/* =========================================================
   6. APPLICATION STATE
========================================================= */

let products = [];
let categories = [];
let flashSales = [];

let currentAdmin = null;

let savingProduct = false;
let savingCategory = false;
let savingFlashSale = false;

let loadingProducts = false;
let loadingCategories = false;
let loadingFlashSales = false;

let toastTimer = null;
let previewObjectURL = null;

let selectedProductIds = new Set();


/* =========================================================
   7. GENERAL UTILITIES
========================================================= */

function escapeHTML(value) {

    return String(value ?? "").replace(
        /[&<>"']/g,
        character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        }[character])
    );

}


function formatMoney(value) {

    return new Intl.NumberFormat("en-GH", {
        style: "currency",
        currency: "GHS",
        maximumFractionDigits: 2
    }).format(Number(value) || 0);

}


function toast(message, type = "success") {

    if (!el.toast) return;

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

    if (!node) return;

    node.textContent = message;

    node.className =
        `message ${message && isError ? "error-message" : ""}`;

}


function safeImageURL(value) {

    if (
        typeof value !== "string" ||
        !value.trim()
    ) {
        return "";
    }

    try {

        const url = new URL(value.trim());

        return ["https:", "http:"].includes(url.protocol)
            ? url.href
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

    const number = Number(product.stockQuantity);

    return Number.isFinite(number) && number >= 0
        ? number
        : null;

}


function threshold(product) {

    const number = Number(product.lowStockThreshold);

    return Number.isInteger(number) && number >= 0
        ? number
        : 2;

}


function stockStatus(product) {

    const stock = quantity(product);

    if (stock === null) {

        return {
            label: "Not tracked",
            className: "",
            type: "untracked"
        };

    }

    if (stock === 0) {

        return {
            label: "Out of stock",
            className: "inactive",
            type: "out"
        };

    }

    if (stock <= threshold(product)) {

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

    if (!product) return null;

    return categories.find(
        category => category.id === product.categoryId
    ) || categories.find(category =>
        category.name.toLowerCase() ===
        String(
            product.categoryName ||
            product.category ||
            ""
        ).toLowerCase()
    ) || null;

}


function isIPhone(product) {

    const category = categoryFor(product);

    const text = `
        ${category?.name || product.categoryName || product.category || ""}
        ${product.name || ""}
        ${product.model || ""}
    `.toLowerCase();

    return text.includes("iphone") ||
        text.includes("phone") ||
        text.includes("mobile");

}


function isIPhoneCategory(category) {

    return /iphone|phone|mobile|tablet/i.test(
        category?.name || ""
    );

}


/* =========================================================
   8. CATEGORY DROPDOWNS
========================================================= */

function updateCategorySelects(selectedId = "") {

    const active = categories
        .filter(category => category.isActive !== false)
        .sort((a, b) => a.name.localeCompare(b.name));

    el.productCategory.innerHTML =
        `<option value="">Select a category</option>` +
        active.map(category => `
            <option value="${escapeHTML(category.id)}">
                ${escapeHTML(category.name)}
            </option>
        `).join("");

    if (
        selectedId &&
        active.some(category => category.id === selectedId)
    ) {
        el.productCategory.value = selectedId;
    }

    const currentFilter =
        el.categoryFilter.value || "all";

    el.categoryFilter.innerHTML =
        `<option value="all">All categories</option>` +
        categories.map(category => `
            <option value="${escapeHTML(category.id)}">
                ${escapeHTML(category.name)}
                ${category.isActive === false ? " (Inactive)" : ""}
            </option>
        `).join("");

    if (
        [...el.categoryFilter.options].some(
            option => option.value === currentFilter
        )
    ) {
        el.categoryFilter.value = currentFilter;
    }

    refreshSubcategoryOptions();

}


function refreshSubcategoryOptions(selected = "") {

    const category = categories.find(
        item => item.id === el.productCategory.value
    );

    const subcategories =
        Array.isArray(category?.subcategories)
            ? category.subcategories
            : [];

    el.productSubcategory.innerHTML =
        `<option value="">Select subcategory (optional)</option>` +
        subcategories.map(subcategory => `
            <option value="${escapeHTML(subcategory)}">
                ${escapeHTML(subcategory)}
            </option>
        `).join("");

    if (selected && subcategories.includes(selected)) {
        el.productSubcategory.value = selected;
    }

}


/* =========================================================
   9. DYNAMIC PRODUCT FIELDS
========================================================= */

function applyCategoryFields() {

    const category = categories.find(
        item => item.id === el.productCategory.value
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
   10. IMAGE PREVIEW AND CLOUDINARY UPLOAD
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

    const validURL = safeImageURL(url);

    if (!validURL) return;

    el.imagePreview.onload = () => {

        el.imagePreview.hidden = false;

    };

    el.imagePreview.onerror = () => {

        el.imagePreview.hidden = true;

        el.imagePreview.removeAttribute("src");

    };

    el.imagePreview.src = validURL;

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
   11. ADMIN AUTHORIZATION
========================================================= */

async function verifyAdministrator(user) {

    if (!user) return false;

    const snapshot = await getDoc(
        doc(db, "admins", user.uid)
    );

    if (!snapshot.exists()) return false;

    const data = snapshot.data();

    return data.role === "admin" &&
        data.active !== false;

}


function showLogin() {

    currentAdmin = null;

    products = [];
    categories = [];
    flashSales = [];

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
   12. LOGIN AND LOGOUT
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
        } catch (signOutError) {
            console.error(signOutError);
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
   13. DASHBOARD NAVIGATION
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
   14. LOAD DATABASE DATA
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

        const snapshot = await getDocs(
            collection(db, "categories")
        );

        categories = snapshot.docs.map(document => {

            const data = document.data();

            return {

                id: document.id,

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

        }).filter(category => category.name.trim());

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

        el.categoryList.innerHTML = `
            <p class="empty-state">
                Could not load categories.
                ${escapeHTML(errorMessage(error))}
            </p>
        `;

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

        const snapshot = await getDocs(
            collection(db, "products")
        );

        products = snapshot.docs.map(document => {

            const data = document.data();

            const legacyCategory =
                data.categoryName ||
                data.category ||
                (
                    data.condition || data.storage
                        ? "Phones & Tablets"
                        : "Uncategorised"
                );

            return {

                id: document.id,

                name:
                    data.name ||
                    data.model ||
                    "Unnamed product",

                model:
                    data.model ||
                    data.name ||
                    "",

                categoryId:
                    data.categoryId || "",

                categoryName:
                    legacyCategory,

                subcategory:
                    data.subcategory || "",

                brand:
                    data.brand || "",

                condition:
                    data.condition || "",

                storage:
                    data.storage || "",

                price:
                    Number(data.price) || 0,

                availability:
                    data.availability || "In Stock",

                battery:
                    data.battery || "",

                warranty:
                    data.warranty || "",

                size:
                    data.size || "",

                colour:
                    data.colour || "",

                material:
                    data.material || "",

                platform:
                    data.platform || "",

                specifications:
                    data.specifications || "",

                description:
                    data.description || "",

                image:
                    data.image ||
                    data.imageUrl ||
                    data.image_url ||
                    "",

                isActive:
                    data.isActive !== false,

                // NEW ARRIVALS
                isNewArrival:
                    data.isNewArrival === true ||
                    data.is_new_arrival === true,

                stockQuantity:
                    data.stockQuantity !== undefined
                        ? data.stockQuantity
                        : null,

                lowStockThreshold:
                    data.lowStockThreshold !== undefined
                        ? data.lowStockThreshold
                        : 2,

                createdAt:
                    data.createdAt || null,

                updatedAt:
                    data.updatedAt || null

            };

               });

        // DEBUG: CHECK THE ACTUAL FIRESTORE STATUS
        console.table(
            snapshot.docs.map(document => {

                const data = document.data();

                return {
                    product: data.name || data.model,
                    firestoreIsActive: data.isActive,
                    firestoreIsNewArrival: data.isNewArrival,
                    firestoreLegacyActive: data.is_active,
                    mappedIsActive: products.find(
                        product => product.id === document.id
                    )?.isActive,
                    mappedIsNewArrival: products.find(
                        product => product.id === document.id
                    )?.isNewArrival
                };

            })
        );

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
       
        // REFRESH FLASH SALE PRODUCT DROPDOWN
        updateFlashSaleProductOptions();

    } catch (error) {

        console.error(
            "Product loading error:",
            error
        );

        el.productList.innerHTML = `
            <p class="empty-state">
                Could not load products.
                ${escapeHTML(errorMessage(error))}
            </p>
        `;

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
   15. OVERVIEW STATISTICS
========================================================= */

function renderStatistics() {

    el.totalProducts.textContent =
        products.length;

    el.newProducts.textContent =
        products.filter(
            product =>
                isIPhone(product) &&
                product.condition === "Brand-new"
        ).length;

    el.usedProducts.textContent =
        products.filter(
            product =>
                isIPhone(product) &&
                product.condition === "UK-used"
        ).length;

    el.activeProducts.textContent =
        products.filter(
            product => product.isActive
        ).length;

    const tracked = products.filter(
        product => quantity(product) !== null
    );

    el.lowStockCount.textContent =
        products.filter(
            product => stockStatus(product).type === "low"
        ).length;

    el.outOfStockCount.textContent =
        products.filter(
            product => stockStatus(product).type === "out"
        ).length;

    el.trackedStockCount.textContent =
        tracked.length;

    el.inventoryTracked.textContent =
        tracked.length;

    el.inventoryLow.textContent =
        products.filter(
            product => stockStatus(product).type === "low"
        ).length;

    el.inventoryOut.textContent =
        products.filter(
            product => stockStatus(product).type === "out"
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
        products.slice(0, 5).map(product => {

            const image = safeImageURL(product.image);

            return `
                <div class="recent-item">

                    ${
                        image
                            ? `<img
                                src="${escapeHTML(image)}"
                                alt="${escapeHTML(product.name)}"
                            >`
                            : '<span class="product-image-placeholder">IMG</span>'
                    }

                    <div>

                        <strong>
                            ${escapeHTML(product.name)}
                        </strong>

                        <small>
                            ${escapeHTML(product.categoryName)}
                            ·
                            ${formatMoney(product.price)}
                        </small>

                    </div>

                </div>
            `;

        }).join("");

}


/* =========================================================
   16. PRODUCT FILTERING
========================================================= */

function filteredProducts() {

    const term =
        el.productSearch.value.trim().toLowerCase();

    const categoryId =
        el.categoryFilter.value;

    const condition =
        el.conditionFilter.value;

    const availability =
        el.availabilityFilter.value;

    let list = products.filter(product => {

        const searchableText = [

            product.name,
            product.model,
            product.brand,
            product.categoryName,
            product.subcategory,
            product.condition,
            product.storage,
            product.availability,

            product.isNewArrival
                ? "new arrival featured"
                : ""

        ].join(" ").toLowerCase();

        return searchableText.includes(term) &&

            (
                categoryId === "all" ||
                product.categoryId === categoryId ||
                (
                    !product.categoryId &&
                    categoryFor(product)?.id === categoryId
                )
            ) &&

            (
                condition === "all" ||
                product.condition === condition
            ) &&

            (
                availability === "all" ||
                product.availability === availability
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
   17. PRODUCT DISPLAY
========================================================= */

function renderProducts() {

    const list = filteredProducts();

    if (!list.length) {

        el.productList.innerHTML =
            '<p class="empty-state">No matching products found. Add a category first if this is a new store.</p>';

        updateSelection(list);

        return;

    }

    el.productList.innerHTML =
        list.map(product => {

            const stock = stockStatus(product);

            const image = safeImageURL(product.image);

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

                        ${
                            image
                                ? `<img
                                    src="${escapeHTML(image)}"
                                    alt="${escapeHTML(product.name)}"
                                >`
                                : '<span class="product-image-placeholder">IMG</span>'
                        }

                        <div>

                            <strong>
                                ${escapeHTML(product.name)}
                            </strong>

                            <small>

                                ${escapeHTML(product.categoryName)}

                                ${
                                    product.subcategory
                                        ? " · " + escapeHTML(product.subcategory)
                                        : ""
                                }

                                ${
                                    product.brand
                                        ? " · " + escapeHTML(product.brand)
                                        : ""
                                }

                                ${
                                    product.isNewArrival
                                        ? ' · <span class="new-arrival-badge">NEW ARRIVAL</span>'
                                        : ""
                                }

                            </small>

                        </div>

                    </div>

                    <div class="product-meta">
                        ${formatMoney(product.price)}
                    </div>
                    
                    <div class="product-meta">
                        
                        <span class="status-pill ${product.isActive ? "" : "inactive"}">
                           Display: ${product.isActive ? "Active" : "Inactive"}
                        </span>
                        
                        <span class="status-pill ${product.isNewArrival ? "" : "inactive"}">
                           New Arrival: ${product.isNewArrival ? "Active" : "Inactive"}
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
                            data-edit="${escapeHTML(product.id)}"
                        >Edit</button>

                        <button
                            type="button"
                            data-toggle="${escapeHTML(product.id)}"
                        >
                            ${product.isActive ? "Deactivate" : "Activate"}
                        </button>

                        <button
                            type="button"
                            class="delete-button"
                            data-delete="${escapeHTML(product.id)}"
                        >Delete</button>

                    </div>

                </article>
            `;

        }).join("");

    updateSelection(list);

}


function updateSelection(visible) {

    const ids = visible.map(product => product.id);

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

    const hasSelection =
        selectedProductIds.size > 0;

    el.bulkActivateButton.disabled = !hasSelection;

    el.bulkDeactivateButton.disabled = !hasSelection;

    el.bulkDeleteButton.disabled = !hasSelection;

}


/* =========================================================
   18. PRODUCT FILTER EVENTS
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

        filteredProducts().forEach(product => {

            el.selectAllProducts.checked
                ? selectedProductIds.add(product.id)
                : selectedProductIds.delete(product.id);

        });

        renderProducts();

    }
);


el.productList.addEventListener(
    "change",
    event => {

        const checkbox = event.target.closest(
            "[data-select-product]"
        );

        if (!checkbox) return;

        checkbox.checked
            ? selectedProductIds.add(
                checkbox.dataset.selectProduct
            )
            : selectedProductIds.delete(
                checkbox.dataset.selectProduct
            );

        updateSelection(filteredProducts());

    }
);


/* =========================================================
   19. INVENTORY DISPLAY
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

    ` + list.map(product => {

        const stock = quantity(product);

        const status = stockStatus(product);

        const className =
            status.type === "low"
                ? "stock-warning"
                : status.type === "out"
                    ? "stock-danger"
                    : "stock-good";

        return `
            <div class="inventory-row">

                <strong>

                    ${escapeHTML(product.name)}

                    ${
                        product.isNewArrival
                            ? '<span class="new-arrival-badge">NEW ARRIVAL</span>'
                            : ""
                    }

                </strong>

                <span class="${className}">
                    ${stock === null ? "Not recorded" : stock}
                </span>

                <span class="inventory-extra">
                    ${stock === null ? "—" : threshold(product)}
                </span>

                <span class="${className}">
                    ${escapeHTML(status.label)}
                </span>

                <button
                    type="button"
                    data-inventory-edit="${escapeHTML(product.id)}"
                >Edit</button>

            </div>
        `;

    }).join("");

}


el.inventoryList.addEventListener(
    "click",
    event => {

        const button = event.target.closest(
            "[data-inventory-edit]"
        );

        if (!button) return;

        const product = products.find(
            item => item.id === button.dataset.inventoryEdit
        );

        if (product) {

            showSection("products");

            openProductForm(product);

        }

    }
);


/* =========================================================
   20. PRODUCT FORM
========================================================= */

function openProductForm(product = null) {

    if (
        !categories.some(
            category => category.isActive !== false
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
        categoryFor(product)?.id ||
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

        el.productName.value =
            product.name;

        el.productModel.value =
            product.model;

        el.productBrand.value =
            product.brand;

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

        // RESTORE NEW ARRIVAL STATUS

        el.productIsNewArrival.checked =
            product.isNewArrival === true;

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

        el.productIsNewArrival.checked = false;

        el.productLowStockThreshold.value = "2";

    }

    applyCategoryFields();

    el.productFormPanel.hidden = false;

    el.productFormPanel.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

}


/*
   The force argument allows successful saves to close
   the form even while the save operation is finishing.
*/

function closeProductForm(force = false) {

    if (savingProduct && !force) return;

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
    () => closeProductForm()
);


el.cancelProductButtonBottom.addEventListener(
    "click",
    () => closeProductForm()
);


el.productCategory.addEventListener(
    "change",
    () => {

        refreshSubcategoryOptions();

        applyCategoryFields();

    }
);


/* =========================================================
   21. PRODUCT IMAGE SELECTION
========================================================= */

el.productImage.addEventListener(
    "change",
    () => {

        clearPreview();

        const file =
            el.productImage.files?.[0];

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
   22. SAVE AND UPDATE PRODUCTS
========================================================= */

el.productForm.addEventListener(
    "submit",
    async event => {

        event.preventDefault();

        if (!currentAdmin || savingProduct) return;

        const category = categories.find(
            item =>
                item.id === el.productCategory.value &&
                item.isActive !== false
        );

        const name =
            el.productName.value.trim();

        const price =
            Number(el.productPrice.value);

        const productId =
            el.editingProductId.value;

        const existing = productId
            ? products.find(item => item.id === productId)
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
        ].forEach(button => {
            button.disabled = true;
        });

        el.saveProductButton.textContent =
            file
                ? "Uploading image..."
                : "Saving...";

        try {

            let image =
                existing?.image || "";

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

                categoryId:
                    category.id,

                categoryName:
                    category.name,

                category:
                    category.name,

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
                    el.productIsNewArrival.checked,

                lowStockThreshold:
                    lowThreshold,

                updatedAt:
                    serverTimestamp()

            };

            if (stock !== null) {

                data.stockQuantity = stock;

            } else {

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

                data.createdAt =
                    serverTimestamp();

                await addDoc(
                    collection(db, "products"),
                    data
                );

                toast(
                    "Product added successfully."
                );

            }

            // FORCE CLOSE AFTER SUCCESSFUL SAVE

            closeProductForm(true);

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
            ].forEach(button => {
                button.disabled = false;
            });

            el.saveProductButton.textContent =
                el.editingProductId.value
                    ? "Update product"
                    : "Save product";

        }

    }
);


/* =========================================================
   23. SINGLE PRODUCT ACTIONS
========================================================= */

el.productList.addEventListener(
    "click",
    async event => {

        const button = event.target.closest("button");

        if (!button || button.disabled) return;

        const edit = button.dataset.edit;
        const toggle = button.dataset.toggle;
        const del = button.dataset.delete;

        // EDIT PRODUCT

        if (edit) {

            const product = products.find(
                item => item.id === edit
            );

            if (product) {
                openProductForm(product);
            }

            return;

        }

        // ACTIVATE / DEACTIVATE

        if (toggle) {

            const product = products.find(
                item => item.id === toggle
            );

            if (!product) return;

            button.disabled = true;

            try {

                const newStatus =
                    !product.isActive;

                await updateDoc(
                    doc(db, "products", toggle),
                    {
                        isActive: newStatus,
                        updatedAt: serverTimestamp()
                    }
                );

                toast(
                    newStatus
                        ? "Product activated successfully."
                        : "Product deactivated successfully."
                );

                await loadProducts();

            } catch (error) {

                console.error(
                    "Product status update failed:",
                    error
                );

                toast(
                    errorMessage(error),
                    "error"
                );

            } finally {

                button.disabled = false;

            }

            return;

        }

        // DELETE PRODUCT

        if (del) {

            const product = products.find(
                item => item.id === del
            );

            if (!product) return;

            if (
                !confirm(
                    `Permanently delete "${product.name}"?\n\nThis action cannot be undone.`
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

                toast(
                    "Product deleted successfully."
                );

                await loadProducts();

            } catch (error) {

                console.error(
                    "Product deletion failed:",
                    error
                );

                toast(
                    errorMessage(error),
                    "error"
                );

            } finally {

                button.disabled = false;

            }

        }

    }
);


/* =========================================================
   24. BULK PRODUCT ACTIONS
========================================================= */

function setBulkDisabled(disabled) {

    [
        el.bulkActivateButton,
        el.bulkDeactivateButton,
        el.bulkDeleteButton
    ].forEach(button => {

        button.disabled =
            disabled ||
            !selectedProductIds.size;

    });

}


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
   25. CATEGORY FORM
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


function closeCategoryForm(force = false) {

    if (savingCategory && !force) return;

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


el.showCategoryFormButton.addEventListener(
    "click",
    () => openCategoryForm()
);


el.cancelCategoryButton.addEventListener(
    "click",
    () => closeCategoryForm()
);


el.cancelCategoryButtonBottom.addEventListener(
    "click",
    () => closeCategoryForm()
);


/* =========================================================
   26. CATEGORY DISPLAY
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
        categories.map(category => {

            const count = products.filter(product =>

                product.categoryId === category.id ||

                (
                    !product.categoryId &&
                    String(product.categoryName).toLowerCase() ===
                    category.name.toLowerCase()
                )

            ).length;

            return `

                <article class="category-card">

                    <div class="category-card-main">

                        <div>

                            <h3>
                                ${escapeHTML(category.name)}
                            </h3>

                            <p>
                                ${escapeHTML(
                                    category.description ||
                                    "No description added."
                                )}
                            </p>

                            <small>
                                ${count} assigned product(s)
                                ·
                                ${category.subcategories.length} subcategory(s)
                            </small>

                        </div>

                        <span class="status-pill ${category.isActive ? "" : "inactive"}">
                            ${category.isActive ? "Active" : "Inactive"}
                        </span>

                    </div>

                    <div class="subcategory-chips">

                        ${
                            category.subcategories.length
                                ? category.subcategories.map(subcategory =>
                                    `<span>${escapeHTML(subcategory)}</span>`
                                ).join("")
                                : "<small>No subcategories</small>"
                        }

                    </div>

                    <div class="row-actions">

                        <button
                            type="button"
                            data-category-edit="${escapeHTML(category.id)}"
                        >Edit</button>

                        <button
                            type="button"
                            data-category-toggle="${escapeHTML(category.id)}"
                        >
                            ${category.isActive ? "Deactivate" : "Activate"}
                        </button>

                        <button
                            type="button"
                            class="delete-button"
                            data-category-delete="${escapeHTML(category.id)}"
                        >Delete</button>

                    </div>

                </article>

            `;

        }).join("");

}


/* =========================================================
   27. SAVE AND UPDATE CATEGORIES
========================================================= */

el.categoryForm.addEventListener(
    "submit",
    async event => {

        event.preventDefault();

        if (!currentAdmin || savingCategory) return;

        const name =
            el.categoryName.value.trim();

        const description =
            el.categoryDescription.value.trim();

        const subcategories = [
            ...new Set(
                el.categorySubcategories.value
                    .split(/\r?\n/)
                    .map(value => value.trim())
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
            category =>
                category.name.toLowerCase() ===
                name.toLowerCase() &&
                category.id !== id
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

                updatedAt:
                    serverTimestamp()

            };

            if (id) {

                await updateDoc(
                    doc(db, "categories", id),
                    data
                );

            } else {

                data.createdAt =
                    serverTimestamp();

                await addDoc(
                    collection(db, "categories"),
                    data
                );

            }

            // FORCE CLOSE AFTER SUCCESSFUL SAVE

            closeCategoryForm(true);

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
   28. CATEGORY EDIT, ACTIVATE, DEACTIVATE, DELETE
========================================================= */

el.categoryList.addEventListener(
    "click",
    async event => {

        const button = event.target.closest("button");

        if (!button || button.disabled) return;

        const edit = button.dataset.categoryEdit;
        const toggle = button.dataset.categoryToggle;
        const del = button.dataset.categoryDelete;

        if (edit) {

            const category = categories.find(
                item => item.id === edit
            );

            if (category) {
                openCategoryForm(category);
            }

            return;

        }

        if (toggle) {

            const category = categories.find(
                item => item.id === toggle
            );

            if (!category) return;

            button.disabled = true;

            try {

                const newStatus =
                    !category.isActive;

                await updateDoc(
                    doc(db, "categories", toggle),
                    {
                        isActive: newStatus,
                        updatedAt: serverTimestamp()
                    }
                );

                await loadCategories();

                toast(
                    newStatus
                        ? "Category activated."
                        : "Category deactivated."
                );

            } catch (error) {

                console.error(
                    "Category status update failed:",
                    error
                );

                toast(
                    errorMessage(error),
                    "error"
                );

            } finally {

                button.disabled = false;

            }

            return;

        }

        if (del) {

            const category = categories.find(
                item => item.id === del
            );

            if (!category) return;

            const assigned = products.filter(product =>

                product.categoryId === category.id ||

                (
                    !product.categoryId &&
                    String(product.categoryName).toLowerCase() ===
                    category.name.toLowerCase()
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
                    `Delete category "${category.name}"? This cannot be undone.`
                )
            ) {
                return;
            }

            button.disabled = true;

            try {

                await deleteDoc(
                    doc(db, "categories", del)
                );

                await loadCategories();

                toast("Category deleted.");

            } catch (error) {

                console.error(
                    "Category deletion failed:",
                    error
                );

                toast(
                    errorMessage(error),
                    "error"
                );

            } finally {

                button.disabled = false;

            }

        }

    }
);


/* =========================================================
   29. CSV EXPORT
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

    const rows = products.map(product => [

        product.id,
        product.name,
        product.categoryName,
        product.subcategory,
        product.brand,
        product.model,
        product.condition,
        product.storage,
        product.price,
        product.availability,
        product.battery,
        product.warranty,
        product.size,
        product.colour,
        product.material,
        product.platform,
        product.specifications,
        quantity(product) ?? "",
        threshold(product),
        product.isActive ? "Yes" : "No",
        product.isNewArrival ? "Yes" : "No",
        product.image,
        product.description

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

    const anchor = document.createElement("a");

    anchor.href = url;

    anchor.download =
        `mr-sly-products-${new Date().toISOString().slice(0, 10)}.csv`;

    document.body.appendChild(anchor);

    anchor.click();

    anchor.remove();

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
   30. FLASH SALES HELPERS
========================================================= */

function flashSaleProductById(productId) {

    return products.find(
        product => product.id === productId
    ) || null;

}


function eligibleFlashSaleProducts() {

    return products.filter(p => {

        const isEligible =
            p.isActive === true ||
            p.isNewArrival === true;

        const hasValidPrice =
            Number.isFinite(Number(p.price)) &&
            Number(p.price) > 0;

        const isAvailable =
            String(p.availability || "")
                .toLowerCase() !== "out of stock";

        const stock = Number(p.stock);

        const hasStock =
            !Number.isFinite(stock) || stock > 0;

        return (
            isEligible &&
            hasValidPrice &&
            isAvailable &&
            hasStock
        );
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
        date.getTime() -
        date.getTimezoneOffset() * 60000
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

    const start =
        flashSaleDate(sale.startAt)?.getTime() || 0;

    const end =
        flashSaleDate(sale.endAt)?.getTime() || 0;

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


/* =========================================================
   31. FLASH SALES PRODUCT DROPDOWN
========================================================= */

function updateFlashSaleProductOptions(selectedId = "") {

    const available = eligibleFlashSaleProducts();

    const currentSale = flashSales.find(
        sale => sale.id === el.editingFlashSaleId.value
    );

    if (
        currentSale &&
        !available.some(
            product => product.id === currentSale.productId
        )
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
        available.map(product => `
            <option value="${escapeHTML(product.id)}">
                ${escapeHTML(product.name)} — ${formatMoney(product.price)}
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


/* =========================================================
   32. LOAD FLASH SALES
========================================================= */

async function loadFlashSales() {

    if (!currentAdmin || loadingFlashSales) return;

    loadingFlashSales = true;

    el.flashSalesList.innerHTML =
        '<p class="empty-state">Loading flash sales...</p>';

    try {

        const snapshot = await getDocs(
            collection(db, "flash_sales")
        );

        flashSales = snapshot.docs.map(document => {

            const data = document.data();

            return {

                id: document.id,

                productId:
                    String(data.productId || ""),

                discountedPrice:
                    Number(data.discountedPrice) || 0,

                startAt:
                    data.startAt || null,

                endAt:
                    data.endAt || null,

                isActive:
                    data.isActive !== false,

                createdAt:
                    data.createdAt || null,

                updatedAt:
                    data.updatedAt || null

            };

        });

        flashSales.sort((a, b) => {

            const aStart =
                flashSaleDate(a.startAt)?.getTime() || 0;

            const bStart =
                flashSaleDate(b.startAt)?.getTime() || 0;

            return bStart - aStart;

        });

        updateFlashSaleProductOptions();

        renderFlashSales();

    } catch (error) {

        console.error(
            "Flash Sales loading error:",
            error
        );

        el.flashSalesList.innerHTML = `
            <p class="empty-state">
                Could not load flash sales.
                ${escapeHTML(errorMessage(error))}
            </p>
        `;

        toast(
            errorMessage(error),
            "error"
        );

    } finally {

        loadingFlashSales = false;

    }

}


/* =========================================================
   33. FLASH SALES DISPLAY
========================================================= */

function renderFlashSales() {

    const now = Date.now();

    const live = flashSales.filter(sale => {

        const start =
            flashSaleDate(sale.startAt)?.getTime() || 0;

        const end =
            flashSaleDate(sale.endAt)?.getTime() || 0;

        return sale.isActive &&
            start <= now &&
            end > now;

    });

    const scheduled = flashSales.filter(sale => {

        const start =
            flashSaleDate(sale.startAt)?.getTime() || 0;

        return sale.isActive && start > now;

    });

    el.totalFlashSales.textContent =
        flashSales.length;

    el.liveFlashSales.textContent =
        live.length;

    el.scheduledFlashSales.textContent =
        scheduled.length;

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

    el.flashSalesList.innerHTML =
        flashSales.map(sale => {

            const product =
                flashSaleProductById(sale.productId);

            const status =
                flashSaleStatus(sale);

            const originalPrice =
                product?.price || 0;

            const discountedPrice =
                sale.discountedPrice;

            const discount =
                flashSaleDiscountPercentage(
                    originalPrice,
                    discountedPrice
                );

            const image =
                safeImageURL(product?.image || "");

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
                            ${escapeHTML(
                                product?.name ||
                                "Product no longer available"
                            )}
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
                                Starts:
                                ${escapeHTML(formatFlashSaleDate(sale.startAt))}
                            </span>

                            <span>
                                Ends:
                                ${escapeHTML(formatFlashSaleDate(sale.endAt))}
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


/* =========================================================
   34. FLASH SALE FORM
========================================================= */

function openFlashSaleForm(sale = null) {

    if (savingFlashSale) return;

    el.flashSaleForm.reset();

    setMessage(
        el.flashSaleFormMessage,
        ""
    );

    el.editingFlashSaleId.value =
        sale?.id || "";

    updateFlashSaleProductOptions(
        sale?.productId || ""
    );

    if (sale) {

        el.flashSaleFormTitle.textContent =
            "Edit flash sale";

        el.saveFlashSaleButton.textContent =
            "Update flash sale";

        el.flashSaleProduct.value =
            sale.productId;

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


function closeFlashSaleForm(force = false) {

    if (savingFlashSale && !force) return;

    el.flashSaleFormPanel.hidden = true;

    el.flashSaleForm.reset();

    el.editingFlashSaleId.value = "";

    el.flashSaleFormTitle.textContent =
        "Create flash sale";

    el.saveFlashSaleButton.textContent =
        "Create flash sale";

    setMessage(
        el.flashSaleFormMessage,
        ""
    );

}


/* =========================================================
   35. FLASH SALE OVERLAP CHECK
========================================================= */

function hasFlashSaleOverlap(
    productId,
    startAt,
    endAt,
    ignoredId = ""
) {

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


/* =========================================================
   36. FLASH SALE BUTTON EVENTS
========================================================= */

el.addFlashSaleButton.addEventListener(
    "click",
    () => openFlashSaleForm()
);


el.closeFlashSaleForm.addEventListener(
    "click",
    () => closeFlashSaleForm()
);


el.cancelFlashSaleButton.addEventListener(
    "click",
    () => closeFlashSaleForm()
);


el.flashSaleProduct.addEventListener(
    "change",
    updateFlashSaleOriginalPrice
);


/* =========================================================
   37. SAVE AND UPDATE FLASH SALES
========================================================= */

el.flashSaleForm.addEventListener(
    "submit",
    async event => {

        event.preventDefault();

        if (!currentAdmin || savingFlashSale) return;

        const productId =
            el.flashSaleProduct.value;

        const product =
            flashSaleProductById(productId);

        const discountedPrice =
            Number(el.flashSaleDiscountedPrice.value);

        const startAt =
            new Date(el.flashSaleStart.value);

        const endAt =
            new Date(el.flashSaleEnd.value);

        const editingId =
            el.editingFlashSaleId.value;

        if (
           !product ||
           (
              product.isActive !== true &&
              product.isNewArrival !== true
           )
        ) {
           
           setMessage(
              el.flashSaleFormMessage,
              "Select an active or New Arrival product.",
              true
           );
           
           return;
        
        }

        if (
            quantity(product) === 0 ||
            product.availability === "Out of Stock"
        ) {

            setMessage(
                el.flashSaleFormMessage,
                "This product is out of stock and cannot be placed on Flash Sale.",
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
            el.flashSaleActive.checked &&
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

                startAt:
                    Timestamp.fromDate(startAt),

                endAt:
                    Timestamp.fromDate(endAt),

                isActive:
                    el.flashSaleActive.checked,

                updatedAt:
                    serverTimestamp()

            };

            if (editingId) {

                await updateDoc(
                    doc(db, "flash_sales", editingId),
                    data
                );

                toast(
                    "Flash sale updated successfully."
                );

            } else {

                data.createdAt =
                    serverTimestamp();

                await addDoc(
                    collection(db, "flash_sales"),
                    data
                );

                toast(
                    "Flash sale created successfully."
                );

            }

            // FORCE CLOSE AFTER SUCCESSFUL SAVE

            closeFlashSaleForm(true);

            await loadFlashSales();

        } catch (error) {

            console.error(
                "Flash sale save error:",
                error
            );

            setMessage(
                el.flashSaleFormMessage,
                errorMessage(error),
                true
            );

            toast(
                errorMessage(error),
                "error"
            );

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


/* =========================================================
   38. FLASH SALE EDIT, PAUSE, ACTIVATE AND DELETE
========================================================= */

el.flashSalesList.addEventListener(
    "click",
    async event => {

        const button = event.target.closest("button");

        if (!button || button.disabled) return;

        const editId =
            button.dataset.flashEdit;

        const toggleId =
            button.dataset.flashToggle;

        const deleteId =
            button.dataset.flashDelete;

        // EDIT

        if (editId) {

            const sale = flashSales.find(
                item => item.id === editId
            );

            if (sale) {
                openFlashSaleForm(sale);
            }

            return;

        }

        // PAUSE / ACTIVATE

        if (toggleId) {

            const sale = flashSales.find(
                item => item.id === toggleId
            );

            if (!sale) return;

            button.disabled = true;

            try {

                const newStatus =
                    !sale.isActive;

                await updateDoc(
                    doc(db, "flash_sales", toggleId),
                    {
                        isActive: newStatus,
                        updatedAt: serverTimestamp()
                    }
                );

                toast(
                    newStatus
                        ? "Flash sale activated."
                        : "Flash sale paused."
                );

                await loadFlashSales();

            } catch (error) {

                console.error(
                    "Flash sale status update failed:",
                    error
                );

                toast(
                    errorMessage(error),
                    "error"
                );

            } finally {

                button.disabled = false;

            }

            return;

        }

        // DELETE

        if (deleteId) {

            const sale = flashSales.find(
                item => item.id === deleteId
            );

            if (!sale) return;

            const product =
                flashSaleProductById(sale.productId);

            const name =
                product?.name || "this promotion";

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

                console.error(
                    "Flash sale deletion failed:",
                    error
                );

                toast(
                    errorMessage(error),
                    "error"
                );

            } finally {

                button.disabled = false;

            }

        }

    }
);


/* =========================================================
   39. INITIALIZE ADMIN DASHBOARD
========================================================= */

showLogin();

console.log(
    "Mr.Sly's iPhone Centre admin initialized successfully. Firebase Authentication, Firestore, Cloudinary, New Arrivals, Inventory and Flash Sales configured. Firebase Storage is not used."
);
