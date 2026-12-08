(() => {
  const gesture = document.querySelector('.page-home .horizon-gesture');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!gesture || location.hash || motion.matches) return;

  const sessionKey = 'norus.horizonte.abertura.v1';
  try {
    if (sessionStorage.getItem(sessionKey) === '1') return;
    sessionStorage.setItem(sessionKey, '1');
  } catch {
    // A indisponibilidade de armazenamento mantém a página e o gesto funcionais.
  }

  gesture.hidden = false;
  gesture.classList.add('is-running');
  const finish = () => { gesture.hidden = true; };
  gesture.addEventListener('animationend', event => {
    if (event.animationName === 'horizon-advance') finish();
  });
  window.setTimeout(finish, 800);
  motion.addEventListener('change', event => {
    if (event.matches) finish();
  }, { once: true });
})();
