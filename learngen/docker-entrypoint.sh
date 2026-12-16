#!/usr/bin/env sh
set -e

PORT="${PORT:-10000}"
sed -i "s/Listen 80/Listen ${PORT}/" /etc/apache2/ports.conf
sed -i "s/:80/:${PORT}/g" /etc/apache2/sites-available/000-default.conf

php artisan storage:link || true
php artisan config:cache
php artisan route:cache
php artisan view:cache

if [ "${DB_CONNECTION:-}" = "pgsql" ] && [ -z "${DB_URL:-}" ] && [ -z "${DATABASE_URL:-}" ]; then
    case "${DB_HOST:-127.0.0.1}" in
        127.0.0.1|localhost)
            echo "ERROR: DB_CONNECTION is pgsql, but DB_HOST is '${DB_HOST:-127.0.0.1}' and neither DB_URL nor DATABASE_URL is set." >&2
            echo "Set DATABASE_URL / DB_URL or DB_HOST to your external PostgreSQL host in Render Environment Variables." >&2
            ;;
    esac
fi

php artisan migrate --force

chown -R www-data:www-data storage bootstrap/cache

exec /usr/bin/supervisord -n -c /etc/supervisor/supervisord.conf
