# 🚀 PIE Challenger Frontend

Frontend de la plataforma **PIE Challenger**, desarrollado con **React + TypeScript + Vite**.

Permite a los usuarios:
- 🔐 Registrarse e iniciar sesión
- 🏆 Ver competiciones
- 👥 Crear y gestionar equipos
- 🔗 Unirse a equipos públicos o privados
- 🚪 Abandonar equipos
- 🔍 Buscar equipos disponibles
- 🌍 Usar la app en múltiples idiomas

---

# 🧱 Stack tecnológico

- ⚛️ React
- 🟦 TypeScript
- ⚡ Vite
- 🌍 i18next (traducciones)
- 🔀 React Router DOM
- 🎨 CSS modular
- 🐳 Docker
- 🔐 JWT Auth

---

# 📁 Estructura del proyecto

```txt
frontend/
├── public/
│   └── icons/
├── src/
│   ├── components/
│   ├── context/
│   ├── hooks/
│   ├── layout/
│   ├── pages/
│   ├── pages-staff/
│   ├── services/
│   ├── translations/
│   ├── App.tsx
│   ├── i18n.ts
│   └── main.tsx
├── .env
├── Dockerfile
├── nginx.conf
├── index.html
└── package.json
```

---

# ⚙️ Instalación

```bash
cd frontend
npm install
```

---

# 🔑 Variables de entorno

Crea un archivo `.env` en la raíz:

```env
VITE_API_URL=http://localhost:3002/api
```

⚠️ Importante:
- Deben empezar por `VITE_`
- Son variables de build (Vite)

---

# ▶️ Ejecutar en desarrollo

```bash
npm run dev
```

Disponible en:

```
http://localhost:5173
```

---

# 📦 Scripts disponibles

```bash
npm run dev
npm run build
npm run preview
npm run lint
```

---

# 🔌 Conexión con backend

```ts
import.meta.env.VITE_API_URL
```

Ejemplo:

```ts
apiFetch("/teams")
```

---

# 🔐 Autenticación

- Basada en JWT
- Gestionada con hooks/context
- Rutas protegidas con `ProtectedRoute`

---

# 🌍 Traducciones

Ubicación:

```
src/translations/
```

Uso:

```tsx
const { t } = useTranslation("teamFinder");

<h1>{t("title")}</h1>
```

Para añadir nuevas:

1. Crear JSON en:
```
translations/es/
translations/en/
```

2. Registrar en `i18n.ts`

3. Usar con `useTranslation("nombre")`

---

# 🧩 Componentes

Ubicación:

```
src/components/
```

Componentes disponibles:

- Alert
- Button
- Card
- Checkbox
- Countdown
- ErrorMessage
- FeatureCard
- Grid
- Input
- LanguageSelect
- Link
- Loading
- Modal
- Navbar
- ProtectedRoute
- Select
- Table
- TeamMemberModal
- TextArea

---

# 🧠 Hooks personalizados

Ubicación:

```
src/hooks/
```

## 🔑 Auth
- useAuth → login, registro, usuario actual

## 🏆 Competiciones
- useCompetitions → lista competiciones
- useCompetitionById → competición concreta
- useNextCompetition → próxima competición

## 👥 Equipos
- useCompetitionTeams → equipos por competición
- useMyTeamForCompetition → equipo del usuario
- useCreateTeam → crear equipo
- useUpdateTeam → editar equipo
- useTeamById → obtener equipo
- useLeaveTeam → salir de equipo

## 🛠️ Staff
- useCreateCompetition → crear competición
- useSyncTeamsToDomjudge → sincronizar equipos

## 🌍 Otros
- useLanguage → idioma

---

# 👨‍💻 Autores

Proyecto desarrollado para **PIE Challenger** con ❤️ del equipo **Challenger**
## Portada y collage

La portada usa el carrusel de la API. Si el carrusel está vacío, muestra la fotografía real incluida en public/portada-camiones.png. Desde Administración → Collage de trabajos destacados puedes asignar un reportaje publicado con portada a cada una de las seis posiciones. Una posición vacía se conserva al guardar. Las tarjetas de categoría abren el archivo de reportajes con el filtro aplicado. Los cuatro últimos reportajes con portada se ordenan por fecha del evento.

Para arrancar Vite en local, ejecuta npm.cmd run dev -- --host localhost --port 5173. Usa VITE_API_URL=http://localhost:3002 en .env.development.local si necesitas sustituir la configuración de desarrollo.

## Staff y cuadrícula de reportajes

En Administración → Presentación y SEO, configura el número total de últimos reportajes y las columnas de escritorio. Los valores iniciales son cinco y cinco. El formulario también permite editar el texto de portada y contacto, la presentación y los metadatos. Desde Administración se gestionan las imágenes del carrusel, las categorías y portadas, la publicación de reportajes, los seis huecos del collage y las redes y datos de contacto.

### Selección de reportajes de la landing

Abre Administración → Reportajes de la landing. El modo automático ordena por fecha. El modo manual permite elegir qué reportajes publicados con portada entran en la sección. En ambos puedes fijar reportajes y subirlos o bajarlos en la lista de fijados. La vista previa se actualiza al editar y respeta el límite y las columnas de Presentación y SEO. Guarda la selección cuando esté lista o descarta el borrador para recuperar los últimos cambios guardados.
