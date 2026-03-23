// ====== SCROLL PROGRESS BAR ======
const progressBar = document.querySelector('.progress-bar');
const sections = document.querySelectorAll('.board-section, .hero, .final-section');
const dots = document.querySelectorAll('.dice-tracker .dot');

function updateProgress() {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = (scrollTop / docHeight) * 100;
  progressBar.style.width = progress + '%';

  // Update tracker dots
  sections.forEach((sec, i) => {
    if (i >= dots.length) return;
    const rect = sec.getBoundingClientRect();
    const mid = window.innerHeight / 2;
    if (rect.top < mid && rect.bottom > mid) {
      dots[i].classList.add('active');
      dots[i].classList.add('passed');
    } else if (rect.bottom < mid) {
      dots[i].classList.remove('active');
      dots[i].classList.add('passed');
    } else {
      dots[i].classList.remove('active');
    }
  });
}
window.addEventListener('scroll', updateProgress);

// ====== INTERSECTION OBSERVER FOR REVEALS ======
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      // Animate bars
      entry.target.querySelectorAll('.bar-fill').forEach(bar => {
        bar.classList.add('animate');
      });
    }
  });
}, { threshold: 0.15 });

document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

// ====== DICE ROLL BUTTON ======
const diceBtn = document.getElementById('diceBtn');
if (diceBtn) {
  diceBtn.addEventListener('click', () => {
    diceBtn.classList.add('rolling');
    const faces = ['⚀','⚁','⚂','⚃','⚄','⚅'];
    const icon = diceBtn.querySelector('.dice-icon');
    let i = 0;
    const interval = setInterval(() => {
      icon.textContent = faces[Math.floor(Math.random() * 6)];
      i++;
      if (i > 10) {
        clearInterval(interval);
        icon.textContent = '⚅';
        diceBtn.classList.remove('rolling');
        setTimeout(() => {
          document.getElementById('section1').scrollIntoView({ behavior: 'smooth' });
        }, 300);
      }
    }, 80);
  });
}

// ====== DOT NAVIGATION ======
dots.forEach((dot, i) => {
  dot.addEventListener('click', () => {
    sections[i]?.scrollIntoView({ behavior: 'smooth' });
  });
});

// ====== DONUT CHART (Canvas) ======
function drawDonut() {
  const canvas = document.getElementById('donutCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const cx = 130, cy = 130, r = 90, lw = 36;
  const data = [
    { pct: 0.482, color: '#27ae60' },
    { pct: 0.379, color: '#c0392b' },
    { pct: 0.093, color: '#e67e22' },
    { pct: 0.040, color: '#2980b9' },
    { pct: 0.006, color: '#7f8c8d' }
  ];
  let progress = 0;
  const duration = 1200;
  const start = performance.now();

  function frame(now) {
    progress = Math.min((now - start) / duration, 1);
    const ease = 1 - Math.pow(1 - progress, 3);
    ctx.clearRect(0, 0, 260, 260);

    // Background ring
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.03)';
    ctx.lineWidth = lw;
    ctx.stroke();

    // Segments
    let startAngle = -Math.PI / 2;
    data.forEach(seg => {
      const sweep = seg.pct * Math.PI * 2 * ease;
      ctx.beginPath();
      ctx.arc(cx, cy, r, startAngle, startAngle + sweep);
      ctx.strokeStyle = seg.color;
      ctx.lineWidth = lw;
      ctx.lineCap = 'butt';
      ctx.stroke();
      startAngle += seg.pct * Math.PI * 2;
    });

    // Center text
    ctx.fillStyle = '#d4a843';
    ctx.font = '900 28px Cinzel, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('496', cx, cy - 8);
    ctx.fillStyle = 'rgba(240,240,245,0.5)';
    ctx.font = '12px Inter, sans-serif';
    ctx.fillText('membros', cx, cy + 16);

    if (progress < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

const donutObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      drawDonut();
      donutObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.3 });

const donutEl = document.getElementById('donutChart');
if (donutEl) donutObserver.observe(donutEl);

// ====== CONFETTI ON FINAL SECTION ======
function launchConfetti() {
  const colors = ['#d4a843', '#f0d078', '#27ae60', '#2980b9', '#e67e22', '#8e44ad'];
  for (let i = 0; i < 80; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    piece.style.left = Math.random() * 100 + 'vw';
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.width = (Math.random() * 8 + 6) + 'px';
    piece.style.height = (Math.random() * 8 + 6) + 'px';
    piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
    piece.style.animationDuration = (Math.random() * 2 + 2) + 's';
    piece.style.animationDelay = (Math.random() * 1) + 's';
    document.body.appendChild(piece);
    setTimeout(() => piece.remove(), 4000);
  }
}

const finalObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      launchConfetti();
      finalObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

const finalEl = document.getElementById('finalSection');
if (finalEl) finalObserver.observe(finalEl);

// ====== COUNTER ANIMATION ======
function animateCounters() {
  document.querySelectorAll('[data-count]').forEach(el => {
    const target = parseInt(el.dataset.count);
    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    let current = 0;
    const step = target / 40;
    const timer = setInterval(() => {
      current += step;
      if (current >= target) {
        current = target;
        clearInterval(timer);
      }
      el.textContent = prefix + Math.round(current).toLocaleString('pt-BR') + suffix;
    }, 30);
  });
}

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCounters();
      counterObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.3 });

