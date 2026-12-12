import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getAuth } from 'firebase/auth';

export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyAYgK0igSdjG4niR5fAMQhFzDOzrPf4E-U',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'logiconnect-mppl.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'logiconnect-mppl',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'logiconnect-mppl.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '173629254802',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:173629254802:web:fc4893bcc7e9eda6274a4b',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-HXLE0CS9TJ',
};

export const firebaseApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const db = getFirestore(firebaseApp);
export const storage = getStorage(firebaseApp);
export const auth = getAuth(firebaseApp);
