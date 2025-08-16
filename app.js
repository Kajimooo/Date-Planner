// app.js (type=module) — Firebase init + helpers + flow utils

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getAuth, signInAnonymously } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { 
  getFirestore, collection, addDoc, serverTimestamp, 
  query, orderBy, limit, getDocs, doc, getDoc 
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

// --- 🔧 Firebase config ---
const firebaseConfig = {
  apiKey: "AIzaSyBftJDqpSyz-J8Qty2RkjYc4oTjEcBNNMA",
  authDomain: "date-planner-36ec5.firebaseapp.com",
  projectId: "date-planner-36ec5",
  storageBucket: "date-planner-36ec5.firebasestorage.app",
  messagingSenderId: "865495168956",
  appId: "1:865495168956:web:d2d951f2577ef9de6cddb9",
  measurementId: "G-K3D3GVJ9SV"
};
// ---------------------------

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

// Sign in anonymously so Firestore writes work
signInAnonymously(auth).catch(e => console.error("Anon auth failed:", e));

// ---------------------------
// Utility: session id stored in localStorage
export function getSessionId() {
  let id = localStorage.getItem("sessionId");
  if (!id) {
    // Fallback if crypto.randomUUID is unavailable
    if (crypto.randomUUID) {
      id = crypto.randomUUID();
    } else {
      id = 'sess-' + Math.random().toString(36).substr(2, 9);
    }
    localStorage.setItem("sessionId", id);
  }
  return id;
}

// Utility: store/read temporary choices locally
export const setChoice = (key, value) => localStorage.setItem(key, value);
export const getChoice = key => localStorage.getItem(key);
export const clearChoices = () => {
  ["firstChoice","category","selection","food"].forEach(k => localStorage.removeItem(k));
};

// ---------------------------
// Firestore helpers
export async function submitDecline() {
  const payload = {
    firstChoice: "no",
    category: null,
    selection: null,
    food: null,
    declined: true,
    sessionId: getSessionId(),
    ts: serverTimestamp()
  };
  const ref = await addDoc(collection(db, "plans"), payload);
  localStorage.setItem("lastPlanId", ref.id);
}

export async function submitPlan() {
  const payload = {
    firstChoice: getChoice("firstChoice") || "yes",
    category: getChoice("category") || null,
    selection: getChoice("selection") || null,
    food: getChoice("food") || null,
    declined: false,
    sessionId: getSessionId(),
    ts: serverTimestamp()
  };
  const ref = await addDoc(collection(db, "plans"), payload);
  localStorage.setItem("lastPlanId", ref.id);
  return ref.id;
}

export async function fetchLatest(n = 10) {
  const q = query(collection(db, "plans"), orderBy("ts","desc"), limit(n));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function fetchById(id) {
  const d = await getDoc(doc(db, "plans", id));
  return d.exists() ? { id: d.id, ...d.data() } : null;
}

// ---------------------------
// Render helpers for result.html
export function planToText(p) {
  if (p.declined) return "❌ Said NO (we're sad).";
  const bits = [];
  if (p.category) bits.push(p.category === "movie" ? "🎬 Movie" : "🎌 Anime");
  if (p.selection) bits.push("“" + p.selection + "”");
  if (p.food) bits.push("with " + (p.food === "pizza" ? "🍕 pizza" : "🍣 sushi"));
  return bits.join(" • ") || "—";
}

export function tsToString(p) {
  return p.ts && p.ts.toDate ? p.ts.toDate().toLocaleString() : "(just now)";
}
