// 작품 갤러리 분류 필터
const filters = document.querySelectorAll('.filter');
const works = document.querySelectorAll('.work');

filters.forEach((btn) => {
  btn.addEventListener('click', () => {
    const cat = btn.dataset.cat;
    filters.forEach((b) => {
      const on = b === btn;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    works.forEach((w) => {
      w.hidden = cat !== 'all' && w.dataset.cat !== cat;
    });
  });
});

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
