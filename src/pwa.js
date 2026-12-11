const install = document.getElementById('install-app');
const offlineReady = document.getElementById('offline-ready');
let installer;

window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  installer = event;
  install.hidden = false;
});

install.addEventListener('click', async () => {
  const prompt = installer;
  if (!prompt) return;
  installer = undefined;
  install.hidden = true;
  try {
    await prompt.prompt();
  } catch (error) {
    console.warn('無法顯示瀏覽器安裝提示', error);
  }
});

window.addEventListener('appinstalled', () => {
  installer = undefined;
  install.hidden = true;
});

if ('serviceWorker' in navigator && window.isSecureContext) {
  navigator.serviceWorker.register(new URL('../sw.js', import.meta.url), { updateViaCache: 'none' })
    .then(() => navigator.serviceWorker.ready)
    .then(() => { offlineReady.hidden = false; })
    .catch(error => console.warn('離線展廳無法啟用', error));
}
