/* ============================================================
   SCRIPT.JS - EduNet Decision Hub
   ============================================================ */

// ---- Navbar scroll effect ----
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  if (window.scrollY > 50) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
});

// ---- Active nav link on scroll ----
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-link');

const observerNav = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinks.forEach(nl => nl.classList.remove('active'));
      const active = document.querySelector(`.nav-link[href="#${entry.target.id}"]`);
      if (active) active.classList.add('active');
    }
  });
}, { rootMargin: '-40% 0px -55% 0px' });

sections.forEach(sec => observerNav.observe(sec));

// ---- Mobile menu ----
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const navLinksEl = document.getElementById('navLinks');

mobileMenuBtn.addEventListener('click', () => {
  const isOpen = navLinksEl.style.display === 'flex';
  navLinksEl.style.display = isOpen ? 'none' : 'flex';
  navLinksEl.style.flexDirection = 'column';
  navLinksEl.style.position = 'absolute';
  navLinksEl.style.top = '68px';
  navLinksEl.style.left = '0';
  navLinksEl.style.right = '0';
  navLinksEl.style.background = 'rgba(10,14,26,0.98)';
  navLinksEl.style.padding = '16px 24px 24px';
  navLinksEl.style.borderBottom = '1px solid rgba(255,255,255,0.08)';
  navLinksEl.style.backdropFilter = 'blur(20px)';
});

// ---- Scroll reveal ----
const revealElements = document.querySelectorAll(
  '.feature-card, .blog-card, .stat-item, .quiz-wrapper, .section-header, .features-cta, .blog-cta'
);

revealElements.forEach(el => el.classList.add('reveal'));

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => {
        entry.target.classList.add('visible');
      }, 80);
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

revealElements.forEach(el => revealObserver.observe(el));

// Stagger for grid children
const staggerGrids = document.querySelectorAll('.features-grid, .blog-grid');
staggerGrids.forEach(grid => {
  const children = grid.querySelectorAll('.feature-card, .blog-card');
  children.forEach((child, i) => {
    child.style.transitionDelay = `${i * 80}ms`;
  });
});

// ---- Scroll down button ----
const scrollDown = document.getElementById('scrollDown');
if (scrollDown) {
  scrollDown.addEventListener('click', () => {
    document.getElementById('features').scrollIntoView({ behavior: 'smooth' });
  });
}

// ---- Quiz / Tool Logic ----
let currentStep = 1;
const totalSteps = 4;
const answers = {};

function selectOption(btn, key, value) {
  // Remove selected from siblings
  const parent = btn.closest('.quiz-options');
  parent.querySelectorAll('.quiz-option').forEach(opt => opt.classList.remove('selected'));
  btn.classList.add('selected');
  answers[key] = value;
}

function updateStepUI() {
  // Update step indicators
  for (let i = 1; i <= totalSteps; i++) {
    const ind = document.getElementById(`step${i}Indicator`);
    if (ind) {
      ind.classList.toggle('active', i <= currentStep);
    }
  }

  // Show/hide steps
  for (let i = 1; i <= totalSteps; i++) {
    const stepEl = document.getElementById(`quizStep${i}`);
    if (stepEl) {
      stepEl.classList.toggle('active', i === currentStep);
    }
  }

  // Back button visibility
  const backBtn = document.getElementById('quizBack');
  if (backBtn) {
    backBtn.style.visibility = currentStep === 1 ? 'hidden' : 'visible';
  }

  // Next button label
  const nextBtn = document.getElementById('quizNext');
  if (nextBtn) {
    nextBtn.textContent = currentStep === totalSteps ? 'Xem Kết Quả ✓' : 'Tiếp Theo →';
  }
}

function nextStep() {
  if (currentStep < totalSteps) {
    currentStep++;
    updateStepUI();
  } else {
    // Show result
    showQuizResult();
  }
}

