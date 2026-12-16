# Stage 1: Build frontend assets with Node 22 (required by Vite 7)
FROM node:22-alpine AS assets

WORKDIR /app

COPY learngen/package.json learngen/package-lock.json ./
RUN npm ci

COPY learngen/resources ./resources
COPY learngen/public ./public
COPY learngen/vite.config.js learngen/tailwind.config.js learngen/postcss.config.js learngen/jsconfig.json ./

ARG VITE_APP_NAME=LearnGen
ENV VITE_APP_NAME=$VITE_APP_NAME

RUN npm run build

# Stage 2: PHP 8.3 + Apache runtime for Laravel
FROM php:8.3-apache

RUN apt-get update && apt-get install -y --no-install-recommends \
    git \
    unzip \
    libpq-dev \
    libzip-dev \
    libxml2-dev \
    libpng-dev \
    libonig-dev \
    poppler-utils \
    supervisor \
    && docker-php-ext-install pdo_pgsql pgsql zip xml mbstring gd bcmath pcntl \
    && a2enmod rewrite \
    && rm -rf /var/lib/apt/lists/*

# Configure Apache DocumentRoot to Laravel's public/ directory with AllowOverride All
ENV APACHE_DOCUMENT_ROOT=/var/www/html/public
RUN sed -ri -e 's!/var/www/html!${APACHE_DOCUMENT_ROOT}!g' /etc/apache2/sites-available/*.conf \
    && sed -ri -e 's!/var/www/!${APACHE_DOCUMENT_ROOT}!g' /etc/apache2/apache2.conf /etc/apache2/conf-available/*.conf \
    && printf '<Directory /var/www/html/public>\n    AllowOverride All\n    Require all granted\n</Directory>\n' > /etc/apache2/conf-available/laravel.conf \
    && a2enconf laravel

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html

COPY learngen/ .
COPY --from=assets /app/public/build ./public/build

RUN composer install --no-dev --optimize-autoloader --no-interaction \
    && chown -R www-data:www-data storage bootstrap/cache

COPY learngen/supervisord.conf /etc/supervisor/conf.d/learngen.conf
COPY learngen/docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN sed -i 's/\r$//' /etc/supervisor/conf.d/learngen.conf /usr/local/bin/docker-entrypoint.sh \
    && chmod +x /usr/local/bin/docker-entrypoint.sh

EXPOSE 10000

ENTRYPOINT ["/usr/local/bin/docker-entrypoint.sh"]
