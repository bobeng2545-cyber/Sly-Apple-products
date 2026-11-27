
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";

import {
    getFirestore
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

import {
    getAuth
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

const firebaseConfig = {
    apiKey: "AIzaSyAdrs0dxRvtXWDHCkF1S4k7N_rINRn_-S4",
    authDomain: "mr-sly-iphone-centre.firebaseapp.com",
    projectId: "mr-sly-iphone-centre",
    storageBucket: "mr-sly-iphone-centre.firebasestorage.app",
    messagingSenderId: "524079598816",
    appId: "1:524079598816:web:6a6ce81349bebb6aa6d485",
    measurementId: "G-4XX0E8ZWWZ"
};

const app = initializeApp(firebaseConfig);

const db = getFirestore(app);

const auth = getAuth(app);

export { app, db, auth };
