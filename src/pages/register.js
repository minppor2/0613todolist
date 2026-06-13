import { registerStudent } from '../auth.js';
import { navigate } from '../router.js';

export function renderRegister() {
  const app = document.getElementById('app');
  app.innerHTML = `
    <div class="auth-container fade-in">
      <div class="auth-card glass">
        <div class="auth-header">
          <div class="auth-icon">🎓</div>
          <h1>학생 회원가입</h1>
          <p class="auth-subtitle">새로운 계정을 만들어 시작하세요</p>
        </div>

        <form id="register-form" class="auth-form">
          <div class="input-group">
            <label for="reg-email">이메일</label>
            <div class="input-wrapper">
              <span class="input-icon">📧</span>
              <input
                type="email"
                id="reg-email"
                placeholder="student@school.com"
                required
                autocomplete="email"
              />
            </div>
          </div>

          <div class="input-group">
            <label for="reg-password">비밀번호</label>
            <div class="input-wrapper">
              <span class="input-icon">🔑</span>
              <input
                type="password"
                id="reg-password"
                placeholder="6자 이상 입력하세요"
                required
                minlength="6"
                autocomplete="new-password"
              />
            </div>
          </div>

          <div class="input-group">
            <label for="reg-password-confirm">비밀번호 확인</label>
            <div class="input-wrapper">
              <span class="input-icon">🔒</span>
              <input
                type="password"
                id="reg-password-confirm"
                placeholder="비밀번호를 다시 입력하세요"
                required
                minlength="6"
                autocomplete="new-password"
              />
            </div>
          </div>

          <div id="register-error" class="error-message hidden"></div>

          <button type="submit" id="register-submit" class="btn btn-primary">
            <span class="btn-text">회원가입</span>
            <span class="btn-loader hidden"></span>
          </button>
        </form>

        <div class="auth-footer">
          <p>교사이신가요? <a href="#/login" class="link">로그인</a></p>
        </div>
      </div>

      <div class="auth-bg-shapes">
        <div class="shape shape-1"></div>
        <div class="shape shape-2"></div>
        <div class="shape shape-3"></div>
      </div>
    </div>
  `;

  const form = document.getElementById('register-form');
  const errorEl = document.getElementById('register-error');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('reg-email').value;
    const password = document.getElementById('reg-password').value;
    const confirm = document.getElementById('reg-password-confirm').value;
    const submitBtn = document.getElementById('register-submit');

    errorEl.classList.add('hidden');

    if (password !== confirm) {
      errorEl.textContent = '비밀번호가 일치하지 않습니다.';
      errorEl.classList.remove('hidden');
      return;
    }

    submitBtn.classList.add('loading');

    try {
      await registerStudent(email, password);
      navigate('/dashboard');
    } catch (err) {
      let message = '회원가입에 실패했습니다.';
      if (err.code === 'auth/email-already-in-use') message = '이미 사용 중인 이메일입니다.';
      if (err.code === 'auth/weak-password') message = '비밀번호가 너무 약합니다. 6자 이상 입력하세요.';
      if (err.code === 'auth/invalid-email') message = '올바른 이메일 형식이 아닙니다.';
      errorEl.textContent = message;
      errorEl.classList.remove('hidden');
    } finally {
      submitBtn.classList.remove('loading');
    }
  });
}
