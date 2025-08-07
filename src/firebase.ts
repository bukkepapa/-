
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCfqflvGoOKW8ohUwMHbUvQ6KX4gz5gxCo",
  authDomain: "sales-tracker-3cbe7.firebaseapp.com",
  projectId: "sales-tracker-3cbe7",
  storageBucket: "sales-tracker-3cbe7.appspot.com",
  messagingSenderId: "87626396135",
  appId: "1:87626396135:web:f73e759d4fda4ab797cd42",
  measurementId: "G-CNXZ14W18V"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Get a Firestore instance
export const db = getFirestore(app);
