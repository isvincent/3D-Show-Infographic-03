import { toggleMusic } from './music.js';
import './pwa.js';

const ui = Object.fromEntries(Array.from(document.querySelectorAll('[id]'), el => [el.id, el]));
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const symbol = (button, name) => button.querySelector('use').setAttribute('href', '#i-' + name);
const pad = value => String(value).padStart(2, '0');
const studentLines = [
  '歡迎來到展廳。點一下中央的全息投影，就能放大閱讀這件作品。',
  '想繼續逛嗎？點選兩側的懸浮螢幕，可以切換到相鄰作品。',
  '想看同一班同學的作品，可以在下方的作品索引選擇班級。',
  '你可以點擊巡航裝置或控制台，暫停或恢復裝置運轉。',
];
let hall;
let collection = [];
let shown = [];
let index = 0;
let auto = false;
let timer;
let messageTimer;
let feedbackTimer;
let nextGuide = 0;
let running = true;
const tiles = new Map();

function relativeWork(offset) {
  return shown[(index + offset + shown.length) % shown.length];
}
function describe(work) {
  return [work.year && work.year + ' 年度', work.classroom && work.classroom + ' 班', work.seat && work.seat + ' 號'].filter(Boolean).join('　');
}
function setSceneStatus(message, offline = false) {
  ui['scene-status'].replaceChildren(document.createElement('i'), document.createTextNode(' ' + message));
  ui['scene-status'].classList.toggle('offline', offline);
}
function notify(message) {
  clearTimeout(messageTimer);
  ui['scene-message'].textContent = message;
  ui['scene-message'].hidden = false;
  messageTimer = setTimeout(() => { ui['scene-message'].hidden = true; }, 6200);
}
function toast(message) {
  clearTimeout(feedbackTimer);
  ui.feedback.textContent = message;
  ui.feedback.hidden = false;
  feedbackTimer = setTimeout(() => { ui.feedback.hidden = true; }, 5000);
}
function updateDialog(work) {
  ui['image-note'].hidden = true;
  ui.original.removeAttribute('aria-disabled');
  ui.original.href = work.path;
  ui['dialog-name'].textContent = work.name;
  ui['dialog-meta'].textContent = describe(work);
  ui['full-image'].src = work.path;
  ui['full-image'].alt = work.name + ' 的資訊圖表';
}
function updateRailButtons() {
  const rail = ui['work-list'];
  ui['rail-previous'].disabled = rail.scrollLeft < 4;
  ui['rail-next'].disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 4;
}
function scrollTile(tile) {
  const rail = ui['work-list'];
  const frame = rail.getBoundingClientRect();
  const item = tile.getBoundingClientRect();
  if (item.left < frame.left || item.right > frame.right) {
    rail.scrollTo({ left: rail.scrollLeft + item.left - frame.left - 3, behavior: reduceMotion.matches ? 'instant' : 'smooth' });
  }
}
function renderActive(follow = true) {
  const work = shown[index];
  const available = Boolean(work);
  ui.preview.disabled = !available;
  for (const id of ['previous', 'next', 'autoplay', 'dialog-previous', 'dialog-next']) ui[id].disabled = shown.length < 2;
  if (!work) {
    ui['student-name'].textContent = '目前沒有作品';
    ui.progress.textContent = '00 / 00';
    hall?.setArt([]);
    return;
  }
  ui.progress.textContent = pad(index + 1) + ' / ' + pad(shown.length);
  ui['preview-image'].src = work.preview || work.path;
  ui['preview-image'].alt = work.name + ' 的資訊圖表預覽';
  ui['student-name'].textContent = work.name;
  ui['work-year'].textContent = work.year ? work.year + ' 年' : '–';
  ui['work-class'].textContent = work.classroom || '–';
  ui['work-seat'].textContent = work.seat || '–';
  for (const tile of tiles.values()) tile.removeAttribute('aria-current');
  const activeTile = tiles.get(work.path);
  if (activeTile) {
    activeTile.setAttribute('aria-current', 'true');
    if (follow) scrollTile(activeTile);
  }
  hall?.setArt([shown.length > 1 ? relativeWork(-1) : null, work, shown.length > 1 ? relativeWork(1) : null]);
  if (ui['art-dialog'].open) updateDialog(work);
}
function renderRail() {
  const fragment = document.createDocumentFragment();
  tiles.clear();
  for (const work of shown) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'tile';
    button.setAttribute('aria-label', [work.name, describe(work)].filter(Boolean).join('，'));
    const art = document.createElement('span');
    art.className = 'tile-art';
    const image = document.createElement('img');
    image.src = work.preview || work.path;
    image.alt = '';
    image.loading = 'lazy';
    const number = document.createElement('small');
    number.textContent = pad(collection.indexOf(work) + 1);
    art.append(image, number);
    const label = document.createElement('span');
    label.className = 'tile-label';
    const name = document.createElement('strong');
    name.textContent = work.name;
    const meta = document.createElement('span');
    meta.textContent = [work.classroom && work.classroom + ' 班', work.seat && work.seat + ' 號'].filter(Boolean).join(' / ');
    label.append(name, meta);
    button.append(art, label);
    button.addEventListener('click', () => {
      index = shown.indexOf(work);
      renderActive();
      queueAuto();
    });
    tiles.set(work.path, button);
    fragment.append(button);
  }
  ui['work-list'].replaceChildren(fragment);
  ui['work-list'].scrollLeft = 0;
  updateRailButtons();
}
function step(offset, manual = true) {
  if (shown.length < 2) return;
  index = (index + offset + shown.length) % shown.length;
  renderActive();
  if (manual) queueAuto();
}
function queueAuto() {
  clearTimeout(timer);
  if (!auto || document.hidden || ui['art-dialog'].open || shown.length < 2) return;
  timer = setTimeout(() => {
    step(1, false);
    queueAuto();
  }, 7500);
}
function setAuto(value) {
  auto = value;
  ui.autoplay.setAttribute('aria-pressed', String(value));
  ui.autoplay.querySelector('span').textContent = value ? '暫停播放' : '自動播放';
  symbol(ui.autoplay, value ? 'pause' : 'play');
  queueAuto();
}
function openPreview() {
  if (!shown.length || ui['art-dialog'].open) return;
  updateDialog(shown[index]);
  ui['art-dialog'].showModal();
  queueAuto();
}
function guide(index) {
  hall?.greet(index);
  notify('學生導覽｜' + studentLines[index]);
}
function toggleMachine() {
  if (!hall) return;
  running = !running;
  hall.setRunning(running);
  ui.machine.setAttribute('aria-pressed', String(running));
  ui.machine.lastChild.textContent = running ? '裝置運轉' : '裝置暫停';
  setSceneStatus(running ? '全息投影運作中' : '巡航裝置暫停', !running);
  notify(running ? '巡航裝置與掃描光束恢復運轉。' : '巡航裝置與掃描光束已暫停。');
}
function sceneAction(action) {
  if (action === 'art') openPreview();
  else if (action === 'next') step(1);
  else if (action === 'previous') step(-1);
  else if (action === 'machine') toggleMachine();
  else if (action.startsWith('guide-')) guide(Number(action.slice(6)));
}
function sceneUnavailable(message) {
  setSceneStatus('3D 場景無法使用', true);
  ui['scene-fallback'].textContent = message;
  ui['scene-fallback'].hidden = false;
  for (const id of ['machine', 'zoom-in', 'zoom-out', 'reset']) ui[id].disabled = true;
}

