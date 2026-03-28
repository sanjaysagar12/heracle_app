import { initializeApp, getApps } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDuCy3_b6xwlmwARa6ZZfapOJPo-cucprA",
  authDomain: "heracle-pt.firebaseapp.com",
  projectId: "heracle-pt",
  storageBucket: "heracle-pt.firebasestorage.app",
  messagingSenderId: "575239690090",
  appId: "1:575239690090:web:b081edd52b8d24145af713",
  measurementId: "G-NXB5F0C0MX",
};

// Prevent re-initialisation in hot-reload / dev mode
const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

/**
 * Opens the Google sign-in popup and returns the Firebase ID token.
 * The caller is responsible for exchanging it with the backend.
 */
export async function signInWithGoogle(): Promise<string> {
  const result = await signInWithPopup(auth, googleProvider);
  const user = result.user;

  // Log Firebase user details to console
  console.log("=== Heracle PT — Firebase Google Sign-In ===");
  console.log("Firebase UID: ", user.uid);
  console.log("Display Name:", user.displayName);
  console.log("Email:       ", user.email);
  console.log("Photo URL:   ", user.photoURL);
  console.log("Full Firebase user:", user);

  // Get the ID token to exchange with the backend
  const idToken = await user.getIdToken();
  console.log("Firebase ID Token (sending to backend):", idToken);

  return idToken;
}

export async function signOutUser() {
  await signOut(auth);
}
