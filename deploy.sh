#!/bin/bash
# Скрипт установки Климат 365 на Ubuntu 22.04 VPS
# Запускать от root: bash deploy.sh

set -e

echo "=== 1. Обновление системы ==="
apt update && apt upgrade -y

echo "=== 2. Установка Node.js 22 ==="
curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
apt install -y nodejs

echo "=== 3. Установка PM2 и Nginx ==="
npm install -g pm2
apt install -y nginx

echo "=== 4. Установка зависимостей проекта ==="
cd /var/www/klimat365
npm ci --include=dev

echo "=== 5. Сборка проекта ==="
npm run build

echo "=== 6. Запуск через PM2 ==="
pm2 start npm --name "klimat365" -- start -- -p 3225 -H 127.0.0.1
pm2 save
pm2 startup systemd -u root --hp /root

echo "=== 7. Настройка Nginx ==="
cat > /etc/nginx/sites-available/klimat365 << 'EOF'
server {
    listen 80;
    server_name klimat365.ru www.klimat365.ru;

    location / {
        proxy_pass http://127.0.0.1:3225;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_cache_bypass $http_upgrade;
    }

    # Статические файлы Next.js
    location /_next/static/ {
        proxy_pass http://127.0.0.1:3225;
        expires 365d;
        add_header Cache-Control "public, immutable";
    }

    location /images/ {
        proxy_pass http://127.0.0.1:3225;
        expires 30d;
        add_header Cache-Control "public";
    }
}
EOF

ln -sf /etc/nginx/sites-available/klimat365 /etc/nginx/sites-enabled/
nginx -t && systemctl restart nginx
systemctl enable nginx

echo ""
echo "=== Готово! Сайт запущен на http://$(curl -s ifconfig.me) ==="
echo "=== После настройки DNS для klimat365.ru запустите SSL: ==="
echo "=== apt install certbot python3-certbot-nginx -y ==="
echo "=== certbot --nginx -d klimat365.ru -d www.klimat365.ru ==="
