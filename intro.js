(() => {
  const gesture = document.querySelector('.page-home .eixo-intro');
  if (!gesture) return;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const sessionKey = 'gdf-eixo-intro-v2';
  if (location.hash || motion.matches) { gesture.remove(); return; }
  try {
    if (sessionStorage.getItem(sessionKey) === '1') { gesture.remove(); return; }
    sessionStorage.setItem(sessionKey, '1');
  } catch {
    // A abertura também funciona quando o navegador não permite armazenamento.
  }
  const events = new AbortController();
  let safety;
  const finish = () => {
    clearTimeout(safety);
    events.abort();
    gesture.remove();
  };
  gesture.addEventListener('animationend', event => {
    if (event.target === gesture && event.animationName === 'eixo-reveal') finish();
  }, { signal: events.signal });
  // Uma interação revela imediatamente o destino disponível sob a camada.
  for (const type of ['pointerdown', 'keydown', 'wheel', 'touchstart', 'hashchange', 'pagehide']) {
    window.addEventListener(type, finish, { once: true, passive: true, capture: true, signal: events.signal });
  }
  motion.addEventListener('change', finish, { once: true, signal: events.signal });
  safety = window.setTimeout(finish, 1800);
  gesture.hidden = false;
  gesture.classList.add('is-running');
})();


