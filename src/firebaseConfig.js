import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";
import { getDatabase } from "firebase/database";
import {
  initializeAuth,
  browserLocalPersistence,
  browserPopupRedirectResolver,
  GoogleAuthProvider,
} from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBRPT62qqcTMGRJBP3kSrxZRV-G14-5rHc",
  authDomain: "stonemarket-eaadf.firebaseapp.com",
  databaseURL: "https://stonemarket-eaadf-default-rtdb.firebaseio.com",
  projectId: "stonemarket-eaadf",
  storageBucket: "stonemarket-eaadf.firebasestorage.app",
  messagingSenderId: "1066960505247",
  appId: "1:1066960505247:web:76f552e7ee62411ef4d5aa",
  measurementId: "G-DF6QM4W24T"
};

const app = initializeApp(firebaseConfig);

export const auth = initializeAuth(app, {
  persistence: browserLocalPersistence,
  popupRedirectResolver: browserPopupRedirectResolver,
});

export const db = getFirestore(app);
export const rtdb = getDatabase(app);
export const googleProvider = new GoogleAuthProvider();