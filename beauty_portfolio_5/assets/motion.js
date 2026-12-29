/* Only enhance content which starts below the visible viewport. */
(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.body.classList.add('motion-enabled');
  if (!('IntersectionObserver' in window)) return;
  const reveal = [...document.querySelectorAll('main .section .intro, main .section .project-card, main .section .service, main .section .benefit, main .section .editorial-copy, main .section .editorial-images, main .section .steps, main .section .faq, main .section .booking, main .section .why')]
    .filter(el => !el.closest('.will-reveal'));
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px 6% 0px', threshold: 0.05 });
  reveal.forEach(el => {
    if (el.getBoundingClientRect().top > window.innerHeight + 30) {
      el.classList.add('will-reveal');
      observer.observe(el);
    }
  });
  // Anchor navigation and keyboard focus must never be obstructed by a reveal.
  addEventListener('hashchange', () => {
    const id = decodeURIComponent(location.hash.slice(1));
    const target = document.getElementById(id);
    if (target) {
      target.classList.add('is-visible');
      target.querySelectorAll('.will-reveal').forEach(node => node.classList.add('is-visible'));
    }
  });
})();
