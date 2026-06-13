import { loginTeacher } from '../auth.js';
import { navigate } from '../router.js';

export function renderLogin() {
  const app = document.getElementById('app');
  app.innerHTML = `
    <div class="auth-container fade-in">
      <div class="auth-card glass">
        <div class="auth-header">
          <div class="auth-icon">🔐</div>
          <h1>교사 로그인</h1>
          <p class="auth-subtitle">등록된 교사 계정으로 로그인하세요</p>
        </div>

        <form id="login-form" class="auth-form">
          <div class="input-group">
            <label for="login-email">이메일</label>
            <div class="input-wrapper">
              <span class="input-icon">📧</span>
              <input
                type="email"
                id="login-email"
                placeholder="teacher@school.com"
                required
                autocomplete="email"
              />
            </div>
          </div>

          <div class="input-group">
            <label for="login-password">비밀번호</label>
            <div class="input-wrapper">
              <span class="input-icon">🔑</span>
              <input
                type="password"
                id="login-password"
                placeholder="비밀번호를 입력하세요"
                required
                autocomplete="current-password"
              />
            </div>
          </div>

          <div id="login-error" class="error-message hidden"></div>

          <button type="submit" id="login-submit" class="btn btn-primary">
            <span class="btn-text">로그인</span>
            <span class="btn-loader hidden"></span>
          </button>
        </form>

        <div class="auth-footer">
          <p>학생이신가요? <a href="#/register" class="link">회원가입</a></p>
        </div>
      </div>

      <div class="auth-bg-shapes">
        <div class="shape shape-1"></div>
        <div class="shape shape-2"></div>
        <div class="shape shape-3"></div>
      </div>
    </div>
  `;

  const form = document.getElementById('login-form');
  const errorEl = document.getElementById('login-error');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    const submitBtn = document.getElementById('login-submit');

    submitBtn.classList.add('loading');
    errorEl.classList.add('hidden');

    try {
      await loginTeacher(email, password);
      navigate('/dashboard');
    } catch (err) {
      let message = '로그인에 실패했습니다.';
      if (err.code === 'auth/user-not-found') message = '등록되지 않은 이메일입니다.';
      if (err.code === 'auth/wrong-password') message = '비밀번호가 일치하지 않습니다.';
      if (err.code === 'auth/invalid-credential') message = '이메일 또는 비밀번호가 올바르지 않습니다.';
      errorEl.textContent = message;
      errorEl.classList.remove('hidden');
    } finally {
      submitBtn.classList.remove('loading');
    }
  });
}
