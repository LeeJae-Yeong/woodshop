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

if (form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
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
