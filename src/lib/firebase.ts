import { initializeApp, getApps } from 'firebase/app';
import { getAnalytics, isSupported, type Analytics } from 'firebase/analytics';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithCredential,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  setPersistence,
  inMemoryPersistence,
  signOut,
  type User,
} from 'firebase/auth';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';

export const GOOGLE_WEB_CLIENT_ID =
  import.meta.env.VITE_GOOGLE_WEB_CLIENT_ID ||
  '87022110235-3mlmkj505gjfipojn92o0qg1hf33kect.apps.googleusercontent.com';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: 'AIzaSyB5z-Wiar0aZ7VoIzN-qQq51DHtdaZXJQA',
  authDomain: 'karomi-5f478.firebaseapp.com',
  projectId: 'karomi-5f478',
  storageBucket: 'karomi-5f478.firebasestorage.app',
  messagingSenderId: '87022110235',
  appId: '1:87022110235:web:c8d78662b460ed9cb79abe',
  measurementId: 'G-SNLTC7S5DN',
};

// Initialize Firebase
export const app = getApps().find((a) => a.name === '[DEFAULT]') || initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);

function getSecondaryAdminAuth() {
  const existing = getApps().find((a) => a.name === 'karomi-admin-verifier');
  const secondaryApp = existing || initializeApp(firebaseConfig, 'karomi-admin-verifier');
  return getAuth(secondaryApp);
}

export const googleProvider = new GoogleAuthProvider();
googleProvider.addScope('email');
googleProvider.addScope('profile');
googleProvider.setCustomParameters({ prompt: 'select_account' });

export async function signInWithGoogle(): Promise<User> {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (err: unknown) {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: unknown }).code || '')
        : '';
    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
      throw new Error('Sign-in was cancelled. Please try again and select your Gmail account.');
    }
    if (code === 'auth/popup-blocked') {
      throw new Error('Browser blocked the sign-in popup. Please allow popups for this site and try again.');
    }
    if (code === 'auth/unauthorized-domain') {
      throw new Error(
        `This domain (${window.location.hostname}) is not authorized in Firebase Authentication > Settings > Authorized domains.`
      );
    }
    if (code === 'auth/operation-not-allowed') {
      throw new Error('Google Sign-In is not enabled yet in Firebase Console > Authentication > Sign-in method.');
    }
    if (code === 'auth/network-request-failed') {
      throw new Error('Network error during sign-in. Please check your connection and try again.');
    }
    throw new Error(err instanceof Error ? err.message : 'Could not sign in with Google.');
  }
}

export async function signInWithGoogleCredential(
  idToken?: string | null,
  accessToken?: string | null
): Promise<User> {
  const credential = GoogleAuthProvider.credential(idToken ?? null, accessToken ?? null);
  const result = await signInWithCredential(auth, credential);
  return result.user;
}

const ADMIN_ALLOWED_EMAIL_SET = new Set([
  'taslimaakter2904@gmail.com',
  'robiulshadhin139@gmail.com',
]);

// Kept strictly in JS memory (never written to localStorage/sessionStorage)
let adminBearerTokenMemory: string | null = null;

export function clearAdminBearerToken(): void {
  adminBearerTokenMemory = null;
}

export async function getAdminBearerToken(): Promise<string | null> {
  if (adminBearerTokenMemory) {
    return adminBearerTokenMemory;
  }
  const current = auth.currentUser;
  if (
    current &&
    current.emailVerified &&
    current.email &&
    ADMIN_ALLOWED_EMAIL_SET.has(current.email.trim().toLowerCase())
  ) {
    return current.getIdToken();
  }
  return null;
}

export async function signInWithAdminEmailPassword(
  email: string,
  pass: string
): Promise<{ user: User; usedPrimaryAuth: boolean }> {
  const cleanEmail = email.trim();
  try {
    if (!auth.currentUser) {
      const result = await signInWithEmailAndPassword(auth, cleanEmail, pass);
      adminBearerTokenMemory = await result.user.getIdToken();
      return { user: result.user, usedPrimaryAuth: true };
    }
    const verifierAuth = getSecondaryAdminAuth();
    await setPersistence(verifierAuth, inMemoryPersistence);
    const result = await signInWithEmailAndPassword(verifierAuth, cleanEmail, pass);
    const verifiedUser = result.user;
    adminBearerTokenMemory = await verifiedUser.getIdToken();
    await signOut(verifierAuth).catch(() => {});
    return { user: verifiedUser, usedPrimaryAuth: false };
  } catch (err: unknown) {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: unknown }).code || '')
        : '';
    if (
      code === 'auth/invalid-credential' ||
      code === 'auth/wrong-password' ||
      code === 'auth/user-not-found' ||
      code === 'auth/invalid-email'
    ) {
      throw new Error('Invalid email or password. Please check your Firebase admin credentials.');
    }
    if (code === 'auth/user-disabled') {
      throw new Error('This admin account has been disabled in Firebase Authentication.');
    }
    if (code === 'auth/operation-not-allowed') {
      throw new Error(
        'Email/Password sign-in is disabled in Firebase Console > Authentication > Sign-in method.'
      );
    }
    if (code === 'auth/too-many-requests') {
      throw new Error('Too many failed login attempts. Please wait a moment and try again.');
    }
    if (code === 'auth/network-request-failed') {
      throw new Error('Network error while connecting to Firebase. Please check your connection.');
    }
    throw new Error(err instanceof Error ? err.message : 'Admin email sign-in failed.');
  }
}

export async function sendAdminPasswordReset(email: string): Promise<void> {
  const cleanEmail = email.trim();
  if (!cleanEmail) {
    throw new Error('Please enter your Admin Email above first to receive a password reset link.');
  }
  try {
    await sendPasswordResetEmail(auth, cleanEmail);
  } catch (err: unknown) {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: unknown }).code || '')
        : '';
    if (code === 'auth/user-not-found' || code === 'auth/invalid-email') {
      throw new Error('No Firebase account found for that email address.');
    }
    throw new Error(err instanceof Error ? err.message : 'Could not send password reset email.');
  }
}

export async function logoutFirebaseUser(): Promise<void> {
  clearAdminBearerToken();
  await signOut(auth);
}

export let analytics: Analytics | null = null;
if (typeof window !== 'undefined') {
  isSupported()
    .then((supported) => {
      if (supported) {
        analytics = getAnalytics(app);
      }
    })
    .catch(() => {
      // Analytics unsupported or blocked by browser privacy settings
    });
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  projectId: string;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  };
}

export function logFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): FirestoreErrorInfo {
  return {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
    projectId: firebaseConfig.projectId,
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
    },
  };
}

export async function testFirestoreConnection(): Promise<'connected' | 'offline' | 'permission-denied'> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return 'connected';
  } catch (error) {
    const msg = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
    if (msg.includes('permission') || msg.includes('insufficient')) {
      return 'permission-denied';
    }
    if (msg.includes('offline') || msg.includes('unavailable')) {
      return 'offline';
    }
    return 'connected';
  }
}
