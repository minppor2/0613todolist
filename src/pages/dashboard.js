import { auth } from '../firebase.js';
import { signOut, getUserRole } from '../auth.js';
import { addTodo, subscribeTodos, toggleTodo, updateTodoTitle, deleteTodo } from '../todo.js';
import { navigate } from '../router.js';

export function renderDashboard() {
  const user = auth.currentUser;
  if (!user) {
    navigate('/login');
    return;
  }

  const app = document.getElementById('app');
  app.innerHTML = `
    <div class="dashboard-container fade-in">
      <!-- Header -->
      <header class="dashboard-header glass">
        <div class="header-left">
          <h1>📋 할 일 관리</h1>
          <span id="user-role-badge" class="role-badge"></span>
        </div>
        <div class="header-right">
          <span class="user-email">${user.email}</span>
          <button id="logout-btn" class="btn btn-ghost">
            <span>로그아웃</span>
          </button>
        </div>
      </header>

      <!-- Stats -->
      <div class="stats-row">
        <div class="stat-card glass">
          <div class="stat-icon">📝</div>
          <div class="stat-info">
            <span class="stat-value" id="stat-total">0</span>
            <span class="stat-label">전체</span>
          </div>
        </div>
        <div class="stat-card glass">
          <div class="stat-icon">✅</div>
          <div class="stat-info">
            <span class="stat-value" id="stat-done">0</span>
            <span class="stat-label">완료</span>
          </div>
        </div>
        <div class="stat-card glass">
          <div class="stat-icon">⏳</div>
          <div class="stat-info">
            <span class="stat-value" id="stat-pending">0</span>
            <span class="stat-label">진행 중</span>
          </div>
        </div>
      </div>

      <!-- Add Todo -->
      <div class="add-todo-section glass">
        <form id="add-todo-form" class="add-todo-form">
          <div class="input-wrapper add-todo-input">
            <span class="input-icon">➕</span>
            <input
              type="text"
              id="todo-input"
              placeholder="새로운 할 일을 입력하세요..."
              required
              maxlength="200"
              autocomplete="off"
            />
          </div>
          <button type="submit" class="btn btn-primary btn-add">추가</button>
        </form>
      </div>

      <!-- Filter -->
      <div class="filter-bar">
        <button class="filter-btn active" data-filter="all">전체</button>
        <button class="filter-btn" data-filter="pending">진행 중</button>
        <button class="filter-btn" data-filter="done">완료</button>
      </div>

      <!-- Todo List -->
      <div id="todo-list" class="todo-list">
        <div class="loading-state">
          <div class="spinner"></div>
          <p>할 일을 불러오는 중...</p>
        </div>
      </div>

      <!-- Empty State -->
      <div id="empty-state" class="empty-state hidden">
        <div class="empty-icon">🎉</div>
        <p>아직 할 일이 없습니다</p>
        <span>위에서 새로운 할 일을 추가해보세요!</span>
      </div>
    </div>
  `;

  let allTodos = [];
  let currentFilter = 'all';

  // 역할 배지 표시
  getUserRole(user.uid).then((role) => {
    const badge = document.getElementById('user-role-badge');
    if (role === 'teacher') {
      badge.textContent = '👨‍🏫 교사';
      badge.classList.add('role-teacher');
    } else {
      badge.textContent = '🎒 학생';
      badge.classList.add('role-student');
    }
  });

  // 로그아웃
  document.getElementById('logout-btn').addEventListener('click', async () => {
    await signOut();
    navigate('/login');
  });

  // 할 일 추가
  const addForm = document.getElementById('add-todo-form');
  addForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = document.getElementById('todo-input');
    const title = input.value.trim();
    if (!title) return;

    try {
      await addTodo(user.uid, title);
      input.value = '';
      input.focus();
    } catch (err) {
      console.error('할 일 추가 실패:', err);
    }
  });

  // 필터 버튼
  document.querySelectorAll('.filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.dataset.filter;
      renderTodos();
    });
  });

  // 할 일 렌더링
  function renderTodos() {
    const listEl = document.getElementById('todo-list');
    const emptyEl = document.getElementById('empty-state');

    let filtered = allTodos;
    if (currentFilter === 'pending') filtered = allTodos.filter((t) => !t.completed);
    if (currentFilter === 'done') filtered = allTodos.filter((t) => t.completed);

    // 통계 업데이트
    const total = allTodos.length;
    const done = allTodos.filter((t) => t.completed).length;
    document.getElementById('stat-total').textContent = total;
    document.getElementById('stat-done').textContent = done;
    document.getElementById('stat-pending').textContent = total - done;

    if (filtered.length === 0) {
      listEl.innerHTML = '';
      emptyEl.classList.remove('hidden');
      return;
    }

    emptyEl.classList.add('hidden');
    listEl.innerHTML = filtered
      .map(
        (todo) => `
      <div class="todo-item glass ${todo.completed ? 'completed' : ''}" data-id="${todo.id}">
        <button class="todo-check" data-action="toggle" data-id="${todo.id}" data-completed="${todo.completed}">
          <span class="check-icon">${todo.completed ? '✅' : '⬜'}</span>
        </button>
        <span class="todo-title" data-action="edit" data-id="${todo.id}">${escapeHtml(todo.title)}</span>
        <div class="todo-actions">
          <button class="btn-icon btn-edit" data-action="edit" data-id="${todo.id}" title="수정">✏️</button>
          <button class="btn-icon btn-delete" data-action="delete" data-id="${todo.id}" title="삭제">🗑️</button>
        </div>
      </div>
    `
      )
      .join('');
  }

  // 이벤트 위임 (할 일 항목 클릭)
  document.getElementById('todo-list').addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;

    const action = btn.dataset.action;
    const id = btn.dataset.id;

    if (action === 'toggle') {
      const completed = btn.dataset.completed === 'true';
      await toggleTodo(id, completed);
    }

    if (action === 'delete') {
      if (confirm('정말 삭제하시겠습니까?')) {
        await deleteTodo(id);
      }
    }

    if (action === 'edit') {
      const todo = allTodos.find((t) => t.id === id);
      if (!todo) return;
      const newTitle = prompt('할 일 수정:', todo.title);
      if (newTitle !== null && newTitle.trim() !== '') {
        await updateTodoTitle(id, newTitle.trim());
      }
    }
  });

  // Firestore 실시간 구독
  const unsubscribe = subscribeTodos(user.uid, (todos) => {
    allTodos = todos;
    renderTodos();
  });

  // cleanup 함수 반환 (라우터가 페이지 전환 시 호출)
  return () => {
    unsubscribe();
  };
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
