// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyC8DN8Kq1CeU0XaWAmSKtZ3zj6HI1UaxL4",
  authDomain: "levelup-1dddb.firebaseapp.com",
  projectId: "levelup-1dddb",
  storageBucket: "levelup-1dddb.firebasestorage.app",
  messagingSenderId: "200999941994",
  appId: "1:200999941994:web:48a876f54dd5966931d713",
  measurementId: "G-XTNR7F0Q8C"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

// Paste your Firebase web-app config here (Project settings > Your apps > Web).
// Leave apiKey empty to run in offline mode: progress is saved in this browser only.
export const FIREBASE_CONFIG = {
  apiKey: "", authDomain: "", projectId: "", appId: ""
};
