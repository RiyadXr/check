
// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDpiBKwRjRliiTod43AGnjg9iucJpBMaL8",
  authDomain: "chithi-plus-app.firebaseapp.com",
  projectId: "chithi-plus-app",
  storageBucket: "chithi-plus-app.firebasestorage.app",
  messagingSenderId: "1010465243322",
  appId: "1:1010465243322:web:cd7fb01a9c35c19a58c283",
  measurementId: "G-HQ5B59E4E6"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
const auth = getAuth(app);
const db = getFirestore(app);

// It's recommended to add security rules to your Firestore database for production.
// For development, you can start with test mode, but secure it before launch:
// rules_version = '2';
// service cloud.firestore {
//   match /databases/{database}/documents {
//     match /{document=**} {
//       allow read, write: if request.auth != null;
//     }
//   }
// }

export { app, auth, db };
