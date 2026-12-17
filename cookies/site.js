const header = document.querySelector('.site-header');
const toggle = header?.querySelector('.menu-toggle');
const menu = header?.querySelector('nav');
const mobile = window.matchMedia('(max-width: 70rem)');
const motion = window.matchMedia('(prefers-reduced-motion: reduce)');

if ('ResizeObserver' in window && header) {
  new ResizeObserver(() => {
    document.documentElement.style.setProperty('--sticky-offset', `${header.offsetHeight}px`);
  }).observe(header);
}

function closeMenu(returnFocus = false) {
  if (!header.classList.contains('menu-open')) return;
  header.classList.remove('menu-open');
  toggle.setAttribute('aria-expanded', 'false');
  // A âncora nativa precisa da altura da barra já no mesmo quadro.
  document.documentElement.style.setProperty('--sticky-offset', `${header.offsetHeight}px`);
  if (returnFocus) toggle.focus();
}
if (toggle && menu) {
  toggle.hidden = false;
  header.classList.add('menu-ready');
  toggle.addEventListener('click', () => {
    if (header.classList.contains('menu-open')) return closeMenu();
    toggle.setAttribute('aria-expanded', 'true');
    header.classList.add('menu-open');
    menu.scrollTop = 0;
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeMenu(true);
  });
  document.addEventListener('focusin', event => {
    if (!header.contains(event.target)) closeMenu();
  });
  header.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link || !mobile.matches || event.ctrlKey || event.metaKey || event.shiftKey) return;
    closeMenu();
    const url = new URL(link.href);
    if (url.pathname === location.pathname && url.hash) {
      const target = document.getElementById(url.hash.slice(1));
      target?.setAttribute('tabindex', '-1');
      target?.focus({ preventScroll: true });
    }
  });
  document.addEventListener('click', event => {
    if (!header.contains(event.target)) closeMenu();
  });
  mobile.addEventListener('change', () => closeMenu());
}
// Os links compartilhados antes da divisão por área ainda abrem o plano imobiliário.
// Sem script, a própria linha de preço no índice já aponta para o plano.
const realEstateLink = document.querySelector('.catalog-hub #imobiliario .catalog-link');
if (realEstateLink) {
  function openPreviousPlan() {
    const id = location.hash.slice(1);
    const plan = document.getElementById(id.replace(/^titulo-/, ''));
    if (plan?.matches('.catalog-prices a[id]')) location.replace(plan.href);
    else if (id === 'titulo-planos' || id === 'titulo-experiencia') location.replace(realEstateLink.href + location.hash);
  }
  window.addEventListener('hashchange', openPreviousPlan);
  if (location.hash) openPreviousPlan();
}

const sectionLinks = [...document.querySelectorAll('.site-header nav a')].map(link => {
  const id = link.dataset.section || (link.pathname === location.pathname && link.hash.slice(1));
  return { link, target: id && document.getElementById(id) };
}).filter(item => item.target);
let frame;
function updateNavigation() {
  frame = undefined;
  const line = header.offsetHeight + window.innerHeight * .22;
  const current = sectionLinks.findLast(({ target }) => target.getBoundingClientRect().top <= line);
  for (const { link } of sectionLinks) {
    if (link === current?.link) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
function requestUpdate() { if (frame === undefined) frame = requestAnimationFrame(updateNavigation); }
window.addEventListener('scroll', requestUpdate, { passive: true });
window.addEventListener('resize', requestUpdate);
window.addEventListener('hashchange', requestUpdate);
requestUpdate();

if ('IntersectionObserver' in window && !motion.matches) {
  const target = document.querySelector(':target');
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      if (motion.matches || entry.target.contains(target)) continue;
      entry.target.animate([
        { opacity: .55, transform: 'translateY(18px)' },
        { opacity: 1, transform: 'translateY(0)' },
      ], { duration: 540, easing: 'cubic-bezier(.2,.7,.3,1)' });
    }
  }, { rootMargin: '0px 0px -6% 0px' });
  document.querySelectorAll('[data-reveal]').forEach(element => observer.observe(element));
}
motion.addEventListener('change', event => {
  if (event.matches) document.getAnimations().forEach(animation => animation.cancel());
});

const videos = [...document.querySelectorAll('video')];
for (const video of videos) {
  const control = video.closest('.video-player')?.querySelector('.caption-toggle');
  const captions = video.querySelector('track[kind="captions"]')?.track;
  if (control && captions) {
    const updateCaptions = () => {
      control.setAttribute('aria-pressed', String(captions.mode === 'showing'));
    };
    video.textTracks.addEventListener('change', updateCaptions);
    control.addEventListener('click', () => {
      captions.mode = captions.mode === 'showing' ? 'disabled' : 'showing';
      updateCaptions();
    });
    updateCaptions();
    control.hidden = false;
  }
  video.addEventListener('play', () => {
    for (const other of videos) if (other !== video) other.pause();
  });
}
window.addEventListener('pagehide', () => videos.forEach(video => video.pause()));
