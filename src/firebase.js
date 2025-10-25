import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyCZb8ZteApVLybTJh9O-6-QdG9cGHSU558",
  authDomain: "costco-eae77.firebaseapp.com",
  projectId: "costco-eae77",
  storageBucket: "costco-eae77.firebasestorage.app",
  messagingSenderId: "798848930697",
  appId: "1:798848930697:web:043fd82762a99c9e3f8758",
  measurementId: "G-S0RGEV4XZJ"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore
export const db = getFirestore(app);
