/**
 * CompanyLens Firebase & Cloud Firestore Configuration
 * Connects to the (default) Cloud Firestore database in companylens-e9e4e
 */

const firebaseConfig = {
  apiKey: "AIzaSyCX9iTjd7LjlrINHmesLKG_9jrFFaI5sc4",
  authDomain: "companylens-e9e4e.firebaseapp.com",
  projectId: "companylens-e9e4e",
  storageBucket: "companylens-e9e4e.firebasestorage.app",
  messagingSenderId: "41756429006",
  appId: "1:41756429006:web:2c8c3ee186c6bd56665e9f"
};

// Initialize Firebase if not already initialized
if (typeof firebase !== 'undefined' && !firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
  window.db = firebase.firestore();
  console.log("🔥 Connected to Firebase & Cloud Firestore (companylens-e9e4e)");
}
