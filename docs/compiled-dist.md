# Pocket Chaos · dist/

## Ejecutar sin compilar / Run without building

Desde la raíz del repositorio / From the repository root

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

- [Pocket Chaos](http://127.0.0.1:8000/) → [Billiards Reality · Sandbox](http://127.0.0.1:8000/sandbox.html)

ES · Sirve el contenido de dist/ en la raíz del sitio. El enlace al sandbox y los iconos del manifiesto son relativos. Los HTML buscan /assets/, /icons/ y /manifest.webmanifest desde la raíz. Evita file:// y subdirectorios. La PWA necesita localhost, loopback o HTTPS. Abre primero el juego para registrar el service worker. Si ves una versión anterior, borra los datos del sitio en un perfil de prueba.

EN · Serve the contents of dist/ at the site root. The sandbox link and manifest icons are relative. HTML references /assets/, /icons/ and /manifest.webmanifest from the root. Avoid file:// and subdirectories. The PWA requires localhost, loopback or HTTPS. Open the game first to register the service worker. If stale content appears, clear site data in a test profile.

ES · En modo estático, el 404 de /api/v1/auth/csrf es esperado. Para cuentas, perfiles, sincronización y registro de partidas, dirige /api/ a [Django](../backend/README.md) en el mismo origen. Consulta [despliegue](../deploy/README.md).

EN · Static hosting returns an expected 404 for /api/v1/auth/csrf. For accounts, profiles, sync and run reporting, route /api/ to [Django](../backend/README.md) on the same origin. See [deployment](../deploy/README.md).

## Regenerar / Rebuild

ES · Usa Node según .nvmrc y pnpm según package.json, sin definir PUBLIC_BASE_PATH. Vite reemplaza dist/. Repite la prueba HTTP de ambas páginas y revisa las altas y bajas antes del commit. Conserva los cambios de fuentes y distribución juntos.

EN · Use Node from .nvmrc and pnpm from package.json with PUBLIC_BASE_PATH unset. Vite replaces dist/. Repeat the HTTP smoke test on both pages and review additions and deletions before committing. Keep source and distribution updates together.

```sh
pnpm install --frozen-lockfile
pnpm build
git add -A -- dist/
git diff --cached --stat -- dist/
```

ES · La demo antigua graficos.html sigue en las fuentes. Vite no la incluye en dist/. Para Billiards Reality usa sandbox.html.

EN · The old graficos.html demo remains in the source tree. Vite excludes it from dist/. Use sandbox.html for Billiards Reality.
