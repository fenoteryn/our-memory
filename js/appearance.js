const PRIMARY_OPTIONS = ['#0071e3', '#ff375f', '#34c759', '#af52de'];
const SUB_OPTIONS = ['#ff9f0a', '#5ac8fa', '#ffd60a', '#bf5af2'];

const PRESETS = [
  { id: 'apple', label: '아이폰', dots: ['#f5f5f7', '#ffffff', '#0071e3'] },
  { id: 'botanical', label: '피크닉', dots: ['#f6f1e4', '#8fae6e', '#c0392b'] },
  { id: 'kawaii', label: '키치 파스텔', dots: ['#eaf3ff', '#f3c6e0', '#b39ddb'] },
  { id: 'vintage', label: '빈티지 레이스', dots: ['#f3e4e0', '#c99a95', '#4a2f2c'] },
];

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

function currentPreset() {
  return readAppearance().preset || document.documentElement.getAttribute('data-theme-preset') || 'apple';
}

function saveAppearance(partial) {
  const merged = { ...readAppearance(), ...partial };
  localStorage.setItem('appearance', JSON.stringify(merged));
  const html = document.documentElement;
  if (merged.primary) html.style.setProperty('--primary-color', merged.primary);
  if (merged.sub) html.style.setProperty('--sub-color', merged.sub);
  if (merged.preset) html.setAttribute('data-theme-preset', merged.preset);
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

function renderPresets() {
  const el = document.getElementById('themePresets');
  if (!el) return;
  const active = currentPreset();
  el.innerHTML = PRESETS.map((preset) => `
    <button type="button" class="preset-item${preset.id === active ? ' selected' : ''}" data-preset="${preset.id}">
      <span class="preset-info">
        <span class="preset-dots">${preset.dots.map((hex) => `<span class="preset-dot" style="background:${hex}"></span>`).join('')}</span>
        <span class="preset-label">${preset.label}</span>
      </span>
      <svg class="preset-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"></path></svg>
    </button>`).join('');
  el.querySelectorAll('.preset-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      saveAppearance({ preset: btn.dataset.preset });
      renderPresets();
    });
  });
}

document.getElementById('modeLight')?.addEventListener('click', () => setDark(false));
document.getElementById('modeDark')?.addEventListener('click', () => setDark(true));

renderSegmented();
renderPrimary();
renderSub();
renderPresets();
