import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyCcl_FIDiHaZIQKZpT-rMUaQq0lmknkjmw",
  authDomain: "voxyo-8cc2c.firebaseapp.com",
  projectId: "voxyo-8cc2c",
  storageBucket: "voxyo-8cc2c.firebasestorage.app",
  messagingSenderId: "914232038057",
  appId: "1:914232038057:web:71cc530b48a3edf5a4cfb8",
  measurementId: "G-9DCS3ZDVFE"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
