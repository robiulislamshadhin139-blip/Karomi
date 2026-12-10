import { initializeApp } from 'firebase/app';
import { getAnalytics, isSupported, type Analytics } from 'firebase/analytics';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithCredential,
  signInWithEmailAndPassword,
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
export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);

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

export async function signInWithAdminEmailPassword(email: string, pass: string): Promise<User> {
  try {
    const result = await signInWithEmailAndPassword(auth, email.trim(), pass);
    return result.user;
  } catch (err: unknown) {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: unknown }).code || '')
        : '';
    if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
      throw new Error('Invalid admin email or password in Firebase.');
    }
    if (code === 'auth/too-many-requests') {
      throw new Error('Too many failed attempts. Please try again later.');
    }
    throw new Error(err instanceof Error ? err.message : 'Admin email sign-in failed.');
  }
}

export async function logoutFirebaseUser(): Promise<void> {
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
