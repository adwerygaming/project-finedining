#!/usr/bin/env bash
set -euo pipefail

export PATH="/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin:${PATH:-}"

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$APP_DIR"

echo "[start-prod] Removing stale public/hot (if any)..."
rm -f public/hot

echo "[start-prod] Building production Vite assets..."
/usr/bin/npm run build

echo "[start-prod] Refreshing Laravel caches (views, config, routes, events)..."
/usr/bin/php artisan optimize:clear
/usr/bin/php artisan optimize

echo "[start-prod] Starting PHP server on 0.0.0.0:${WEB_PORT:-8000} (workers=${PHP_CLI_SERVER_WORKERS:-4})..."
cd "$APP_DIR/public"
exec /usr/bin/php -S "0.0.0.0:${WEB_PORT:-8000}" "$APP_DIR/vendor/laravel/framework/src/Illuminate/Foundation/resources/server.php"
