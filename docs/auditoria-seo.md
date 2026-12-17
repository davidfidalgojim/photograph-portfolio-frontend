# Auditoría SEO de Javier Fidalgo Photography

14 de diciembre de 2026 · [javierfidalgophoto.es](https://javierfidalgophoto.es/)

## Diagnóstico y prioridades

Se revisaron ambos repositorios, la navegación pública y de staff, la configuración de los contenedores, los modelos de publicación, las galerías, los metadatos de React y las respuestas públicas del servidor. La web utiliza React, TypeScript y Vite en una SPA servida por Nginx. NestJS, TypeORM y MariaDB proporcionan el catálogo, las fotos y los ajustes de publicación. Ambos repositorios partían de un árbol de trabajo limpio.

| Prioridad | Hallazgo inicial | Tratamiento |
|---|---|---|
| Alta | El sitemap público tenía 21 entradas. Incluía 17 reportajes, la portada y 3 alias que redirigían mediante React. Omitía las categorías. | Publicar la portada, las categorías con reportajes publicados y la URL canónica de cada reportaje. |
| Alta | `/sitemap-images.xml` respondía `200 text/html` porque la SPA absorbía la ruta. Google Imágenes carecía de un sitemap de fotos. | Crear un sitemap XML de imágenes y anunciar ambos sitemaps en `robots.txt`. |
| Alta | El HTML inicial solo tenía el título genérico. El SEO por ruta y la información para compartir dependían de metadatos parciales en React. | Añadir metadatos de marca al HTML y centralizar título, descripción, canonical, Open Graph, tarjetas de X y JSON-LD por ruta en React. |
| Alta | Todas las páginas de una categoría apuntaban a la primera como canonical. Una categoría inexistente respondía `200` y seguía siendo candidata a indexación tras el renderizado. | Emitir la canonical propia de cada página válida. Aplicar `noindex` al contenido inexistente o vacío tras confirmarlo. |
| Media | La ruta de acceso tenía `X-Robots-Tag` pero estaba bloqueada en `robots.txt`. Las rutas de recuperación y verificación carecían de esa cabecera. | Permitir que los buscadores lean el `noindex` y aplicar cabeceras a cuenta, staff, vistas clásicas y alias conservados. |
| Media | El JSON-LD de reportaje llevaba datos básicos, sin ubicación, migas de pan ni metadatos de galería. | Incorporar las categorías, fechas, ubicación, autor y objetos de imagen que existan en los datos públicos. |
| Media | Los recursos versionados se servían sin una regla específica de caché larga en la configuración del repositorio. | Comprimir recursos de texto y cachear archivos con huella de Vite. Conservar la revalidación del HTML y el HTTP 404 de recursos ausentes. |
| Baja | La vista clásica permitía cambiar de idioma conservando el `lang="es"` del documento. | Sincronizar el atributo con el idioma activo en la portada clásica y restaurarlo al salir. |

El dominio con `www` devolvió un 301 hacia la variante sin `www`. La canonical y los sitemaps siguen esa variante en producción. La auditoría pública identificó problemas de descubrimiento y señales contradictorias. El estado de indexación de Google o Bing requiere sus herramientas de propietario.

## SEO automático del catálogo

- **Portada.** Metadescripción configurada desde staff con texto de respaldo, URL canónica, fotografía de marca y datos `WebSite`, `WebPage` y `Person`. El grafo puede incluir el correo que ya muestra la portada, los perfiles públicos configurados, el logotipo existente y el retrato cuando lo ha añadido el propietario. La referencia a Madrid se usa en la descripción de respaldo y como lugar del evento solo cuando figura en el reportaje.
- **Categorías.** `CollectionPage` y migas de pan. La primera página usa `/topic/ID` y las siguientes usan su propio `?pagina=N`. Los parámetros de campaña o procedencia quedan fuera de la canonical. La navegación paginada conserva enlaces HTML.
- **Reportajes.** Se usa el título existente y la entradilla, con respaldo en la descripción o el lugar. La metadescripción se convierte en texto plano y se limita a 160 caracteres. La canonical reutiliza el enlace editorial y conserva el slug configurado o el que ya deriva del título. Las variantes con parámetros de foto y categoría conservan su funcionamiento.
- **Datos estructurados.** `Article`, `BreadcrumbList` e `ImageObject` describen el contenido disponible. La fecha de publicación procede del campo correspondiente o de la fecha de creación de un registro antiguo. La modificación usa la marca registrada por TypeORM cuando es válida. El lugar del evento se incluye como `Place`. Los objetos de imagen reutilizan las URLs originales, sus dimensiones y el ALT cuando existe. No se asignan valoraciones, sedes, áreas de servicio ni derechos de uso a partir de suposiciones.
- **Publicación.** Las dos consultas de sitemap filtran por `is_published` en cada solicitud. Una publicación nueva entra en el sitemap general y, si tiene fotos válidas, en el sitemap de imágenes. Una retirada desaparece de ambos. El de imágenes elimina duplicados entre portada y galería, escapa las URLs y respeta el máximo de 1.000 imágenes por página del protocolo de Google. No hacen falta nuevos campos, tareas periódicas ni migraciones. [Documentación de sitemaps de imágenes](https://developers.google.com/search/docs/crawling-indexing/sitemaps/image-sitemaps).
- **Fotografías.** La portada existente ya prioriza la primera imagen. La galería ya usa carga diferida, tamaños explícitos, `srcset` y el ALT del fotógrafo, con el título como respaldo. Las imágenes decorativas asociadas a un enlace que ya contiene el nombre del reportaje usan ALT vacío. Los nuevos metadatos se generan sin tocar archivos, resoluciones, transformaciones, recortes ni marcas de agua.

## Renderizado, idioma y rendimiento

El HTML inicial contiene un título, una descripción y una tarjeta genéricos del sitio. React aplica los datos específicos tras obtener el contenido público. Los rastreadores que no ejecutan JavaScript pueden ver la tarjeta genérica al compartir una categoría o un reportaje. Las páginas conocidas conservan sus rutas. Las categorías o los reportajes que no existen siguen recibiendo el HTML de la SPA con HTTP 200 y adquieren `noindex` al identificar el error. Un fallo temporal de API conserva la opción de reintentar sin añadir `noindex`. Los alias conservan su redirección de cliente. Resolver estos casos en la respuesta HTTP inicial requeriría decidir la ruta y el estado del contenido en servidor y cambiar la arquitectura de publicación. [SEO en sitios con JavaScript](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics) · [Directivas noindex](https://developers.google.com/search/docs/crawling-indexing/block-indexing).

La portada editorial, categorías y reportajes públicos se renderizan en español. La vista clásica mantiene su selector de español, inglés y francés. Como el selector usa preferencias del navegador y comparte la misma URL, el sitio carece de versiones independientes que puedan formar un juego recíproco de `hreflang`. Tampoco se crean páginas por idioma o páginas locales artificiales.

Vite conserva su división por rutas y la hoja de carga inicial. Nginx activa gzip para HTML y tipos de texto configurados a partir de 1 KB y permite caché inmutable solo para assets con huella. Los estilos compilados, las fuentes y la calidad de las imágenes quedan fuera de los cambios. Medir LCP, INP y CLS en producción requiere datos de usuarios o una prueba comparable tras el despliegue. FCP y TTFB también deben compararse con la versión desplegada en la misma red y región. No se obtuvo una muestra de usuarios ni se presenta una puntuación estimada.

## Verificación y medidas

| Comprobación | Antes | Resultado local |
|---|---|---|
| HTML compilado de Vite | 1,39 kB / gzip 0,58 kB | 2,46 kB / gzip 0,85 kB |
| JavaScript principal | 242,79 kB / gzip 76,99 kB | 242,79 kB / gzip 76,99 kB, redondeado |
| Paquete de iconos | 470,02 kB / gzip 121,89 kB | 470,02 kB / gzip 121,89 kB |
| Sitemaps declarados en robots | 1 | 2 |
| Sitemap de imágenes | HTTP 200 con HTML en producción | HTTP 200 con XML válido en la prueba de Nginx |
| Pruebas unitarias de backend | 8 | 12 |

- Frontend compilado con TypeScript y Vite. ESLint pasó. Backend compilado con Nest y sus cuatro suites de Jest pasaron. Las nuevas pruebas cubren rutas canónicas, deduplicación, escape de XML, el filtro de publicados y cómo se actualizan ambos mapas cuando el servicio publica o retira un reportaje, con un repositorio simulado.
- Nginx pasó la validación de configuración. Se probaron por HTTP ambos XML con el generador real y datos de prueba, las cabeceras de staff y cuenta, el reportaje sin `noindex`, el caché del HTML y de los assets, gzip y el 404 de un asset que no existe. Ambos Compose de producción pasaron `config --quiet`. Para el backend se usó el valor requerido de `BACKEND_PUBLIC_DIR` en la sesión de prueba. También se generó el SQL de MariaDB de las dos consultas con TypeORM y se comprobaron los filtros y tablas relacionadas.
- Chrome completó el recorrido de categoría a reportaje, la apertura y cierre de la galería, el canonical de una segunda página, la tarjeta social, el parseo de JSON-LD y las señales de indexación ante respuestas 404 y 500. También se verificaron las vistas clásicas, los alias a secciones, las pantallas de cuenta, las redirecciones de staff a login sin sesión, el selector de inglés y francés y el envío del formulario hasta la confirmación con una API simulada. No se registraron excepciones JavaScript en esos recorridos.
- Se compararon nueve pares de capturas a 1440, 768 y 390 píxeles. Siete fueron idénticos píxel a píxel. Solo hubo diferencias de rasterización puntuales en dos capturas de portada, sin diferencias de dimensiones ni distribución. Se usaron los mismos datos, se estabilizó la carga de las fotos y se comprobaron por separado la navegación y la galería.
- La validación externa de resultados enriquecidos queda pendiente hasta que el código esté desplegado. Que el JSON-LD se pueda analizar y represente el contenido no garantiza un resultado enriquecido. El servicio Docker local no estuvo disponible, así que los sitemaps se verificaron con datos de prueba y no se ejecutó una publicación con escritura en MariaDB ni una entrega real de correo. La auditoría de producción fue de solo lectura.

## Archivos

| Repositorio | Archivo | Motivo |
|---|---|---|
| Frontend | `src/pages/site/seo.ts` (nuevo) | Generación de URLs, descripciones y grafos JSON-LD. |
| Frontend | `src/pages/site/EditorialContent.tsx` | Metadatos de cada ruta y ciclo de vida de las etiquetas en la SPA. |
| Frontend | `src/pages/site/Editorial.tsx`, `Topic.tsx`, `Report.tsx` | Uso de los datos de portada, categorías y reportajes. |
| Frontend | `src/components/Resource.tsx`, `src/services/api.ts` | Disponibilidad del estado HTTP para decidir el `noindex` sin cambiar el mensaje ni el reintento. |
| Frontend | `src/pages/landing/LandingView.tsx` | Idioma del documento al usar el selector clásico. |
| Frontend | `index.html`, `public/robots.txt`, `nginx.conf` | Metadatos iniciales, descubrimiento, cabeceras, proxy XML y rendimiento. |
| Frontend | `docs/auditoria-seo.md` (nuevo) | Auditoría, resultados y pasos de puesta en producción. |
| Backend | `src/events/seo-sitemap.ts`, `src/events/seo-sitemap.spec.ts` (nuevos) | Generación XML y pruebas de regresión. |
| Backend | `src/events/events.service.ts`, `src/events/events.controller.ts` | Consultas de catálogo publicado y rutas XML. |

## Verificaciones después de desplegar

1. Desplegar primero el backend y después el frontend con la configuración de producción existente. Conservar `FRONTEND_URL=https://javierfidalgophoto.es` y la ruta actual de los archivos persistentes en `BACKEND_PUBLIC_DIR`. Comprobar HTTP 200 y tipo XML en ambos sitemaps, sus enlaces en `robots.txt` y las canonicals de una portada, una categoría paginada y un reportaje. Si alguna URL publicada se retira, comprobar la desaparición en los dos mapas.
2. En **Google Search Console**, añadir o reutilizar la propiedad de dominio y verificarla por DNS si hace falta. Enviar `/sitemap.xml` y `/sitemap-images.xml`. Inspeccionar la portada, una categoría y un reportaje para comparar el HTML renderizado, la canonical declarada y elegida, y la carga de imágenes. Revisar los informes de indexación, rendimiento de búsqueda web e imágenes y Core Web Vitals. [Verificación de propiedad](https://support.google.com/webmasters/answer/9008080) · [Informe de sitemaps](https://support.google.com/webmasters/answer/7451001) · [Inspección de URL](https://support.google.com/webmasters/answer/12482179).
3. En **Bing Webmaster Tools**, añadir o importar la propiedad verificada, enviar ambos sitemaps y usar la inspección de URL sobre las mismas páginas. [Ayuda de Bing Webmaster Tools](https://www.bing.com/webmasters/help/?topicid=2141dfab) · [Inspección de Bing](https://www.bing.com/webmasters/help/url-inspection-55a30305).
4. Probar un reportaje en **Rich Results Test** para comprobar si Google reconoce tipos compatibles y en **Schema Markup Validator** para comprobar el vocabulario de Schema.org. Ejecutar **PageSpeed Insights** en portada, categoría y reportaje con el mismo dispositivo y condiciones al comparar resultados. Separar las métricas de campo de las de laboratorio. [Herramientas de datos estructurados](https://developers.google.com/search/docs/appearance/structured-data) · [PageSpeed Insights](https://pagespeed.web.dev/).
5. Si el negocio presta servicios en persona y cumple los requisitos, completar **Google Business Profile** con su nombre real, URL, información de contacto pública y las zonas concretas donde trabaja. En un negocio que se desplaza para prestar servicio y no atiende en su domicilio, usar la modalidad de área de servicio y ocultar la dirección. [Requisitos del perfil](https://support.google.com/business/answer/3039617) · [Áreas de servicio](https://support.google.com/business/answer/9157481).

El sitio conserva sus estadísticas propias. La auditoría no añade Google Analytics, identificadores de verificación, rastreadores ni credenciales. El límite futuro que merece revisión es la división de los XML si el catálogo llega a superar los límites del protocolo de sitemaps.