function prevStep() {
  if (currentStep > 1) {
    currentStep--;
    updateStepUI();
  }
}

function showQuizResult() {
  const quizWrapper = document.getElementById('quizWrapper');
  const schoolType = answers.school || 'tieuhoc';
  const budget = answers.budget || 'b2';

  const schoolLabels = {
    tieuhoc: 'Tiểu Học', thcs: 'THCS', thpt: 'THPT', daihoc: 'Đại Học'
  };
  const budgetLabels = {
    b1: '< 50 Triệu', b2: '50 - 200 Triệu', b3: '200 - 500 Triệu', b4: '> 500 Triệu'
  };

  quizWrapper.innerHTML = `
    <div style="text-align:center; padding: 20px 0;">
      <div style="font-size:56px; margin-bottom:16px;">🎉</div>
      <h3 style="color:#fff; font-size:24px; font-weight:700; margin-bottom:12px;">Phân Tích Hoàn Tất!</h3>
      <p style="color:rgba(255,255,255,0.6); margin-bottom:28px; font-size:15px;">
        Dựa trên thông tin trường <strong style="color:var(--primary)">${schoolLabels[schoolType]}</strong>
        với ngân sách <strong style="color:var(--primary)">${budgetLabels[budget]}</strong>,
        chúng tôi đề xuất giải pháp sau:
      </p>
      <div style="background:rgba(6,182,212,0.1);border:1.5px solid rgba(6,182,212,0.3);border-radius:16px;padding:24px;margin-bottom:28px;text-align:left">
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:14px">
          <span style="font-size:28px">🌐</span>
          <div>
            <div style="color:#fff;font-weight:700;font-size:18px">Gói Mạng LAN Giáo Dục Pro</div>
            <div style="color:var(--primary);font-size:14px;font-weight:600">Phù hợp nhất với trường của bạn</div>
          </div>
        </div>
        <ul style="list-style:none;display:flex;flex-direction:column;gap:10px">
          <li style="color:rgba(255,255,255,0.75);font-size:14px;display:flex;gap:8px"><span style="color:var(--primary)">✓</span> Băng thông 1 Gbps dành riêng cho giáo dục</li>
          <li style="color:rgba(255,255,255,0.75);font-size:14px;display:flex;gap:8px"><span style="color:var(--primary)">✓</span> Hỗ trợ kỹ thuật 24/7</li>
          <li style="color:rgba(255,255,255,0.75);font-size:14px;display:flex;gap:8px"><span style="color:var(--primary)">✓</span> Bảo mật tích hợp, lọc nội dung</li>
          <li style="color:rgba(255,255,255,0.75);font-size:14px;display:flex;gap:8px"><span style="color:var(--primary)">✓</span> Quản lý thiết bị thông minh AI</li>
        </ul>
      </div>
      <div style="display:flex;gap:14px;justify-content:center;flex-wrap:wrap">
        <button onclick="resetQuiz()" style="background:rgba(255,255,255,0.07);border:1.5px solid rgba(255,255,255,0.15);color:rgba(255,255,255,0.7);padding:12px 24px;border-radius:10px;font-size:14px;font-weight:600;cursor:pointer;font-family:inherit">← Làm Lại</button>
        <button style="background:linear-gradient(135deg,#06b6d4,#8b5cf6);border:none;color:#fff;padding:12px 28px;border-radius:10px;font-size:14px;font-weight:700;cursor:pointer;font-family:inherit">Nhận Tư Vấn Miễn Phí →</button>
      </div>
    </div>
  `;
}

function resetQuiz() {
  currentStep = 1;
  Object.keys(answers).forEach(k => delete answers[k]);
  // Re-render quiz
  location.reload();
}

