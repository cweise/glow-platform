import admin from "firebase-admin"

const privateKey = process.env.FIREBASE_PRIVATE_KEY
if (!privateKey) throw new Error("FIREBASE_PRIVATE_KEY is not set")
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL
if (!clientEmail) throw new Error("FIREBASE_CLIENT_EMAIL is not set")
const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID
if (!projectId) throw new Error("NEXT_PUBLIC_FIREBASE_PROJECT_ID is not set")
const storageBucket = process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET
if (!storageBucket)
  throw new Error("NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET is not set")

const app =
  admin.apps.length === 0
    ? admin.initializeApp({
        credential: admin.credential.cert({
          privateKey,
          clientEmail,
          projectId,
        }),
        storageBucket,
      })
    : admin.app()

const auth = admin.auth(app)
const firestore = admin.firestore(app)
try {
  firestore.settings({ ignoreUndefinedProperties: true })
} catch {
  // Settings already applied, ignore the error
}
const bucket = admin.storage(app).bucket()

export { auth, bucket, firestore }
