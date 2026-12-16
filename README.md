# Практическая работа № 4 — PWA, WebAssembly
Дисциплина: Кросс-платформенная разработка
Студент: Ха Фам Минь Туан, ТРПО23-1
Вариант 11 (по желанию, предусмотрен методическими указаниями).

Запуск: `npx serve .` (или `python -m http.server 3000`). Открыть http://localhost:3000/index.html. Не открывать по file://. В Chrome/Edge проверить Manifest, Service Workers, Cache Storage, Offline и Lighthouse. Для изменения кода обновлять CACHE_NAME. `function.wat` соответствует готовому бинарному `function.wasm`; при изменении WAT пересобрать через https://webassembly.github.io/wabt/demo/wat2wasm/.

Проверка: `node test.mjs` (6 проверок, включая модель Cache API; не заменяет проверку в браузере). Для публикации создайте пустой репозиторий crossplatform-practice-04, затем выполните `git init -b main`, `git add .`, `git commit -m "PWA Заметка: манифест, Service Worker, вариант 11"`, `git remote add origin <URL>` и `git push -u origin main`.
