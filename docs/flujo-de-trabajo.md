# 🔀 Flujo de trabajo: ramas, revisiones y CI

## Día a día

```bash
git switch main && git pull
git switch -c grupo-1/colisiones-bandas     # grupo-N/descripcion-corta
# ... trabajas, haces commits pequeños ...
pnpm check                                  # lint + tipos + tests, igual que CI
git push -u origin grupo-1/colisiones-bandas
```

Después abre un **Pull Request** hacia `main` en GitHub. La plantilla trae una checklist. Pide revisión a **alguien de otro grupo**.

- PR pequeños: menos de 400 líneas, como orientación (RNF-17).
- Mensajes de commit en inglés y en imperativo: `Add cushion restitution`, `Fix streak reset on foul`.
- Antes de fusionar, actualiza tu rama con `main` si GitHub lo pide.

## Qué comprueba CI (`.github/workflows/ci.yml`)

| Job | Qué hace |
|---|---|
| `frontend` | `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, tests con cobertura y `pnpm build` |
| `backend` | migraciones pendientes y `python manage.py test` |
| `secrets` | Gitleaks busca claves o contraseñas subidas por error |

Si CI falla, el PR no se puede fusionar. Abre el job en rojo en la pestaña **Checks** para ver qué ha fallado. `pnpm lint:fix` y `pnpm format` arreglan casi todo el estilo solos.

## Proteger `main` (lo hace una vez quien administra el repositorio)

Sigue el [protocolo común](../CONTRIBUTING.md) para el registro, las notas, el check adicional contributions y la configuración del ruleset existente. Las obligaciones de revisión y CI se aplican incluso mientras se configura GitHub.

## Normas que no se negocian

- Nada entra en `main` sin la revisión de alguien de otro grupo.
- No se sube código con tests rotos ni con errores de lint.
- Código, comentarios y mensajes de consola en inglés. Los textos del jugador van por el sistema de localización.
- Los tipos y eventos de `shared/` solo se cambian avisando a todos los grupos.
- Ningún recurso sin origen y licencia registrados.
- Ningún servicio de pago obligatorio.
