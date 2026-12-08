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
  header.classList.remove('menu-open');
  toggle.setAttribute('aria-expanded', 'false');
  if (returnFocus) toggle.focus();
}
if (toggle && menu) {
  toggle.hidden = false;
  header.classList.add('menu-ready');
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(open));
    header.classList.toggle('menu-open', open);
  });
  header.addEventListener('keydown', event => {
    if (event.key === 'Escape' && header.classList.contains('menu-open')) closeMenu(true);
  });
  menu.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link || !mobile.matches) return;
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
const sectionLinks = [...document.querySelectorAll('.site-header nav a')].filter(link => new URL(link.href).pathname === location.pathname);
let frame;
function updateNavigation() {
  frame = undefined;
  const line = header.offsetHeight + window.innerHeight * .22;
  const current = sectionLinks.findLast(link => {
    const target = document.getElementById(link.hash.slice(1));
    return target && target.getBoundingClientRect().top <= line;
  });
  for (const link of sectionLinks) {
    if (link === current) link.setAttribute('aria-current', 'location');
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
  video.addEventListener('play', () => {
    for (const other of videos) if (other !== video) other.pause();
  });
}
window.addEventListener('pagehide', () => videos.forEach(video => video.pause()));
