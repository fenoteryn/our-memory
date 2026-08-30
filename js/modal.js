function escapeHtml(value) {
  return String(value || '')
    .replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function getRoot() {
  let root = document.getElementById('appModalRoot');
  if (!root) {
    root = document.createElement('div');
    root.id = 'appModalRoot';
    document.body.appendChild(root);
  }
  return root;
}

function open({ message, confirmText, cancelText, danger }) {
  const root = getRoot();
  root.innerHTML = `
    <div class="modal-overlay">
      <div class="modal-box" role="alertdialog" aria-modal="true">
        <p class="modal-message">${escapeHtml(message)}</p>
        <div class="modal-actions">
          ${cancelText ? `<button type="button" class="modal-btn" data-action="cancel">${escapeHtml(cancelText)}</button>` : ''}
          <button type="button" class="modal-btn${danger ? ' danger' : ''}" data-action="confirm">${escapeHtml(confirmText)}</button>
        </div>
      </div>
    </div>`;
  return root;
}

function close(root) {
  root.innerHTML = '';
}

export function confirmDialog(message, { confirmText = '삭제', cancelText = '취소', danger = true } = {}) {
  return new Promise((resolve) => {
    const root = open({ message, confirmText, cancelText, danger });
    const overlay = root.querySelector('.modal-overlay');
    const finish = (result) => { close(root); resolve(result); };

    overlay.addEventListener('click', (e) => { if (e.target === overlay) finish(false); });
    root.querySelector('[data-action="confirm"]').addEventListener('click', () => finish(true));
    root.querySelector('[data-action="cancel"]').addEventListener('click', () => finish(false));
  });
}

export function alertDialog(message, { confirmText = '확인' } = {}) {
  return new Promise((resolve) => {
    const root = open({ message, confirmText, cancelText: '', danger: false });
    const overlay = root.querySelector('.modal-overlay');
    const finish = () => { close(root); resolve(); };

    overlay.addEventListener('click', (e) => { if (e.target === overlay) finish(); });
    root.querySelector('[data-action="confirm"]').addEventListener('click', finish);
  });
}
