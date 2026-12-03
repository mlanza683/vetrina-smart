#!/bin/sh
set -eu

if [ ! -s /runtime/app-key ]; then
    php artisan key:generate --show --no-ansi > /runtime/app-key.tmp
    mv /runtime/app-key.tmp /runtime/app-key
fi
export APP_KEY="$(cat /runtime/app-key)"
php artisan migrate --force
exec php artisan serve --host=0.0.0.0 --port=8000
