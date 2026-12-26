#!/bin/bash
set -euo pipefail
test "$EUID" = 0
source /etc/os-release
[[ "$ID" = ubuntu && "$VERSION_ID" = 24.04 ]]
test ! -e /opt/gymsocial || { echo "Installation existante, arrêt."; exit 1; }
src=$(dirname "$(realpath "$0")")
apt-get update
apt-get install -y curl ca-certificates python3 openssl jq nodejs restic
if ! command -v docker >/dev/null; then apt-get install -y docker.io docker-compose-v2; fi
docker compose version
systemctl enable --now docker
install -d -m 700 /opt/gymsocial
cd /opt/gymsocial
install -m 700 "$src"/{monitor.py,backup.sh} .
curl -fsSL --retry 2 https://codeload.github.com/supabase/supabase/tar.gz/refs/tags/self-hosted/v0.8.7 -o release.tar.gz
bash "$src/prepare.sh" release.tar.gz
cd supabase
docker compose config --format json | jq -e '[.services[].ports[]?.host_ip] | length == 3 and all(. == "127.0.0.1")' >/dev/null
docker compose up -d --wait --wait-timeout 300
umask 077
{ echo API_URL=http://127.0.0.1:8000; sed -n 's/^SUPABASE_PUBLISHABLE_KEY=/PUBLIC_KEY=/p' .env; echo HC_URL=; } > ../monitor.env
install -m 644 "$src"/gymsocial-{monitor,backup}.{service,timer} /etc/systemd/system/
install -Dm644 ../monitor.py /usr/local/lib/gymsocial-monitor.py
systemctl daemon-reload
echo 'Supabase local prêt. Minuteries désactivées.'