ui.previous.addEventListener('click', () => step(-1));
ui.next.addEventListener('click', () => step(1));
ui.autoplay.addEventListener('click', () => setAuto(!auto));
ui.preview.addEventListener('click', openPreview);
ui['full-image'].addEventListener('error', () => {
  const work = shown[index];
  const image = ui['full-image'];
  if (!ui['art-dialog'].open || !work || image.src !== new URL(work.path, document.baseURI).href) return;
  ui['image-note'].textContent = work.preview ? '原圖暫時無法載入，目前顯示預覽圖。' : '這件作品的原圖暫時無法載入。';
  ui['image-note'].hidden = false;
  ui.original.removeAttribute('href');
  ui.original.setAttribute('aria-disabled', 'true');
  if (work.preview) image.src = work.preview;
});
window.addEventListener('online', () => {
  if (ui['art-dialog'].open && !ui['image-note'].hidden && shown[index]) updateDialog(shown[index]);
});
ui['close-dialog'].addEventListener('click', () => ui['art-dialog'].close());
ui['art-dialog'].addEventListener('close', queueAuto);
ui['art-dialog'].addEventListener('click', event => {
  if (event.target === ui['art-dialog']) {
    const rect = ui['art-dialog'].getBoundingClientRect();
    if (event.clientY < rect.top || event.clientY > rect.bottom || event.clientX < rect.left || event.clientX > rect.right) ui['art-dialog'].close();
  }
});
ui['art-dialog'].addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    step(event.key === 'ArrowLeft' ? -1 : 1);
  }
});
ui['dialog-previous'].addEventListener('click', () => step(-1));
ui['dialog-next'].addEventListener('click', () => step(1));
ui['zoom-in'].addEventListener('click', () => hall?.zoom(.82));
ui['zoom-out'].addEventListener('click', () => hall?.zoom(1.22));
ui.reset.addEventListener('click', () => hall?.reset());
ui.machine.addEventListener('click', toggleMachine);
ui.guide.addEventListener('click', () => {
  guide(nextGuide);
  nextGuide = (nextGuide + 1) % studentLines.length;
});
ui.music.setAttribute('aria-label', '啟用背景音樂');
ui.music.addEventListener('click', async () => {
  ui.music.disabled = true;
  try {
    const enabled = await toggleMusic();
    symbol(ui.music, enabled ? 'volume' : 'mute');
    ui.music.setAttribute('aria-pressed', String(enabled));
    ui.music.setAttribute('aria-label', enabled ? '關閉背景音樂' : '啟用背景音樂');
  } catch {
    toast('背景音樂無法播放，請確認瀏覽器的音訊設定。');
  } finally {
    ui.music.disabled = false;
  }
});
ui['class-filter'].addEventListener('change', () => {
  const active = shown[index];
  const classroom = ui['class-filter'].value;
  shown = classroom ? collection.filter(work => work.classroom === classroom) : collection;
  index = Math.max(shown.indexOf(active), 0);
  renderRail();
  renderActive();
  if (shown.length < 2) setAuto(false);
  else queueAuto();
});
ui['work-list'].addEventListener('scroll', updateRailButtons, { passive: true });
new ResizeObserver(updateRailButtons).observe(ui['work-list']);
for (const [id, direction] of [['rail-previous', -1], ['rail-next', 1]]) {
  ui[id].addEventListener('click', () => ui['work-list'].scrollBy({
    left: direction * ui['work-list'].clientWidth * .85,
    behavior: reduceMotion.matches ? 'instant' : 'smooth',
  }));
}
const nav = document.querySelectorAll('nav a');
for (const link of nav) {
  link.addEventListener('click', () => {
    for (const item of nav) item.classList.toggle('nav-current', item === link);
  });
}
document.addEventListener('visibilitychange', queueAuto);

