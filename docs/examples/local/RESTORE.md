# Example database and Storage backup/restore

This example assumes the docs-only local Compose layout and source project `burmese-demo`. First check Compose service and volume names. Use a protected working directory and shell with `umask 077`, encrypt files before transfer, and keep the original environment settings in a separate protected archive. Keep a consistent write window for database and files.

~~~bash
project=burmese-demo
backup="$HOME/ticket-backup"
umask 077
mkdir -p "$backup"
docker compose -p "$project" exec -T postgres sh -ec 'pg_dump -U "$POSTGRES_USER" -Fc "$POSTGRES_DB"' > "$backup/database.dump"
docker volume inspect "${project}_appstorage" --format '{{.Name}}'
docker run --rm --network none -v "${project}_appstorage:/source:ro" --entrypoint tar postgres:17-alpine -C /source -czf - . > "$backup/storage.tar.gz"
(cd "$backup" && sha256sum database.dump storage.tar.gz > SHA256SUMS && sha256sum -c SHA256SUMS)
~~~

For restoration, copy the local Compose example into an isolated directory. Use the original secret values and a new project name and free ports. Obtain the source app image and confirm its ID. Make a new Storage volume and declare it as external in `restore-storage.yml` beside `compose.yml`.

~~~yaml
volumes:
  appstorage:
    external: true
    name: ${DOC_RESTORE_VOLUME:?Set a new restore volume name}
~~~

~~~bash
target=doc-isolated-restore
backup="$HOME/ticket-backup"
(cd "$backup" && sha256sum -c SHA256SUMS)
export DOC_RESTORE_VOLUME="${target}_storage"
docker volume create "$DOC_RESTORE_VOLUME"
dc() { docker compose -p "$target" -f compose.yml -f restore-storage.yml "$@"; }
dc up -d --wait postgres redis mailpit
dc exec -T postgres sh -ec 'test "$(psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Atqc "select count(*) from pg_tables where schemaname=current_schema()")" = 0'
dc exec -T postgres sh -ec 'pg_restore --no-owner --exit-on-error -U "$POSTGRES_USER" -d "$POSTGRES_DB"' < "$backup/database.dump"
docker run --rm -i --network none -v "$DOC_RESTORE_VOLUME:/target" --entrypoint sh postgres:17-alpine -ec 'test -z "$(ls -A /target)"; tar -C /target -xzf -' < "$backup/storage.tar.gz"
dc up -d --no-build --wait --wait-timeout 300 all-in-one
dc ps
~~~

Compare restored counts and file hash totals, then try images, sign-in and a synthetic purchase in a separate browser profile. Avoid destructive volume removal. The local acceptance exercised a synthetic database and Storage round trip, and a separate same-machine recovery of encrypted installed data was recorded at the prior milestone. Cross-machine DPAPI transfer still has its own gate. [PostgreSQL documentation](https://www.postgresql.org/docs/17/app-pgrestore.html)
