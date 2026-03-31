FROM php:8.2-fpm

# System dependencies
RUN apt-get update && apt-get install -y \
    git unzip libpq-dev libzip-dev libpng-dev libonig-dev libxml2-dev \
    && docker-php-ext-install pdo pdo_pgsql zip gd

# Composer
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /app
COPY . /app

# Install PHP dependencies (prod)
RUN composer install --no-dev --optimize-autoloader

# Cache clear
RUN php artisan config:clear && php artisan route:clear

# Run migrations then serve
CMD php artisan migrate --force && php artisan serve --host 0.0.0.0 --port 10000
EXPOSE 10000

