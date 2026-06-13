import { db } from './firebase.js';
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';

const todosRef = collection(db, 'todos');

/**
 * 할 일 추가
 */
export async function addTodo(uid, title) {
  return addDoc(todosRef, {
    uid,
    title,
    completed: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

/**
 * 할 일 목록 실시간 구독
 */
export function subscribeTodos(uid, callback) {
  const q = query(
    todosRef,
    where('uid', '==', uid),
    orderBy('createdAt', 'desc')
  );

  return onSnapshot(q, (snapshot) => {
    const todos = snapshot.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    }));
    callback(todos);
  });
}

/**
 * 완료 상태 토글
 */
export async function toggleTodo(id, completed) {
  return updateDoc(doc(db, 'todos', id), {
    completed: !completed,
    updatedAt: serverTimestamp(),
  });
}

/**
 * 할 일 제목 수정
 */
export async function updateTodoTitle(id, title) {
  return updateDoc(doc(db, 'todos', id), {
    title,
    updatedAt: serverTimestamp(),
  });
}

/**
 * 할 일 삭제
 */
export async function deleteTodo(id) {
  return deleteDoc(doc(db, 'todos', id));
}
