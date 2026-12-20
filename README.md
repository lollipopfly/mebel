# Mebel — Сайт мебельной производственной компании

Коммерческий сайт мебели по размерам для Саратова и всей Саратовской области. Публичные страницы: Astro SSR + Vue 3 + Tailwind CSS. Контент, заявки и админка: Laravel 12 + Filament 5. Спецификация проекта находится в [docs/mebel-technical-specification-v1.md](docs/mebel-technical-specification-v1.md), схема реализации — в [docs/implementation.md](docs/implementation.md).

## Требования

- PHP 8.2+ с SQLite, fileinfo, mbstring, openssl, PDO, Imagick (для WebP загруженных фото); Composer 2.
- Node.js 24, npm 11. Проверено локально с PHP 8.3 и Node 24.12.0.
- На macOS Laravel можно обслуживать через Herd; Docker не требуется. Для Astro нужен отдельный Node-процесс.

## Локальный запуск

```sh
cd backend
composer install
cp .env.example .env
php artisan key:generate
touch database/database.sqlite
php artisan migrate --seed
php artisan storage:link
php artisan mebel:create-admin admin@example.com
php artisan serve --host=127.0.0.1 --port=8000
```

В другом терминале:

```sh
cd frontend
nvm use 24
npm ci
cp .env.example .env
npm run dev
```

`frontend/.env` связывает Astro с Laravel через `BACKEND_URL=http://127.0.0.1:8000`; `PUBLIC_SITE_URL=http://127.0.0.1:4321` задаёт публичный адрес. В `backend/.env` используйте `APP_URL=http://127.0.0.1:8000` и `FRONTEND_URL=http://127.0.0.1:4321/`. Значение `FRONTEND_API_KEY` должно совпадать в обоих файлах и используется только серверным обработчиком формы. Локально доступны [сайт](http://127.0.0.1:4321/) и [админка](http://127.0.0.1:8000/admin). PHP из комплекта Herd можно использовать для `php artisan serve`; доменный прокси для такого запуска не нужен. После изменения `.env` перезапустите оба процесса.

Для проверки production SSR локально: `npm run build`, затем `HOST=127.0.0.1 PORT=4321 node dist/server/entry.mjs`. Очередь уведомлений запускается из `backend/` командой `php artisan queue:work --tries=3`; email включается через `LEAD_NOTIFICATION_EMAIL` и `MAIL_*`, Telegram — через `TELEGRAM_NOTIFICATIONS_ENABLED=true`, `TELEGRAM_BOT_TOKEN` и числовой `TELEGRAM_CHAT_ID`. Без настроенных каналов обращения сохраняются в админке. Тесты: `php artisan test` и `npm run check`.

После запуска обоих приложений команда `node scripts/audit-local-site.mjs` из корня проекта проверяет опубликованные страницы, H1, title, canonical и внутренние ссылки. Для лабораторных замеров используйте `scripts/measure-performance.mjs` с установленным Lighthouse CLI; методика и результаты локальной сборки находятся в [docs/performance.md](docs/performance.md).

## Данные и редактирование

12 основных SEO-страниц, информационные страницы, проекты, статьи, отзывы, FAQ и настройки хранятся в SQLite. Filament позволяет менять их без пересборки Astro. Каталог проектов разбит на страницы по 12 карточек с обычными ссылками и отдельным canonical; sitemap формируется из всех опубликованных индексируемых записей, без лимита каталога. Новая опубликованная запись видна после следующего SSR-запроса; кэш публичных списков сбрасывается при сохранении записи, HTTP-кэш имеет `max-age=30`, базовый предел актуальности — 30 секунд в браузере и 60 секунд TTL серверного кэша. В многопроцессном размещении используйте общий Redis или database cache, не локальный файл на разных машинах.

Основные тексты главной находятся в Astro-компонентах `frontend/src/features/home/components/`, контакты — в настройке `brand`, условия — в `terms`. Тексты категорий находятся в ресурсе «Категории», информационных страниц — в ресурсе «Страницы».

Редиректы старых URL создаются при изменении `path` страницы или `slug` проекта/статьи. История сводится к прямому переходу на последний URL. Вложения заявок лежат на приватном диске Laravel и скачиваются только авторизованным администратором из записи заявки. Форма ограничена по частоте, проверяет тип файлов и повторное отправление по UUID. Скрытые honeypot-поля блокируют автоматические отправки и формы, отправленные быстрее `HONEYPOT_SECONDS`; параметр по умолчанию — 2 секунды. Редактору следует менять статус заявки в Filament; технический статус уведомления ведётся отдельно.

Тестовые данные обозначены плашкой. `PUBLIC_INDEXABLE=false` закрывает локальный сайт от индексации. Демо-страницы не выдаются публичным API в production, пока не заменены и не снят флаг `is_demo`. Не включайте индексацию до ревизии данных и юридических текстов. Список замен — [docs/demo-register.md](docs/demo-register.md).

## Размещение

Нужны два runtime: PHP для Laravel с web-root `backend/public`, и постоянно работающий Node-процесс для Astro SSR. Внешний HTTPS-прокси отправляет публичный домен на Node, отдельный защищённый адрес `/admin` и `/api` — на Laravel. На одном VPS можно использовать systemd для Node и `queue:work`, PHP-FPM для Laravel, Nginx для TLS и проксирования, общий MySQL/PostgreSQL/SQLite по выбранной схеме. Cron вызывает `php artisan schedule:run` раз в минуту, если добавятся периодические задачи. Для SMTP задайте `MAIL_*` и `LEAD_NOTIFICATION_EMAIL`, затем проверьте реальную доставку.

SmartApe «Безлимитный хостинг 3.0» публично описывает PHP и MySQL; возможность постоянного Node SSR и HTTP-прокси для него не подтверждена. У SmartApe VPS Node.js указан. До покупки/публикации подтвердите выбранный тариф, версии PHP и расширения, SSH/Composer, cron, очередь, хранение файлов и резервное копирование. Статическую сборку Astro вместо SSR этот проект не предусматривает.

Резервная копия должна включать БД и `backend/storage/app/public` вместе с `backend/storage/app/private` (вложения заявок); секреты `.env` хранить отдельно. Перед обновлением миграций снимайте копию, разворачивайте код, запускайте `composer install --no-dev`, `php artisan migrate --force`, `npm ci && npm run build`, перезапускайте PHP/Node/queue и проверяйте `/`, `/api/v1/site`, форму, robots и sitemap. Откат — возврат к предыдущему коду и совместимой резервной копии БД/медиа.

## Аналитика

В production Яндекс Метрика включается через `PUBLIC_ANALYTICS_ENABLED=true` и `PUBLIC_METRIKA_ID`. Без этих переменных внешний скрипт не загружается. Реализованы события `form_view`, `popup_open`, `form_start`, `form_submit_attempt`, `lead_submit_success`, `lead_submit_error`, `project_view` и `project_calculate_click`. События формы содержат `placement` (`inline` или `popup`) и `form_intent`, а ошибки дополнительно содержат `error_stage`; контакты и текст заявки в параметры не попадают. События телефона, мессенджера и фильтров подключаются вместе с реальными каналами связи и подбором. Не включайте аналитику до утверждения модели согласия и реквизитов владельца.
