// ═══════════════════════════════════════
// SLIDE CONTROLLER
// ═══════════════════════════════════════
const slides = document.querySelectorAll('.slide');
const totalSlides = slides.length;
let current = 0;
let animating = false;
const params = new URLSearchParams(window.location.search);
const forcedSlide = params.get('slide');
const isCaptureMode = params.get('capture') === '1';

// Build dots
const dotsContainer = document.getElementById('dots');
slides.forEach((_, i) => {
  const d = document.createElement('button');
  d.className = 'dot-item' + (i === 0 ? ' active' : '');
  d.onclick = () => goTo(i);
  dotsContainer.appendChild(d);
});

function updateDots(idx) {
  document.querySelectorAll('.dot-item').forEach((d, i) => {
    d.classList.toggle('active', i === idx);
  });
  document.getElementById('counter').textContent = `${idx + 1} / ${totalSlides}`;
  document.getElementById('prev-btn').disabled = idx === 0;
  document.getElementById('next-btn').disabled = idx === totalSlides - 1;
  if (idx === totalSlides - 1) {
    document.getElementById('next-btn').textContent = '🎉 完结';
  } else {
    document.getElementById('next-btn').textContent = '下一页 →';
  }
}

function goTo(idx) {
  if (animating || idx === current) return;
  animating = true;

  const prev = slides[current];
  const next = slides[idx];

  prev.classList.remove('active');
  prev.classList.add('exit');

  setTimeout(() => {
    prev.classList.remove('exit');
    next.classList.add('active');
    current = idx;
    updateDots(current);
    triggerSlideAnimations(current);
    animating = false;
  }, 400);
}

function changeSlide(dir) {
  const target = Math.max(0, Math.min(totalSlides - 1, current + dir));
  goTo(target);
}

// Keyboard navigation
document.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === ' ') {
    e.preventDefault(); changeSlide(1);
  } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
    e.preventDefault(); changeSlide(-1);
  }
});

// Touch/swipe support
let touchX = 0;
document.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; });
document.addEventListener('touchend', (e) => {
  const dx = touchX - e.changedTouches[0].clientX;
  if (Math.abs(dx) > 60) changeSlide(dx > 0 ? 1 : -1);
});

// ═══════════════════════════════════════
// SLIDE-SPECIFIC ANIMATIONS
// ═══════════════════════════════════════
function triggerSlideAnimations(idx) {
  if (isCaptureMode) return;
  if (idx === 1) animateChat();
  if (idx === 2) animateRules();
  if (idx === 3) animateMdPreview();
  if (idx === 10) animateSummary();
}

// Slide 1: Chat typing animation
function animateChat() {
  const typing = document.getElementById('typing');
  const resp = document.getElementById('ai-resp');
  if (!typing || !resp) return;
  typing.style.display = 'flex';
  resp.classList.add('hidden');
  setTimeout(() => {
    typing.style.display = 'none';
    resp.classList.remove('hidden');
  }, 2200);
}

// Slide 2: Rules stagger
function animateRules() {
  const cards = document.querySelectorAll('#slide-2 .effect-card');
  cards.forEach((c, i) => {
    c.style.opacity = '0';
    c.style.transform = 'translateX(-20px)';
    setTimeout(() => {
      c.style.transition = 'opacity 0.4s, transform 0.4s';
      c.style.opacity = '1';
      c.style.transform = 'translateX(0)';
    }, i * 120 + 200);
  });

  const lines = document.querySelectorAll('#slide-2 .code-line');
  lines.forEach((l, i) => {
    l.style.opacity = '0';
    setTimeout(() => {
      l.style.transition = 'opacity 0.3s';
      l.style.opacity = '1';
    }, i * 100);
  });
}

// Slide 3: MD lines stagger
function animateMdPreview() {
  const lines = document.querySelectorAll('#slide-3 .md-line');
  lines.forEach((l, i) => {
    l.style.opacity = '0';
    l.style.transform = 'translateX(-10px)';
    setTimeout(() => {
      l.style.transition = 'opacity 0.35s, transform 0.35s';
      l.style.opacity = '1';
      l.style.transform = 'translateX(0)';
    }, i * 90 + 150);
  });
}

// Slide 7: Summary items stagger
function animateSummary() {
  const items = document.querySelectorAll('#slide-10 .ss-item');
  items.forEach((item, i) => {
    item.style.opacity = '0';
    item.style.transform = 'translateY(20px)';
    setTimeout(() => {
      item.style.transition = 'opacity 0.5s, transform 0.5s';
      item.style.opacity = '1';
      item.style.transform = 'translateY(0)';
    }, i * 100 + 100);
  });
}

function setSlideInstantly(idx) {
  const safeIdx = Math.max(0, Math.min(totalSlides - 1, idx));
  slides.forEach((slide, i) => {
    slide.classList.remove('active', 'exit');
    if (i === safeIdx) slide.classList.add('active');
  });
  current = safeIdx;
  updateDots(current);
}

// ═══════════════════════════════════════
// INITIAL STATE
// ═══════════════════════════════════════
updateDots(0);

if (forcedSlide !== null && /^\d+$/.test(forcedSlide)) {
  setSlideInstantly(Number(forcedSlide));
}

if (isCaptureMode) {
  document.body.classList.add('capture-mode');
}

// Animate workflow nodes on slide 4 hover
document.querySelectorAll('#slide-4 .wf-node').forEach((node, i) => {
  node.style.animationDelay = `${i * 0.15}s`;
});

// Progress bar subtle effect
const style = document.createElement('style');
style.textContent = `
  .slide.active .step-badge { animation: fadeUp 0.5s 0.1s both; }
  .slide.active .slide-title { animation: fadeUp 0.6s 0.2s both; }
  .slide.active .slide-desc  { animation: fadeUp 0.6s 0.3s both; }
  .slide.active .feature-item { animation: fadeUp 0.5s calc(0.35s + var(--i, 0) * 0.1s) both; }
`;
document.head.appendChild(style);

document.querySelectorAll('.feature-item').forEach((el, i) => {
  el.style.setProperty('--i', i);
});
