// ملف إنجاز بتول أبو مسلم — السكربت المشترك لكل الصفحات

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// 1) قائمة الجوال
const menuBtn = document.getElementById('menu-btn');
const nav = document.getElementById('nav');
if (menuBtn && nav) {
  const setOpen = (open) => {
    nav.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'إغلاق القائمة' : 'فتح القائمة');
  };
  menuBtn.addEventListener('click', () => setOpen(!nav.classList.contains('is-open')));
  nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setOpen(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
}

// 2) ظهور العناصر عند النزول
const revealEls = document.querySelectorAll('.reveal');
if (reduceMotion.matches || !('IntersectionObserver' in window)) {
  revealEls.forEach((el) => el.classList.add('is-visible'));
} else {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  revealEls.forEach((el) => io.observe(el));
}

// 3) عدّاد الأرقام
const counters = document.querySelectorAll('[data-count]');
const runCounter = (el) => {
  const target = Number(el.dataset.count);
  const duration = 1200;
  const start = performance.now();
  const tick = (now) => {
    const p = Math.min((now - start) / duration, 1);
    el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};
if (!reduceMotion.matches && 'IntersectionObserver' in window) {
  const co = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) { runCounter(entry.target); co.unobserve(entry.target); }
    });
  }, { threshold: 0.6 });
  counters.forEach((el) => { el.textContent = '0'; co.observe(el); });
}

// 4) الفلترة: أزرار عليها data-filter داخل .filters[data-target="#id"]
//    والعناصر داخل الهدف عليها data-tags="الأول ..." (الكل = all)
document.querySelectorAll('.filters[data-target]').forEach((group) => {
  const target = document.querySelector(group.dataset.target);
  if (!target) return;
  group.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-filter]');
    if (!btn) return;
    group.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    const f = btn.dataset.filter;
    target.querySelectorAll('[data-tags]').forEach((item) => {
      item.classList.toggle('is-hidden', f !== 'all' && !item.dataset.tags.split(' ').includes(f));
    });
  });
});

// 5) قبل وبعد لأوراق العمل: أزرار عليها data-src تبدّل صورة البطاقة
document.querySelectorAll('.ws-toggle').forEach((toggle) => {
  const img = toggle.closest('.ws').querySelector('.ws-img img');
  toggle.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-src]');
    if (!btn) return;
    toggle.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    img.src = btn.dataset.src;
    img.alt = btn.dataset.alt || img.alt;
  });
});

// 6) تكبير الصور: أي زر عليه class="zoom" وجواته صورة
//    ولعرض أكثر من صفحة: data-gallery="صورة1.jpg|صورة2.jpg"
//    ولتبدأ من صفحة معينة: data-start="1" (العدّ من صفر)
const lightbox = document.createElement('dialog');
lightbox.className = 'lightbox';
lightbox.innerHTML = '<button class="lightbox-close" aria-label="إغلاق">×</button><img alt=""><p></p>' +
  '<div class="lightbox-nav" hidden><button data-step="-1" aria-label="الصفحة السابقة">→</button><span></span><button data-step="1" aria-label="الصفحة التالية">←</button></div>';
document.body.appendChild(lightbox);
const lbImg = lightbox.querySelector('img');
const lbCap = lightbox.querySelector('p');
const lbNav = lightbox.querySelector('.lightbox-nav');
const lbCount = lbNav.querySelector('span');
let gallery = [];
let page = 0;
const showPage = () => {
  lbImg.src = gallery[page];
  lbCount.textContent = `صفحة ${page + 1} من ${gallery.length}`;
};
document.addEventListener('click', (e) => {
  const z = e.target.closest('.zoom');
  if (!z) return;
  const img = z.querySelector('img');
  gallery = z.dataset.gallery ? z.dataset.gallery.split('|') : [img.src];
  page = Number(z.dataset.start || 0);
  lbImg.alt = img.alt;
  lbCap.textContent = z.dataset.caption || img.alt;
  lbNav.hidden = gallery.length < 2;
  showPage();
  lightbox.showModal();
});
lightbox.addEventListener('click', (e) => {
  const step = e.target.closest('[data-step]');
  if (step) {
    page = (page + Number(step.dataset.step) + gallery.length) % gallery.length;
    showPage();
    return;
  }
  if (e.target === lightbox || e.target.closest('.lightbox-close')) lightbox.close();
});
lightbox.addEventListener('keydown', (e) => {
  if (gallery.length < 2) return;
  if (e.key === 'ArrowLeft') { page = (page + 1) % gallery.length; showPage(); }
  if (e.key === 'ArrowRight') { page = (page - 1 + gallery.length) % gallery.length; showPage(); }
});

// 7) نسخ الإيميل (صفحة شكر وتقدير)
const copyBtn = document.getElementById('copy-email');
if (copyBtn) {
  const status = document.getElementById('copy-status');
  copyBtn.addEventListener('click', async () => {
    const email = copyBtn.dataset.email;
    try {
      await navigator.clipboard.writeText(email);
      copyBtn.textContent = 'تم النسخ ✓';
      status.textContent = 'تم نسخ الإيميل، الصقه في تطبيق البريد';
    } catch (err) {
      status.textContent = 'ما زبط النسخ، انسخ الإيميل من هون: ' + email;
    }
    setTimeout(() => { copyBtn.textContent = 'نسخ الإيميل'; status.textContent = email; }, 2500);
  });
}