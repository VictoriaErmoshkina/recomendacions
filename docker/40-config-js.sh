#!/bin/sh
# Пишет config.js из переменных окружения при старте контейнера
set -e
cat > /usr/share/nginx/html/config.js <<JS
window.APP_CONFIG = {
  SUPABASE_URL: "${SUPABASE_URL:-}",
  SUPABASE_ANON_KEY: "${SUPABASE_ANON_KEY:-}"
};
JS
