import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyB289JYDDQZEkTVS1Mf2yn-1SbuFT0A4RY",
  authDomain: "doctor-app-1c61f.firebaseapp.com",
  projectId: "doctor-app-1c61f",
  storageBucket: "doctor-app-1c61f.firebasestorage.app",
  messagingSenderId: "475434566865",
  appId: "1:475434566865:web:752ca21a233954711171f0",
  measurementId: "G-G9VQKTZS9B"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = typeof window !== 'undefined' ? getAnalytics(app) : null;

export { app, analytics };
