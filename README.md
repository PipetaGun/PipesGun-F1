# PipesGun F1 — sitio inicial

Sitio estático preparado para Cloudflare Pages, con un endpoint serverless en `functions/api/news.js`.

## Incluye
- Diseño responsive en español, negro/rojo.
- Noticias agregadas desde Google News RSS (consultas de Fórmula 1).
- Cada tarjeta conserva el enlace al artículo original y muestra el medio cuando el feed lo informa.
- Caché de noticias de 10 minutos.
- Enlaces provisionales al canal de YouTube.

## Publicación gratuita
1. Crear una cuenta gratuita en Cloudflare.
2. Crear un repositorio público o privado en GitHub y subir el contenido de esta carpeta.
3. En Cloudflare: Workers & Pages → Create → Pages → Connect to Git.
4. Elegir el repositorio.
5. Framework preset: None. Build command: dejar vacío. Build output directory: `/` (o `.` según la interfaz).
6. Deploy. Cloudflare asignará una dirección `*.pages.dev`.

## Antes de publicarla
- El enlace al canal `https://www.youtube.com/@PipesGun` ya está configurado en `app.js`.
- Revisar la salida RSS y las fuentes. Google News es un agregador; cada artículo lleva al sitio que lo publicó.
- El feed puede fallar temporalmente si el proveedor cambia o limita el RSS; la página muestra un aviso en ese caso.
- No se copian imágenes de artículos ni textos completos. Para añadir fotos, usar imágenes propias, licenciadas o con permiso.

## Estructura
- `index.html`
- `styles.css`
- `app.js`
- `functions/api/news.js`
