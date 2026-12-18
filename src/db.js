// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDRGdEOYU6v8lyumkIypMGrTuoyu83mxhQ",
  authDomain: "contact-book-react-6f232.firebaseapp.com",
  projectId: "contact-book-react-6f232",
  storageBucket: "contact-book-react-6f232.firebasestorage.app",
  messagingSenderId: "346812198",
  appId: "1:346812198:web:b1aa9e48e29724e4ef5be7",
  measurementId: "G-3TQ073GXK3"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export default db;