async function loadCatalog() {
  try {
    const response = await fetch(new URL('../works.json', import.meta.url));
    if (!response.ok) throw new Error('Catalog request failed');
    collection = await response.json();
    shown = collection;
    const classes = [...new Set(collection.map(work => work.classroom).filter(Boolean))].sort();
    ui['work-count'].textContent = collection.length;
    ui['class-count'].textContent = classes.length;
    for (const value of classes) ui['class-filter'].add(new Option(value + ' 班', value));
    if (!collection.length) {
      ui['catalog-message'].hidden = false;
      ui['catalog-message'].textContent = '相片資料夾目前沒有可展示的圖片。';
    }
  } catch {
    ui['catalog-message'].hidden = false;
    ui['catalog-message'].textContent = '作品清單載入失敗，請重新整理頁面。';
  }
  renderRail();
  renderActive(false);
}
async function loadHall() {
  try {
    const { createHall } = await import('./hall.js');
    hall = createHall(ui.scene, sceneAction);
    setSceneStatus('全息投影運作中');
    ui.scene.querySelector('canvas').addEventListener('webglcontextlost', event => {
      event.preventDefault();
      sceneUnavailable('3D 圖形暫時中斷。仍可使用作品索引，也可以重新整理再試。');
    });
    ui.scene.querySelector('canvas').addEventListener('webglcontextrestored', () => {
      ui['scene-fallback'].hidden = true;
      for (const id of ['machine', 'zoom-in', 'zoom-out', 'reset']) ui[id].disabled = false;
      setSceneStatus(running ? '全息投影運作中' : '巡航裝置暫停', !running);
    });
    renderActive(false);
  } catch (error) {
    console.warn('3D 展廳無法啟動', error);
    sceneUnavailable('這個瀏覽器目前無法開啟 3D 場景。你仍可以用作品索引瀏覽全部展品。');
  }
}
void loadCatalog();
void loadHall();
