import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Replace with your Firebase project config
const firebaseConfig = {
  apiKey: "AIzaSyDNe5I0irtADd1IIF-ueuUxPNB3GGcTl2M",
  authDomain: "expense-tracker-alan.firebaseapp.com",
  projectId: "expense-tracker-alan",
  storageBucket: "expense-tracker-alan.firebasestorage.app",
  messagingSenderId: "567939212599",
  appId: "1:567939212599:web:15951f8ba9604375afa6b2",
  measurementId: "G-PZKEFQC8PL"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;
