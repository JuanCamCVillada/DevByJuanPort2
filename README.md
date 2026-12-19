# Backend DevByJuan

    bun install
    bun run hash      # pide la contraseña y la guarda en .env
    bun run dev       # http://localhost:3000 y /admin
    bun test          # usa lo último compilado; `bun run test` compila antes
    bun run build && bun run start   # producción, detrás de HTTPS
    bun run backup    # copia base e imágenes a backups/

Frontend en Astro (`src/pages`, `src/components`, `src/styles`). Panel, API y subidas en Hono (`src/app.ts`), servidos por el mismo proceso.
Lectura: `GET /api/proyectos`, `GET /api/bitacora`, `GET /api/bitacora/:slug`.
El retrato (`assets/Retrato.png`) y la mano (`img/Frame 1.png`) se optimizan al compilar; la columna de adornos del hero se arma con `assets/svg/` en `src/components/HeroArt.astro`. El diseño de partida está en `FRONT INSP/`.

Variables: `ADMIN_PASSWORD_HASH`, `PORT`, `HOST`, `DATA_DIR` (data).
