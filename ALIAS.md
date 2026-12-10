# Fish aliases for the Docker setup

Run these from the project root (where `docker-compose.yml` lives), or use the absolute-path versions at the bottom.

## Create the aliases

```fish
alias --save composer 'docker compose run --rm composer'
alias --save artisan 'docker compose run --rm web php artisan'
alias --save npm 'docker compose run --rm vite npm'
```

## Usage

```fish
composer install
composer require some/package
artisan key:generate
artisan make:controller AuthController
artisan route:list
npm install -D daisyui@latest
npm run build
```

## Start the dev servers

```fish
docker compose up web vite
```

- `web` runs `php artisan serve` on port 8000
- `vite` runs the Vite dev server on port 5173
- Laravel: http://localhost:8000

## Piping output

Add `-T` after `run` to disable the TTY, otherwise docker complains:

```fish
docker compose run --rm -T web php artisan route:list | grep login
```

## Use from any directory

Point at the compose file explicitly (adjust the path):

```fish
alias --save composer 'docker compose -f ~/programming/project-finedining/docker-compose.yml run --rm composer'
alias --save artisan 'docker compose -f ~/programming/project-finedining/docker-compose.yml run --rm web php artisan'
alias --save npm 'docker compose -f ~/programming/project-finedining/docker-compose.yml run --rm vite npm'
```

This always targets that one project.

## Edit or remove

```fish
funced composer
functions -e composer; rm ~/.config/fish/functions/composer.fish
```

## Notes

- Do not run `npm install` on the host. Native packages (Tailwind v4 engine) are platform specific, so install only through the container.
- `composer run dev` does not work through the alias. Use `docker compose up web vite` instead.
- The `composer` service has `profiles: ["tools"]`, so it only runs when called, never with `docker compose up`.
- If files come out owned by root, check `id -u` and match it in `user:` in the compose file.

---

# Production

Dev mounts the source folder and runs `artisan serve` plus Vite. Prod is different: the code and built assets are baked into one image, and nothing is mounted except `storage`.

Files to add:

```
project-finedining/
  docker-compose.prod.yml
  deploy.sh
  frontend/web/
    Dockerfile
    .dockerignore
    .env.production      (never commit this)
```

## frontend/web/Dockerfile

```dockerfile
# 1. build CSS/JS
FROM node:22 AS assets
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# 2. PHP dependencies, no dev packages
FROM composer:2 AS vendor
WORKDIR /app
COPY composer.json composer.lock ./
RUN composer install --no-dev --no-scripts --no-autoloader --prefer-dist
COPY . .
RUN composer dump-autoload --optimize --no-dev --no-scripts

# 3. runtime (FrankenPHP serves /app/public out of the box)
FROM dunglas/frankenphp:1-php8.4
WORKDIR /app
COPY --from=vendor /app /app
COPY --from=assets /app/public/build /app/public/build
RUN chown -R www-data:www-data storage bootstrap/cache
```

## frontend/web/.dockerignore

```
.env
.env.*
!.env.example
node_modules
vendor
.git
storage/logs/*
```

## docker-compose.prod.yml

```yaml
services:
  web:
    build: ./frontend/web
    restart: unless-stopped
    env_file: ./frontend/web/.env.production
    environment:
      SERVER_NAME: ":80"
    ports:
      - "8080:80"
    volumes:
      - laravel-storage:/app/storage

volumes:
  laravel-storage:
```

- `laravel-storage` keeps file sessions and logs across deploys. Without it, every deploy logs everyone out.
- If Express runs in the same compose file, add it as a service and set `AUTH_URL=http://backend:3000`.
- For HTTPS straight from this container, set `SERVER_NAME` to your domain, publish ports `80:80` and `443:443`, and add a volume for `/data` so certificates survive restarts.
- If you sit behind nginx or Cloudflare instead, keep `:80` and add `$middleware->trustProxies(at: '*');` in `bootstrap/app.php`, otherwise Laravel thinks every request is plain HTTP and secure cookies break.

## frontend/web/.env.production

```env
APP_NAME=FineDining
APP_ENV=production
APP_DEBUG=false
APP_KEY=
APP_URL=https://yourdomain.com

SESSION_DRIVER=file
SESSION_LIFETIME=120
SESSION_SECURE_COOKIE=true
CACHE_STORE=file
QUEUE_CONNECTION=sync

LOG_CHANNEL=stderr
AUTH_URL=http://backend:3000
```

Generate the key once and paste it in:

```fish
docker compose -f docker-compose.prod.yml run --rm --no-deps web php artisan key:generate --show
```

Prod rules: `APP_DEBUG` must stay `false` (debug pages leak env values), and `SESSION_SECURE_COOKIE=true` only works over HTTPS.

## deploy.sh

```sh
#!/bin/sh
set -e
C="docker compose -f docker-compose.prod.yml"

git pull
$C up -d --build
$C exec web php artisan config:cache
$C exec web php artisan route:cache
$C exec web php artisan view:cache
```

Make it executable with `chmod +x deploy.sh`, then run `./deploy.sh`.

The caches run after the container starts because `config:cache` freezes the env values. Run them again after any `.env.production` change.

## Prod aliases

```fish
alias --save prod 'docker compose -f docker-compose.prod.yml'
alias --save partisan 'docker compose -f docker-compose.prod.yml exec web php artisan'
```

Usage:

```fish
prod up -d --build        # build and start
prod logs -f web          # follow logs
prod ps                   # status
prod restart web
prod down                 # stop, keeps the storage volume
partisan route:list
partisan cache:clear
```

## Prod checklist

- `.env.production` is not in git (add `.env.*` to the root `.gitignore`, keep `.env.example`).
- `APP_DEBUG=false` and `APP_KEY` is set.
- Express only accepts requests from your Laravel URL. Add it to `trustedOrigins` in Better Auth and use your real domain, not `localhost`.
- Rate limiting and ID checks on Express are on, since Flutter hits it directly.
- Do not publish Express or the DB ports to the internet unless you need to. Keep them on the internal compose network.
- Never use `docker compose down -v` in prod, it deletes the storage volume.