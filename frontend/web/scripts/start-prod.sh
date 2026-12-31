#!/usr/bin/env bash
set -euo pipefail

export PATH="/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin:${PATH:-}"

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$APP_DIR"

echo "[start-prod] Removing stale public/hot (if any)..."
rm -f public/hot

echo "[start-prod] Installing Composer dependencies..."
COMPOSER_ALLOW_SUPERUSER=1 /usr/bin/composer install --no-interaction --prefer-dist --optimize-autoloader --no-progress

if [ ! -d node_modules ] || [ ! -f node_modules/.package-lock.json ] || [ package-lock.json -nt node_modules/.package-lock.json ]; then
  echo "[start-prod] Syncing npm dependencies..."
  /usr/bin/npm ci
fi

echo "[start-prod] Building production Vite assets..."
/usr/bin/npm run build

echo "[start-prod] Refreshing Laravel caches (views, config, routes, events)..."
/usr/bin/php artisan optimize:clear
/usr/bin/php artisan optimize

echo "[start-prod] Starting PHP server on 0.0.0.0:${WEB_PORT:-8000} (workers=${PHP_CLI_SERVER_WORKERS:-4})..."
cd "$APP_DIR/public"
exec /usr/bin/php -S "0.0.0.0:${WEB_PORT:-8000}" "$APP_DIR/vendor/laravel/framework/src/Illuminate/Foundation/resources/server.php"