const counterSection = document.getElementById('section1');
if (counterSection) counterObserver.observe(counterSection);

// ====== RADAR CHART (SVG) ======
function drawRadar() {
  const svg = document.getElementById('radarChart');
  if (!svg) return;
  const cx = 170, cy = 170, r = 130;
  const goals = [
    {label:'M1', meta:100, base:15},
    {label:'M2', meta:100, base:0},
    {label:'M3', meta:100, base:10},
    {label:'M5-6', meta:100, base:5},
    {label:'M7', meta:90, base:8},
    {label:'M8', meta:80, base:0},
    {label:'M9', meta:80, base:5},
    {label:'M10', meta:80, base:10},
    {label:'M11-12', meta:80, base:5},
    {label:'M13', meta:80, base:0},
    {label:'M14', meta:80, base:8},
    {label:'M15', meta:80, base:0}
  ];
  const n = goals.length;
  const angleStep = (2 * Math.PI) / n;

  // Grid circles
  [0.25, 0.5, 0.75, 1].forEach(s => {
    const circle = document.createElementNS('http://www.w3.org/2000/svg','circle');
    circle.setAttribute('cx', cx);
    circle.setAttribute('cy', cy);
    circle.setAttribute('r', r * s);
    circle.setAttribute('fill', 'none');
    circle.setAttribute('stroke', 'rgba(240,240,245,0.08)');
    circle.setAttribute('stroke-width', '1');
    svg.appendChild(circle);
  });

  // Meta polygon
  let metaPoints = '', basePoints = '';
  goals.forEach((g, i) => {
    const angle = i * angleStep - Math.PI / 2;
    const mx = cx + (g.meta / 100) * r * Math.cos(angle);
    const my = cy + (g.meta / 100) * r * Math.sin(angle);
    const bx = cx + (g.base / 100) * r * Math.cos(angle);
    const by = cy + (g.base / 100) * r * Math.sin(angle);
    metaPoints += `${mx},${my} `;
    basePoints += `${bx},${by} `;

    // Labels
    const lx = cx + (r + 20) * Math.cos(angle);
    const ly = cy + (r + 20) * Math.sin(angle);
    const text = document.createElementNS('http://www.w3.org/2000/svg','text');
    text.setAttribute('x', lx);
    text.setAttribute('y', ly);
    text.setAttribute('text-anchor', 'middle');
    text.setAttribute('dominant-baseline', 'middle');
    text.setAttribute('fill', 'rgba(240,240,245,0.5)');
    text.setAttribute('font-size', '10');
    text.textContent = g.label;
    svg.appendChild(text);

    // Axis line
    const line = document.createElementNS('http://www.w3.org/2000/svg','line');
    line.setAttribute('x1', cx); line.setAttribute('y1', cy);
    line.setAttribute('x2', cx + r * Math.cos(angle));
    line.setAttribute('y2', cy + r * Math.sin(angle));
    line.setAttribute('stroke', 'rgba(240,240,245,0.06)');
    svg.appendChild(line);
  });

  const metaPoly = document.createElementNS('http://www.w3.org/2000/svg','polygon');
  metaPoly.setAttribute('points', metaPoints.trim());
  metaPoly.setAttribute('fill', 'rgba(41,128,185,0.15)');
  metaPoly.setAttribute('stroke', '#4a9eda');
  metaPoly.setAttribute('stroke-width', '2');
  svg.appendChild(metaPoly);

  const basePoly = document.createElementNS('http://www.w3.org/2000/svg','polygon');
  basePoly.setAttribute('points', basePoints.trim());
  basePoly.setAttribute('fill', 'rgba(192,57,43,0.15)');
  basePoly.setAttribute('stroke', '#c0392b');
  basePoly.setAttribute('stroke-width', '2');
  svg.appendChild(basePoly);

  // Dots
  goals.forEach((g, i) => {
    const angle = i * angleStep - Math.PI / 2;
    [g.meta, g.base].forEach((v, j) => {
      const px = cx + (v / 100) * r * Math.cos(angle);
      const py = cy + (v / 100) * r * Math.sin(angle);
      const dot = document.createElementNS('http://www.w3.org/2000/svg','circle');
      dot.setAttribute('cx', px); dot.setAttribute('cy', py);
      dot.setAttribute('r', '4');
      dot.setAttribute('fill', j === 0 ? '#4a9eda' : '#c0392b');
      svg.appendChild(dot);
    });
  });
}

const radarObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      drawRadar();
      radarObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.2 });

const radarEl = document.getElementById('radarSection');
if (radarEl) radarObserver.observe(radarEl);
