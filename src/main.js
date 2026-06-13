import './styles/main.css';
import { route, startRouter, navigate } from './router.js';
import { onAuth } from './auth.js';
import { renderLogin } from './pages/login.js';
import { renderRegister } from './pages/register.js';
import { renderDashboard } from './pages/dashboard.js';

// 라우트 등록
route('/login', renderLogin);
route('/register', renderRegister);
route('/dashboard', renderDashboard);

// 인증 상태 감지 → 자동 리다이렉트
onAuth((user) => {
  const hash = window.location.hash.slice(1);
  if (user) {
    // 로그인 상태인데 인증 페이지에 있으면 대시보드로
    if (!hash || hash === '/login' || hash === '/register') {
      navigate('/dashboard');
    }
  } else {
    // 비로그인 상태인데 대시보드에 있으면 로그인으로
    if (hash === '/dashboard') {
      navigate('/login');
    }
  }
});

// 라우터 시작
startRouter();
