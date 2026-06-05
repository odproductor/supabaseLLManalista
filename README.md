# LLM Analista

Aplicación web para evaluar el **riesgo crediticio** de solicitantes de préstamos. Permite
administrar un registro de usuarios con sus datos financieros y obtener, mediante un LLM, un
veredicto sobre si el solicitante es un **buen deudor** o de **alto riesgo**, junto con el monto
máximo recomendado a prestar.

Desarrollé este proyecto como prueba técnica, cuidando la arquitectura (Clean Architecture +
SOLID), la experiencia de usuario y la seguridad de las llaves del proveedor de IA.

## Funcionalidades

- **Autenticación**: acceso con email/contraseña; sin sesión no se ve ningún dato.
- **CRUD de solicitantes** con un perfil financiero completo (datos personales, laborales, de
  vivienda y financieros), búsqueda por nombre o cédula y validación de formularios.
- **Análisis individual** por cédula y **desde la tabla** de usuarios.
- **Análisis en lote**, con opción de **omitir los que ya tienen veredicto**.
- **Veredicto del LLM**: aprobar / revisión manual / rechazar, con nivel de riesgo, puntaje
  0–100, factores clave y monto máximo recomendado.
- **Histórico/caché de veredictos**: cada evaluación se guarda; la tabla muestra el último
  veredicto y permite verlo al instante (sin volver a llamar al modelo) o re-analizar.
- **Panel** con métricas de la cartera: analizados vs. pendientes y distribución de veredictos.
- **UX cuidada**: modal de análisis con animación, estados de carga/vacío/error y notificaciones.

## Stack

- **React 19 + Vite + TypeScript**
- **Tailwind CSS** + componentes propios (estilo shadcn/ui)
- **TanStack Query** para estado del servidor y caché
- **React Hook Form + Zod** para formularios y validación
- **Supabase** (PostgreSQL + Auth + Edge Functions)
- **Google Gemini** como motor de evaluación (a través de una Edge Function)

## Arquitectura

El proyecto sigue **Clean Architecture** y principios **SOLID**, con las dependencias siempre
apuntando hacia el dominio:

```
src/
├── domain/          Entidades y contratos (interfaces). No depende de nada.
│   ├── entities/        User, RiskAssessment + lógica de negocio pura (DTI, etc.)
│   ├── repositories/    Puertos: IUserRepository, IAssessmentRepository
│   └── services/        Puerto: IRiskAssessmentService
├── application/     Casos de uso (orquestación) y DTOs de validación (Zod).
│   ├── dto/
│   └── use-cases/       CRUD de usuarios + evaluación (individual / lote / caché)
├── infrastructure/  Implementaciones concretas.
│   ├── supabase/        Cliente, repositorios, mappers, tipos de DB
│   └── risk/            EdgeRiskService (invoca la Edge Function de Gemini)
├── presentation/    UI: páginas, componentes, hooks, providers (auth, query).
└── container.ts     Composition root: inyección de dependencias.
```

Decisiones de diseño:

- **Inversión de dependencias (D):** los casos de uso dependen de interfaces del dominio, no de
  Supabase ni de Gemini. Cambiar el proveedor del LLM solo implica una nueva implementación de
  `IRiskAssessmentService`.
- **Responsabilidad única (S):** cada caso de uso hace una sola cosa; los mappers traducen entre
  la DB (snake_case) y el dominio (camelCase).
- **Composition root único:** todas las implementaciones se ensamblan en `container.ts`.
- **Seguridad:** la llamada al LLM ocurre en una Edge Function; la API key del proveedor nunca
  llega al cliente. El acceso a los datos está protegido por Auth + RLS.

## Puesta en marcha

### 1. Requisitos

- Node 20+
- Una cuenta de [Supabase](https://supabase.com)
- Una API key de [Google AI Studio](https://aistudio.google.com/app/apikey) (Gemini)

### 2. Instalar dependencias

```bash
npm install
```

### 3. Variables de entorno

```bash
cp .env.example .env
```

Completa con los datos de tu proyecto (Supabase → *Project Settings → API*):

```
VITE_SUPABASE_URL=https://TU-PROYECTO.supabase.co
VITE_SUPABASE_ANON_KEY=tu_publishable_key
VITE_RISK_FUNCTION=assess-risk
```

> Usa la *publishable key* (segura para el navegador), no la *secret key*. La URL es solo el
> dominio, sin `/rest/v1`.

### 4. Base de datos

En el **SQL Editor** de Supabase, ejecuta en orden:

1. `supabase/migrations/0001_init.sql` — tablas, tipos, trigger y RLS.
2. `supabase/migrations/0002_extended_profile.sql` — campos adicionales del perfil.
3. `supabase/migrations/0003_auth_rls.sql` — restringe el acceso a usuarios autenticados.
4. (opcional) `supabase/seed.sql` — 70 solicitantes de ejemplo.

> En una instalación nueva basta con `0001` (ya incluye los campos y políticas finales); las
> migraciones `0002`/`0003` son para actualizar una base creada con la versión inicial.

### 5. Autenticación

Crea tu usuario en **Authentication → Users → Add user** (con *Auto Confirm User* activado).
No hay registro público: las cuentas se gestionan desde el dashboard.

### 6. Edge Function (Gemini)

Despliega la función `assess-risk` (`supabase/functions/assess-risk/index.ts`) y configura el
secreto con tu API key:

```bash
supabase secrets set GEMINI_API_KEY=tu_api_key
supabase functions deploy assess-risk
```

(Opcional) `GEMINI_MODEL` por defecto es `gemini-2.5-flash`.

### 7. Ejecutar

```bash
npm run dev
```

## Modelo de datos

- **users**: solicitantes y su perfil financiero (ingresos, gastos, deuda, ahorros, score,
  créditos activos, atrasos, situación laboral, vivienda, etc.).
- **risk_assessments**: histórico de veredictos por usuario.

## Scripts

| Script            | Descripción                |
| ----------------- | -------------------------- |
| `npm run dev`     | Servidor de desarrollo     |
| `npm run build`   | Build de producción        |
| `npm run preview` | Previsualiza el build      |
| `npm run lint`    | Linter                     |
