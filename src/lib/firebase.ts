import type { Firestore } from 'firebase/firestore'

export type FeedbackType = 'comment' | 'suggestion' | 'recommendation'

export type FeedbackSubmission = {
  message: string
  type: FeedbackType
  page: string
  openedAt: number
  honeypot: string
}

type FirebaseServices = {
  db: Firestore
  Timestamp: typeof import('firebase/firestore').Timestamp
  addDoc: typeof import('firebase/firestore').addDoc
  collection: typeof import('firebase/firestore').collection
  serverTimestamp: typeof import('firebase/firestore').serverTimestamp
}

let initPromise: Promise<FirebaseServices> | null = null

function requireEnv(name: string): string {
  const value = import.meta.env[name]
  if (typeof value !== 'string' || value.length === 0) {
    throw new Error(`Missing ${name}`)
  }
  return value
}

async function getFirebase(): Promise<FirebaseServices> {
  if (!initPromise) {
    initPromise = (async () => {
      const [{ initializeApp }, { getFirestore, addDoc, collection, serverTimestamp, Timestamp }, { initializeAppCheck, ReCaptchaV3Provider }] =
        await Promise.all([
          import('firebase/app'),
          import('firebase/firestore'),
          import('firebase/app-check'),
        ])

      const app = initializeApp({
        apiKey: requireEnv('VITE_FIREBASE_API_KEY'),
        authDomain: requireEnv('VITE_FIREBASE_AUTH_DOMAIN'),
        projectId: requireEnv('VITE_FIREBASE_PROJECT_ID'),
        appId: requireEnv('VITE_FIREBASE_APP_ID'),
      })

      initializeAppCheck(app, {
        provider: new ReCaptchaV3Provider(requireEnv('VITE_FIREBASE_APP_CHECK_SITE_KEY')),
        isTokenAutoRefreshEnabled: true,
      })

      return {
        db: getFirestore(app),
        Timestamp,
        addDoc,
        collection,
        serverTimestamp,
      }
    })().catch((error) => {
      initPromise = null
      throw error
    })
  }
  return initPromise
}

/** Lazily loads the Firebase SDK and writes one feedback document. */
export async function submitFeedback(submission: FeedbackSubmission): Promise<void> {
  const { db, Timestamp, addDoc, collection, serverTimestamp } = await getFirebase()

  await addDoc(collection(db, 'feedback'), {
    message: submission.message,
    type: submission.type,
    page: submission.page,
    openedAt: Timestamp.fromMillis(submission.openedAt),
    honeypot: submission.honeypot,
    createdAt: serverTimestamp(),
  })
}
