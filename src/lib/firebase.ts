import { getApps, initializeApp, type FirebaseApp } from 'firebase/app'
import {
  getAuth,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  type Auth,
  type ConfirmationResult,
  type UserCredential,
} from 'firebase/auth'

/**
 * Firebase Phone Authentication helper.
 *
 * Reads the NEXT_PUBLIC_FIREBASE_* env vars. When they are absent the app runs
 * in demo mode and the login screen falls back to "enter any code".
 *
 * To use real SMS OTPs, set the three NEXT_PUBLIC_FIREBASE_* keys in .env.local
 * (see .env.example) and make sure the "Phone" sign-in method is enabled in the
 * Firebase console under Authentication > Sign-in method.
 */

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
}

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.authDomain && firebaseConfig.projectId,
)

export type { ConfirmationResult }

let app: FirebaseApp | null = null
let auth: Auth | null = null
let recaptchaVerifier: RecaptchaVerifier | null = null

function ensureAuth(): Auth {
  if (!isFirebaseConfigured) {
    throw new Error('Firebase is not configured. Set the NEXT_PUBLIC_FIREBASE_* env vars.')
  }
  if (!auth) {
    app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig)
    auth = getAuth(app)
  }
  return auth
}

/** Convert an Indian 10-digit (or full) number to an E.164 string. */
function toE164(raw: string): string {
  const digits = raw.replace(/\D/g, '')
  if (digits.length === 10) return `+91${digits}`
  if (digits.startsWith('0')) return `+91${digits.slice(1)}`
  return `+${digits}`
}

/**
 * Request a real phone-verification code from Firebase.
 * Resolves to a ConfirmationResult you later pass to verifyOtp().
 * Uses an invisible reCAPTCHA so the user only sees the SMS step.
 */
export function sendOtp(phone: string): Promise<ConfirmationResult> {
  const a = ensureAuth()

  recaptchaVerifier?.clear()
  let container = document.getElementById('recaptcha-container')
  if (!container) {
    container = document.createElement('div')
    container.id = 'recaptcha-container'
    document.body.appendChild(container)
  }
  recaptchaVerifier = new RecaptchaVerifier(a, container, { size: 'invisible' })

  return signInWithPhoneNumber(a, toE164(phone), recaptchaVerifier)
}

/** Confirm a previously-sent code and complete the sign-in. */
export function verifyOtp(confirmation: ConfirmationResult, code: string): Promise<UserCredential> {
  return confirmation.confirm(code)
}
