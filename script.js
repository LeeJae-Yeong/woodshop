// 헤더: 첫 화면을 지나면 배경이 생깁니다
const header = document.querySelector('[data-header]');
const hero = document.querySelector('.hero');
const setHeader = () => {
  const limit = hero ? hero.offsetHeight - 80 : 40;
  header.classList.toggle('is-solid', window.scrollY > limit);
};
setHeader();
window.addEventListener('scroll', setHeader, { passive: true });

// 모바일 메뉴
const toggle = document.querySelector('.menu-toggle');
const menu = document.getElementById('nav-menu');
const setMenu = (open) => {
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
  menu.classList.toggle('is-open', open);
  header.classList.toggle('menu-open', open);
};
toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

// 스크롤하면 부드럽게 나타나기
const reveals = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  // 같은 줄에 있는 요소들은 조금씩 시차를 두고 나타납니다
  document.querySelectorAll('.pillars, .gallery, .steps, .hero-inner').forEach((group) => {
    group.querySelectorAll('.reveal').forEach((el, i) => el.style.setProperty('--d', `${(i % 3) * 0.12}s`));
  });
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  reveals.forEach((el) => io.observe(el));
} else {
  reveals.forEach((el) => el.classList.add('is-visible'));
}

// 작품 갤러리 분류 필터
const filters = document.querySelectorAll('.filter');
const gallery = document.querySelector('.gallery');
const works = document.querySelectorAll('.work');
gallery.classList.add('is-all');

filters.forEach((btn) => {
  btn.addEventListener('click', () => {
    const cat = btn.dataset.cat;
    filters.forEach((b) => {
      const on = b === btn;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    gallery.classList.toggle('is-all', cat === 'all');
    works.forEach((w) => {
      const show = cat === 'all' || w.dataset.cat === cat;
      w.hidden = !show;
      w.classList.add('is-visible');
      w.classList.remove('is-shown');
      if (show) { void w.offsetWidth; w.classList.add('is-shown'); }
    });
  });
});

// 작품 크게 보기
const lightbox = document.querySelector('.lightbox');
if (lightbox && typeof lightbox.showModal === 'function') {
  const lbImg = lightbox.querySelector('img');
  const lbCap = lightbox.querySelector('figcaption');
  document.querySelectorAll('.work-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const img = btn.querySelector('img');
      lbImg.src = img.currentSrc || img.src;
      lbImg.alt = img.alt;
      lbCap.textContent = btn.querySelector('.work-title').textContent;
      lightbox.showModal();
    });
  });
  lightbox.querySelector('.lightbox-close').addEventListener('click', () => lightbox.close());
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) lightbox.close(); });
}

// 문의 양식: 페이지 이동 없이 전송하고 결과를 보여 줍니다
const form = document.querySelector('.form');
const status = document.querySelector('.form-status');

// 입력 검사 규칙: 비어 있거나 형식이 틀리면 해당 문구를 칸 아래에 보여 줍니다
const rules = {
  name: (v) => (v ? '' : '이름을 입력해 주세요.'),
  phone: (v) => {
    if (!v) return '연락처를 입력해 주세요.';
    const digits = v.replace(/[\s-]/g, '');
    return /^0\d{8,10}$/.test(digits) ? '' : '연락처를 정확히 입력해 주세요. (예: 010-1234-5678)';
  },
  email: (v) => (!v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : '이메일 주소 형식이 올바르지 않습니다.'),
  message: (v) => (v ? '' : '문의 내용을 입력해 주세요.'),
};

function showError(field, msg) {
  let err = document.getElementById(`err-${field.name}`);
  if (!err) {
    err = document.createElement('p');
    err.id = `err-${field.name}`;
    err.className = 'field-error';
    field.insertAdjacentElement('afterend', err);
    field.setAttribute('aria-describedby', err.id);
  }
  err.textContent = msg;
  field.setAttribute('aria-invalid', msg ? 'true' : 'false');
}

function validateField(field) {
  const msg = rules[field.name](field.value.trim());
  showError(field, msg);
  return !msg;
}

if (form) {
  Object.keys(rules).forEach((name) => {
    const field = form.elements[name];
    // 한 번 오류가 난 칸은 고치는 즉시 문구가 사라집니다
    field.addEventListener('input', () => {
      if (field.getAttribute('aria-invalid') === 'true') validateField(field);
    });
    field.addEventListener('blur', () => {
      if (field.value.trim()) validateField(field);
    });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const invalid = Object.keys(rules)
      .map((name) => form.elements[name])
      .filter((field) => !validateField(field));
    if (invalid.length) {
      status.textContent = '';
      invalid[0].focus();
      return;
    }
    if (form.action.includes('YOUR_FORM_ID')) {
      status.textContent = '아직 문의 양식이 연결되지 않았습니다. 전화나 인스타그램으로 문의해 주세요.';
      return;
    }
    const button = form.querySelector('button[type=submit]');
    button.disabled = true;
    status.textContent = '보내는 중…';
    try {
      const res = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) throw new Error();
      form.reset();
      status.textContent = '문의가 접수되었습니다. 확인 후 연락드리겠습니다.';
    } catch {
      status.textContent = '전송에 실패했습니다. 잠시 후 다시 시도하거나 전화로 문의해 주세요.';
    } finally {
      button.disabled = false;
    }
  });
}

// 푸터 연도
const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();
