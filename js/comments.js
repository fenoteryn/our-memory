import { supabase } from './supabase.js';

function formatTime(ts) {
  return new Date(ts).toLocaleTimeString('ko-KR', {
    hour: '2-digit', minute: '2-digit', hour12: true,
  });
}

function escapeHtml(v) {
  return String(v || '')
    .replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

export async function loadComments(table, idColumn, id, currentUserId, { containerId = 'comments', emptyMessage = '' } = {}) {
  const el = document.getElementById(containerId);
  if (!el) return;

  const { data, error } = await supabase
    .from(table)
    .select('*')
    .eq(idColumn, id)
    .order('created_at');

  if (error) {
    console.error(error);
    return;
  }

  if (!data?.length) {
    el.innerHTML = emptyMessage ? `<p class="empty-message">${escapeHtml(emptyMessage)}</p>` : '';
    return;
  }

  el.innerHTML = data.map((c) => {
    const mine = c.user_id === currentUserId;
    const deleteBtn = mine
      ? `<button class="comment-delete" data-id="${c.id}" aria-label="삭제">×</button>`
      : '';
    return `
      <div class="comment-item ${mine ? 'mine' : 'theirs'}">
        <div class="comment-bubble">${escapeHtml(c.content)}${deleteBtn}</div>
        <span class="comment-time">${formatTime(c.created_at)}</span>
      </div>`;
  }).join('');
}

export async function saveComment(table, idColumn, id, content, userId) {
  const { error } = await supabase.from(table).insert({
    [idColumn]: id,
    content,
    user_id: userId,
  });
  if (error) throw error;
}

export async function deleteComment(table, id) {
  const { error } = await supabase.from(table).delete().eq('id', id);
  if (error) throw error;
}
