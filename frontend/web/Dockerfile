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
RUN install-php-extensions pcntl pdo_mysql
COPY --from=vendor /app /app
COPY --from=assets /app/public/build /app/public/build
RUN rm -f bootstrap/cache/*.php \
    && php artisan package:discover --ansi \
    && chown -R www-data:www-data storage bootstrap/cache