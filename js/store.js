// Storage layer. Progress lives at users/{uid}/progress/{pathId}: one doc per learning path,
// so adding DSA or DBMS later creates new docs and never touches existing Python records.
import { FIREBASE_CONFIG } from "./firebase-config.js";
const G = "https://www.gstatic.com/firebasejs/10.12.2/";
export const cloud = !!FIREBASE_CONFIG.apiKey;
let fb;

export async function start(onUser) {
  if (!cloud) return onUser(null);
  const [app, A, F] = await Promise.all(["firebase-app", "firebase-auth", "firebase-firestore"].map(f => import(`${G}${f}.js`)));
  const a = app.initializeApp(FIREBASE_CONFIG);
  fb = { A, F, auth: A.getAuth(a), db: F.getFirestore(a) };
  A.onAuthStateChanged(fb.auth, u => onUser(u && { uid: u.uid, name: u.displayName || u.email }));
}
export const signIn = (e, p) => fb.A.signInWithEmailAndPassword(fb.auth, e, p);
export const signUp = (e, p) => fb.A.createUserWithEmailAndPassword(fb.auth, e, p);
export const google = () => fb.A.signInWithPopup(fb.auth, new fb.A.GoogleAuthProvider());
export const signOut = () => fb.A.signOut(fb.auth);

const ref = (uid, pathId) => fb.F.doc(fb.db, "users", uid, "progress", pathId);
export async function load(uid, pathId) {
  if (uid && fb) { const s = await fb.F.getDoc(ref(uid, pathId)); return s.exists() ? s.data() : {}; }
  return JSON.parse(localStorage.getItem(`pq:guest:${pathId}`) || "{}");
}
export async function save(uid, pathId, data) {
  if (uid && fb) return fb.F.setDoc(ref(uid, pathId), data);
  localStorage.setItem(`pq:guest:${pathId}`, JSON.stringify(data));
}

// Leaderboard: one public-readable doc per user at leaderboard/{uid} (name, xp, level, avatar only).
export async function top(n = 20) {
  if (!fb) return [];
  const { collection, query, orderBy, limit, getDocs } = fb.F;
  const s = await getDocs(query(collection(fb.db, "leaderboard"), orderBy("xp", "desc"), limit(n)));
  return s.docs.map(d => ({ id: d.id, ...d.data() }));
}
export async function publish(uid, row) { if (uid && fb) return fb.F.setDoc(fb.F.doc(fb.db, "leaderboard", uid), row); }
