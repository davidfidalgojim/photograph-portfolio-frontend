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