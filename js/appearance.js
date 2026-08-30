const PRIMARY_OPTIONS = ['#0071e3', '#ff375f', '#34c759', '#af52de'];
const SUB_OPTIONS = ['#ff9f0a', '#5ac8fa', '#ffd60a', '#bf5af2'];

const CHECK_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"></path></svg>';

function readAppearance() {
  try { return JSON.parse(localStorage.getItem('appearance') || 'null') || {}; }
  catch { return {}; }
}

function currentPrimary() {
  const saved = readAppearance().primary;
  return saved || getComputedStyle(document.documentElement).getPropertyValue('--primary-color').trim() || PRIMARY_OPTIONS[0];
}

function currentSub() {
  const saved = readAppearance().sub;
  return saved || getComputedStyle(document.documentElement).getPropertyValue('--sub-color').trim() || SUB_OPTIONS[0];
}

function saveAppearance(partial) {
  const merged = { ...readAppearance(), ...partial };
  localStorage.setItem('appearance', JSON.stringify(merged));
  const html = document.documentElement;
  if (merged.primary) html.style.setProperty('--primary-color', merged.primary);
  if (merged.sub) html.style.setProperty('--sub-color', merged.sub);
  return merged;
}

function isDark() {
  return document.documentElement.classList.contains('dark');
}

function setDark(dark) {
  document.documentElement.classList.toggle('dark', dark);
  localStorage.setItem('theme', dark ? 'dark' : 'light');
  renderSegmented();
}

function renderSegmented() {
  document.getElementById('modeLight')?.classList.toggle('active', !isDark());
  document.getElementById('modeDark')?.classList.toggle('active', isDark());
}

function renderSwatches(containerId, options, selectedHex, onPick) {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML = options.map((hex) => `
    <button type="button" class="swatch${hex.toLowerCase() === selectedHex.toLowerCase() ? ' selected' : ''}" data-hex="${hex}" style="background:${hex}" aria-label="${hex}">
      ${hex.toLowerCase() === selectedHex.toLowerCase() ? CHECK_ICON : ''}
    </button>`).join('');
  el.querySelectorAll('.swatch').forEach((btn) => {
    btn.addEventListener('click', () => onPick(btn.dataset.hex));
  });
}

function renderPrimary() {
  renderSwatches('primarySwatches', PRIMARY_OPTIONS, currentPrimary(), (hex) => {
    saveAppearance({ primary: hex });
    renderPrimary();
  });
}

function renderSub() {
  renderSwatches('subSwatches', SUB_OPTIONS, currentSub(), (hex) => {
    saveAppearance({ sub: hex });
    renderSub();
  });
}

document.getElementById('modeLight')?.addEventListener('click', () => setDark(false));
document.getElementById('modeDark')?.addEventListener('click', () => setDark(true));

renderSegmented();
renderPrimary();
renderSub();
