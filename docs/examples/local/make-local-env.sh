#!/usr/bin/env bash
set -Eeuo pipefail
if (( $# != 4 )); then
  printf 'Usage: %s PROJECT APP_PORT MAILPIT_PORT IMAGE\n' "$0" >&2
  exit 2
fi
project=$1
app_port=$2
mail_port=$3
image=$4
[[ "$project" =~ ^[a-z0-9][a-z0-9_-]*$ ]]
[[ "$app_port" =~ ^[1-9][0-9]{3,4}$ && "$mail_port" =~ ^[1-9][0-9]{3,4}$ ]]
(( app_port <= 65535 && mail_port <= 65535 && app_port != mail_port ))
[[ "$image" =~ ^[a-zA-Z0-9._:/@-]+$ ]]
umask 077
set -o noclobber
app_key=$(openssl rand -base64 32)
jwt_secret=$(openssl rand -hex 32)
ssr_secret=$(openssl rand -hex 32)
db_password=$(openssl rand -hex 32)
cat > .env <<EOF
DOC_PROJECT=$project
DOC_APP_PORT=$app_port
DOC_MAIL_PORT=$mail_port
DOC_APP_IMAGE=$image
DOC_APP_NAME='Hi.Events'
DOC_APP_KEY=base64:$app_key
DOC_JWT_SECRET=$jwt_secret
DOC_SSR_SECRET=$ssr_secret
DOC_DB_PASSWORD=$db_password
EOF
printf '%s\n' 'Created .env for a new installation. Keep it private.'
