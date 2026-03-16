// ============================================================
// src/firebase.js
// DROP YOUR FIREBASE CONFIG KEYS HERE
// ============================================================
import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// 🔑 Replace each value below with your Firebase project config
// Found at: Firebase Console → Project Settings → Your Apps → SDK setup
const firebaseConfig = {
    apiKey: "AIzaSyAakQ_4xghyqwLb_Nmm8xGA-3NHAkgNNzQ",
    authDomain: "edu-hub-aa24e.firebaseapp.com",
    projectId: "edu-hub-aa24e",
    storageBucket: "edu-hub-aa24e.firebasestorage.app",
    messagingSenderId: "641248304424",
    appId: "1:641248304424:web:71044f30b7364ce5b9041d",
    measurementId: "G-3768JFWK1Y"

};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Auth — Google provider configured for popup
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

// Firestore database
export const db = getFirestore(app);
