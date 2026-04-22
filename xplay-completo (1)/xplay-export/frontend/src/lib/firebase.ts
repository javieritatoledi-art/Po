// Firebase initialization for XPlay
// NOTE: Firebase web config is publishable by design. Restrict access via Firestore Security Rules.
import { initializeApp } from "firebase/app";
import { getAuth, browserLocalPersistence, setPersistence } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBtBuJ_6uCP8H4p7dP5nTmbnG3-Ktmx7Xc",
  authDomain: "xplay-f6ef7.firebaseapp.com",
  projectId: "xplay-f6ef7",
  storageBucket: "xplay-f6ef7.firebasestorage.app",
  messagingSenderId: "618450591490",
  appId: "1:618450591490:web:1fdc02c13e199ee455ec1b",
  measurementId: "G-29WF80PX28",
};

export const firebaseApp = initializeApp(firebaseConfig);
export const auth = getAuth(firebaseApp);
export const db = getFirestore(firebaseApp);

// Keep users logged in across tabs/reloads
setPersistence(auth, browserLocalPersistence).catch(() => {
  /* fallback to default persistence silently */
});
