#!/usr/bin/env bash
# Starts the shared Postgres stack if needed: idempotent, safe to run from either repo's deploy.
# KEEP IDENTICAL IN LextaGoCMS and LextaGo. Usage: db/ensure.sh <env-file with POSTGRES_USER/PASSWORD/DB>
set -euo pipefail
ENV_FILE=${1:?usage: db/ensure.sh <env-file>}
cd "$(dirname "$0")"

docker network inspect lextago-db >/dev/null 2>&1 || docker network create lextago-db
docker volume inspect lextago_pgdata >/dev/null 2>&1 || docker volume create lextago_pgdata

# One-time migration: Postgres used to run inside the CMS stack on this same volume.
# Stop that container first so two Postgres servers never share one data directory.
if docker container inspect lextago-postgres-1 >/dev/null 2>&1; then
  echo "Stopping the old CMS-stack Postgres (lextago-postgres-1) — the lextago-db stack takes over its volume"
  docker stop -t 60 lextago-postgres-1 >/dev/null
  docker rm lextago-postgres-1 >/dev/null
fi

docker compose -p lextago-db --env-file "$ENV_FILE" -f docker-compose.yml up -d --wait --wait-timeout 120
