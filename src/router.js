/**
 * 해시 기반 SPA 라우터
 */
const routes = {};
let currentCleanup = null;

export function route(path, handler) {
  routes[path] = handler;
}

export function navigate(path) {
  window.location.hash = path;
}

export function startRouter() {
  const resolve = () => {
    const hash = window.location.hash.slice(1) || '/login';
    const handler = routes[hash];

    // 이전 페이지 cleanup
    if (currentCleanup && typeof currentCleanup === 'function') {
      currentCleanup();
      currentCleanup = null;
    }

    if (handler) {
      currentCleanup = handler();
    }
  };

  window.addEventListener('hashchange', resolve);
  resolve();
}
