# Build a separate image from the validated source

Use this path only when a verified image archive is unavailable or you are preparing a separate test build. Normal start uses the already installed image. Run in the root of the authorized Git clone. Allow registry access if the dependency cache is incomplete. The image recipe includes a locked Yarn install, compilation, TypeScript, SSR and Composer checks.

~~~bash
sha=$(git rev-parse '77a1d9d9539e3ec60c38d3ed1b7229ea4f44c9f1^{commit}')
stage=$(mktemp -d)
git archive "$sha" | tar -x -C "$stage"
docker build --pull=false -f "$stage/Dockerfile.burmese" \
  --build-arg SOURCE_REVISION="$sha" -t syuatelier/hi-events:burmese-v2.2.0-portable-preview-rebuild "$stage"
~~~

Check the resulting image label and ID and use the rebuilt tag only in a new isolated project. The build is reproducible from pinned source and lockfiles. Its image ID may differ from the prebuilt archive. Keep the existing running sites and release tags during this process. [Install examples](compose.yml) · [Version matrix](../../../DOCUMENTATION_MATRIX.md)
