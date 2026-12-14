# Javier Fidalgo Photography

Portfolio de fotografía deportiva y editorial de Javier Fidalgo. La web reúne reportajes, galerías por categoría y un formulario de contacto. El panel de administración permite editar el contenido publicado y consultar los datos de audiencia.

[Ver el portfolio](https://javierfidalgophoto.es) · [Repositorio del backend](https://github.com/davidfidalgojim/photograph-portfolio-backend)

![Fotografía de portada del portfolio](public/portada-camiones.png)

## Qué incluye

- **Web pública** con portada, collage de trabajos destacados, reportajes recientes, «Sobre mí» y contacto.
- **Reportajes** con descripción, ficha del equipo fotográfico y galería ampliable.
- **Administración** de reportajes, fotografías, categorías, carrusel y contenido de portada.
- **Estadísticas** de visitas, fuentes de tráfico, países e interacciones con reportajes y fotografías.

## Desarrollo local

Requiere Node.js 24 y el backend en ejecución. La configuración de desarrollo apunta a `http://localhost:3002`.

```bash
npm ci
npm run dev
```

La web se abre en [localhost:5173](http://localhost:5173). El acceso al panel está en [localhost:5173/login](http://localhost:5173/login). La cuenta de administración se configura en el backend.

Para cambiar el origen de la API localmente, añade `VITE_API_URL` a un archivo `.env.development.local`. Las variables `VITE_*` se incluyen en el código que recibe el navegador.

## Estructura

| Carpeta | Contenido |
| --- | --- |
| `src/pages/site/` | Portada, categorías, reportajes y páginas públicas |
| `src/pages/` | Vistas públicas y rutas clásicas compatibles |
| `src/admin-pages/` | Pantallas de administración |
| `src/components/` | Componentes reutilizables y componentes del portfolio |
| `src/services/` | Cliente de API, tipos y operaciones de contenido |
| `src/hooks/`, `src/context/` | Estado, autenticación y lógica compartida |
| `public/` | Recursos estáticos |
| `tests/` | Comprobaciones de navegador con Playwright |

## Comprobaciones y despliegue

```bash
npm run lint
npm run build
```

Con la web y la API locales en ejecución, puedes ejecutar `node tests/landing.mjs` para comprobar los flujos principales. El despliegue construye el frontend con Vite y sirve los archivos con Nginx. Compose pasa `VITE_API_URL` en la compilación.

La actualización del servidor y el orden de despliegue se describen en la [guía del backend](https://github.com/davidfidalgojim/photograph-portfolio-backend/blob/main/DEPLOY.md).

## Créditos

Desarrollo de David Fidalgo Jiménez. Consulta [LICENSE](LICENSE) para las condiciones del repositorio. La foto predeterminada de «Sobre mí» es de [Eugene Chystiakov en Unsplash](https://unsplash.com/photos/man-in-black-leather-jacket-holding-black-camera-0pQ7RbMB3_k).
