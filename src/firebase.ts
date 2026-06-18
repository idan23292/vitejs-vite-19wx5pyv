import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyD39lgW1K7M7K71PPUBHzKr-Pwna_i33VY",
  authDomain: "yuli-speech-app.firebaseapp.com",
  projectId: "yuli-speech-app",
  storageBucket: "yuli-speech-app.firebasestorage.app",
  messagingSenderId: "511659216917",
  appId: "1:511659216917:web:6ce45349d7ad89f5dabe1c"
};

// אתחול החיבור לענן של גוגל
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);