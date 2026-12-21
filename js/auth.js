import { firebaseConfig } from './firebase-config.js';

const BASE = 'https://www.gstatic.com/firebasejs/11.10.0';
let api, auth;

export const isConfigured = () => Boolean(firebaseConfig.apiKey && firebaseConfig.authDomain);

export async function initAuth(onUser) {
  if (!isConfigured()) return onUser(null);
  const [app, fa] = await Promise.all([import(`${BASE}/firebase-app.js`), import(`${BASE}/firebase-auth.js`)]);
  api = fa;
  auth = fa.getAuth(app.initializeApp(firebaseConfig));
  fa.onAuthStateChanged(auth, onUser);
}

export async function signIn(kind) {
  if (!auth) throw new Error('Sign-in is not set up yet.');
  const provider = kind === 'github' ? new api.GithubAuthProvider() : new api.GoogleAuthProvider();
  await api.signInWithPopup(auth, provider);
}

export const signOutUser = () => auth && api.signOut(auth);
