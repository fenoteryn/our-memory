import { supabase } from './supabase.js';

const listEl = document.getElementById('lettersList');
const titleEl = document.getElementById('letterTitle');
const contentEl = document.getElementById('letterContent');
const sendBtn = document.getElementById('sendBtn');
const msgEl = document.getElementById('letterMsg');

function escapeHtml(v) {
  return String(v || '')
    .replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function formatDate(ts) {
  return new Date(ts).toLocaleDateString('ko-KR', {
    year: 'numeric', month: 'long', day: 'numeric',
  });
}

function setMessage(msg, type = '') {
  msgEl.textContent = msg;
  msgEl.dataset.type = type;
}

async function load() {
  listEl.innerHTML = '<p class="empty-message">불러오는 중...</p>';

  const { data, error } = await supabase.from('letters').select('*').order('created_at', { ascending: false });
  if (error) {
    listEl.innerHTML = '<p class="empty-message">편지를 불러오지 못했어요.</p>';
    return;
  }

  if (!data?.length) {
    listEl.innerHTML = '<p class="empty-message">아직 도착한 편지가 없어요.</p>';
    return;
  }

  listEl.innerHTML = data.map((letter) => `
    <div class="card letter-card">
      <h3>${escapeHtml(letter.title) || '(제목 없음)'}</h3>
      <span class="letter-date">${formatDate(letter.created_at)}</span>
      <p class="letter-body">${escapeHtml(letter.content)}</p>
    </div>`).join('');
}

sendBtn.addEventListener('click', async () => {
  const title = titleEl.value.trim();
  const content = contentEl.value.trim();
  if (!content) {
    setMessage('내용을 입력해 주세요.', 'error');
    return;
  }

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  sendBtn.disabled = true;
  setMessage('전송 중...');

  const { error } = await supabase.from('letters').insert({
    sender_id: user.id,
    title,
    content,
  });

  sendBtn.disabled = false;

  if (error) {
    setMessage('전송에 실패했어요.', 'error');
    return;
  }

  titleEl.value = '';
  contentEl.value = '';
  setMessage('');
  await load();
});

await load();
