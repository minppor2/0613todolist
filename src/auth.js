import { auth, db } from './firebase.js';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';

/**
 * 교사 로그인 (이미 등록된 계정)
 */
export async function loginTeacher(email, password) {
  const credential = await signInWithEmailAndPassword(auth, email, password);
  return credential.user;
}

/**
 * 학생 회원가입 → Firestore에 role 저장
 */
export async function registerStudent(email, password) {
  const credential = await createUserWithEmailAndPassword(auth, email, password);
  const user = credential.user;

  await setDoc(doc(db, 'users', user.uid), {
    email: user.email,
    role: 'student',
    createdAt: serverTimestamp(),
  });

  return user;
}

/**
 * 로그아웃
 */
export async function signOut() {
  await firebaseSignOut(auth);
}

/**
 * 현재 사용자의 역할 가져오기
 */
export async function getUserRole(uid) {
  const snap = await getDoc(doc(db, 'users', uid));
  if (snap.exists()) {
    return snap.data().role;
  }
  return 'teacher'; // users 컬렉션에 없으면 교사로 간주
}

/**
 * 인증 상태 변경 감지
 */
export function onAuth(callback) {
  return onAuthStateChanged(auth, callback);
}
