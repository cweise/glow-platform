import { initializeApp } from "firebase/app"
import {
  getAuth,
  browserLocalPersistence,
  setPersistence,
  connectAuthEmulator,
} from "firebase/auth"
import { getStorage, connectStorageEmulator } from "firebase/storage"
import { getFirestore, connectFirestoreEmulator } from "firebase/firestore"

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
}

const dev = process.env.NODE_ENV !== "production"

// Initialize Firebase
const app = initializeApp(firebaseConfig)
const auth = getAuth(app)
const storage = getStorage(app)
const firestore = getFirestore(app)
if (dev) {
  connectStorageEmulator(storage, "127.0.0.1", 9199)
  connectAuthEmulator(auth, "http://127.0.0.1:9099")
  connectFirestoreEmulator(firestore, "127.0.0.1", 8080)
}
setPersistence(auth, browserLocalPersistence)

export { app, storage, auth, firestore }
