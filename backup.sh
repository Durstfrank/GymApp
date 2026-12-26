#!/bin/bash
set -euo pipefail
umask 077
cd /opt/gymsocial/supabase
mountpoint -q /mnt/gymsocial || { echo "Disque de sauvegarde absent"; exit 1; }
export RESTIC_REPOSITORY=/mnt/gymsocial/restic RESTIC_PASSWORD_FILE=/opt/gymsocial/restic.key
restic cat config >/dev/null
test -d volumes/storage
tmp=$(mktemp -d ../dump.XXXXXXXX)
trap 'rm -rf -- "$tmp"' EXIT
docker compose exec -T db pg_dump -U postgres -d postgres -Fc > "$tmp/db.dump"
docker compose exec -T db pg_restore -l < "$tmp/db.dump" >/dev/null
docker compose exec -T db pg_dumpall -U postgres --roles-only > "$tmp/roles.sql"
test -s "$tmp/roles.sql"
restic backup --tag gymsocial "$tmp" .env docker-compose.yml volumes/storage volumes/functions
restic check