// ---- Animated counter for hero stats ----
function animateCounters() {
  const counters = document.querySelectorAll('.stat-num');
  counters.forEach(counter => {
    const text = counter.textContent;
    const num = parseFloat(text.replace(/[^0-9.]/g, ''));
    const suffix = text.replace(/[0-9.]/g, '');
    if (isNaN(num)) return;

    let start = 0;
    const duration = 1800;
    const step = (timestamp) => {
      if (!start) start = timestamp;
      const progress = Math.min((timestamp - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      const current = eased * num;
      counter.textContent = (num % 1 !== 0 ? current.toFixed(1) : Math.floor(current)) + suffix;
      if (progress < 1) requestAnimationFrame(step);
      else counter.textContent = text;
    };
    requestAnimationFrame(step);
  });
}

const heroStatsEl = document.querySelector('.hero-stats');
if (heroStatsEl) {
  const statsObserver = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
      animateCounters();
      statsObserver.disconnect();
    }
  }, { threshold: 0.5 });
  statsObserver.observe(heroStatsEl);
}

// ---- Newsletter form ----
const newsletterBtn = document.getElementById('newsletterBtn');
const emailInput = document.getElementById('emailInput');

if (newsletterBtn) {
  newsletterBtn.addEventListener('click', () => {
    const email = emailInput.value.trim();
    if (email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newsletterBtn.textContent = '✓ Đã Đăng Ký!';
      newsletterBtn.style.background = 'linear-gradient(135deg, #10b981, #059669)';
      emailInput.value = '';
      setTimeout(() => {
        newsletterBtn.textContent = 'Đăng Ký →';
        newsletterBtn.style.background = '';
      }, 3000);
    } else {
      emailInput.style.outline = '1.5px solid #ef4444';
      setTimeout(() => emailInput.style.outline = '', 1500);
    }
  });
}

// ---- Smooth scroll for all anchor links ----
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      // Close mobile menu if open
      if (window.innerWidth <= 768) {
        navLinksEl.style.display = 'none';
      }
    }
  });
});

// ---- Particle dots animation in hero ----
(function createParticles() {
  const container = document.getElementById('particles');
  if (!container) return;
  
  for (let i = 0; i < 40; i++) {
    const dot = document.createElement('div');
    const size = Math.random() * 3 + 1;
    const x = Math.random() * 100;
    const y = Math.random() * 100;
    const delay = Math.random() * 8;
    const dur = Math.random() * 6 + 6;
    const opacity = Math.random() * 0.4 + 0.1;
    
    Object.assign(dot.style, {
      position: 'absolute',
      left: x + '%',
      top: y + '%',
      width: size + 'px',
      height: size + 'px',
      background: Math.random() > 0.5 ? '#06b6d4' : '#8b5cf6',
      borderRadius: '50%',
      opacity: opacity,
      animation: `particleFloat ${dur}s ${delay}s ease-in-out infinite`,
      pointerEvents: 'none'
    });
    
    container.appendChild(dot);
  }

  // Inject particle animation keyframes
  const style = document.createElement('style');
  style.textContent = `
    @keyframes particleFloat {
      0%, 100% { transform: translate(0, 0) scale(1); opacity: var(--op, 0.2); }
      33% { transform: translate(${Math.random() * 20 - 10}px, ${-Math.random() * 30 - 10}px) scale(1.2); }
      66% { transform: translate(${Math.random() * 20 - 10}px, ${Math.random() * 20}px) scale(0.8); }
    }
  `;
  document.head.appendChild(style);
})();

// ---- View More Blog Posts ----
const viewMoreBtn = document.getElementById('viewMoreBtn');
if (viewMoreBtn) {
  viewMoreBtn.addEventListener('click', () => {
    viewMoreBtn.textContent = 'Đang tải...';
    setTimeout(() => {
      viewMoreBtn.textContent = 'Đã hiển thị tất cả bài viết ✓';
      viewMoreBtn.disabled = true;
      viewMoreBtn.style.opacity = '0.5';
      viewMoreBtn.style.cursor = 'default';
    }, 1000);
  });
}
