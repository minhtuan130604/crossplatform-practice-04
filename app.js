const area = document.getElementById('note');
area.value = localStorage.getItem('note') || '';
area.addEventListener('input', () => {
  localStorage.setItem('note', area.value);
  document.getElementById('saved').textContent = 'Заметка сохранена локально';
});
function updateStatus() {
  document.getElementById('net').textContent = navigator.onLine ? 'Онлайн' : 'Нет соединения';
}
window.addEventListener('online', updateStatus);
window.addEventListener('offline', updateStatus);
updateStatus();
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./service-worker.js')
    .then(() => navigator.serviceWorker.ready)
    .then(() => document.getElementById('sw').textContent = 'Service Worker: активен')
    .catch(err => console.error('Ошибка регистрации SW:', err));
}
let wasmExports;
async function loadWasm() {
  const r = await fetch('./function.wasm');
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const bytes = await r.arrayBuffer();
  const obj = await WebAssembly.instantiate(bytes);
  wasmExports = obj.instance.exports;
  document.getElementById('square').disabled = false;
  document.getElementById('bench').disabled = false;
}
loadWasm().catch(err => console.error('Ошибка загрузки Wasm:', err));
document.getElementById('square').onclick = () => {
  document.getElementById('result').textContent = 'Результат: 7² = ' + wasmExports.square(7);
};
function factorialJS(n) {
  let result = 1;
  while (n > 1) result = Math.imul(result, n--);
  return result;
}
document.getElementById('bench').onclick = () => {
  const n = 12, count = 100000;
  let a = 0, b = 0;
  for (let i = 0; i < 1000; i++) { factorialJS(n); wasmExports.factorial(n); }
  const t0 = performance.now();
  for (let i = 0; i < count; i++) a = (a + factorialJS(n)) | 0;
  const js = performance.now() - t0;
  const t1 = performance.now();
  for (let i = 0; i < count; i++) b = (b + wasmExports.factorial(n)) | 0;
  const wasm = performance.now() - t1;
  document.getElementById('benchmark').textContent =
    `12! = ${factorialJS(n)} (JS) = ${wasmExports.factorial(n)} (Wasm)\n` +
    `JavaScript: ${js.toFixed(2)} мс · WebAssembly: ${wasm.toFixed(2)} мс\n` +
    `Контрольные суммы: ${a === b ? 'совпадают' : 'не совпадают'}`;
};
