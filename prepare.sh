#!/bin/bash
set -euo pipefail
umask 077
archive=$1
echo "664aaa59a486f715b0cf9e407b24b32a19e3b26d6d4e149b999101b56b3d3364  $archive" | sha256sum -c -
mkdir supabase
tar xzf "$archive" --strip-components=2 -C supabase supabase-self-hosted-v0.8.7/docker
cd supabase
cp .env.example .env
chmod 600 .env
sh utils/generate-keys.sh --update-env >/dev/null
sh utils/add-new-auth-keys.sh --update-env >/dev/null
grep -q '^SUPABASE_PUBLISHABLE_KEY=.' .env
sed -i '/^    ports:/,/^    [a-z]/s/^      - /      - 127.0.0.1:/' docker-compose.yml
test "$(grep -c '^      - 127.0.0.1:' docker-compose.yml)" = 3
