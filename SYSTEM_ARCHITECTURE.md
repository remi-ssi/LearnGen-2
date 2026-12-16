# LearnGen — System Overview, Architecture, and Deployment Documentation

---

## 1. System Overview and Purpose

### 1.1 Executive Summary

**LearnGen** is an AI-powered adaptive study session generator and learning management platform designed to transform raw study materials—or user-defined topics—into structured, interactive study sessions grounded in evidence-based cognitive learning techniques.

Built on a modern **Laravel 12 + Inertia.js 2 + React 18** full-stack foundation backed by **PostgreSQL** and **Google Gemini**, LearnGen eliminates the manual friction of organizing dense reading materials into actionable study plans. Learners upload documents (PDF, DOCX, or TXT) or describe a topic, configure their available time and difficulty level, and let the system asynchronously synthesize personalized **Pomodoro study plans** or **Leitner spaced-repetition flashcard decks**.

### 1.2 Problem Statement and Purpose

Students and self-directed learners frequently struggle with three bottlenecks when preparing from lecture notes, textbooks, or technical documents:

1. **Preparation Overhead:** Manually summarizing documents into timed study blocks or writing flashcards consumes time that could be spent actively studying.
2. **Passive Review Inefficiency:** Re-reading static documents yields lower retention than structured active recall and time-boxed focus intervals.
3. **Lack of Progress Visibility:** Ad-hoc study tools rarely track planned vs. actual study time, card mastery progression, or session completion history in one unified workspace.

LearnGen addresses these challenges by combining **automated document ingestion**, **structured LLM synthesis**, **interactive technique-specific study players**, and **weekly study analytics** inside a single web application.

### 1.3 Core Capabilities & Pedagogical Techniques

LearnGen currently operationalizes two established learning methodologies:

| Technique | Pedagogical Mechanism | AI-Generated Output | Interactive Experience |
| :--- | :--- | :--- | :--- |
| **Pomodoro Technique** | Time-boxed focus intervals alternating with restorative breaks to sustain attention and prevent cognitive fatigue. | 2–5 sequential `task` phases interleaved with `break` phases, each containing a title, short description, study goal, duration, and 2–4 structured `contentBlocks` (heading, summary, and key bullet points) calibrated to the user's available time. | Interactive countdown timer, automatic phase progression (`task` → `break` → `task`), structured reading blocks per phase, and persistent progress saving. |
| **Leitner System** | Spaced-repetition active recall using progressive mastery boxes where difficult cards are reviewed more frequently and mastered cards move to higher boxes. | A targeted deck of 1–70 concise Q&A flashcards (`question`, `answer`, initial `box: 1`), along with a session overview and key focus areas. | Interactive flashcard player tracking card-by-card box levels (`box_level`), review outcomes (`correct` / `incorrect`), turn scheduling (`nextReviewTurn`), and persistent progress. |

### 1.4 Dual Input Modes & Feature Matrix

Learners can generate sessions through two input workflows:

- **Document Upload Mode (`file`):** Accepts `.pdf`, `.docx`, and `.txt` files up to **10 MB**. The backend validates MIME types, file extensions, and binary signatures (magic bytes) before extracting and sanitizing up to 80,000 characters of clean text.
- **Topic Prompt Mode (`topic`):** Accepts a topic title (up to 255 characters) and a detailed description (up to 3,000 characters), enabling study generation without requiring an existing document.

#### Core Application Modules

| Module | Route(s) | Purpose |
| :--- | :--- | :--- |
| **Landing Page** | `/` | Public marketing and entry portal introducing LearnGen. |
| **Authentication & Account Security** | `/register`, `/login`, `/auth/google/*`, `/verify-email`, `/forgot-password`, `/reset-password/otp/*` | Email/password registration with 6-digit OTP verification, Google OAuth 2.0 SSO, OTP-based password reset, account lockout, and encrypted credential transport. |
| **Analytics Dashboard** | `/dashboard` | Weekly planned vs. actual study hours chart (Recharts), Pomodoro vs. Leitner session counts, total study minutes, and recent session cards. |
| **Session Generator** | `/sessions`, `POST /session/generate` | Configures technique, difficulty (`easy`, `medium`, `hard`), available time (min 10 mins), card count (1–70 for Leitner), and input source; dispatches asynchronous generation. |
| **Interactive Study Players** | `/sessions/pomodoro/{session}`, `/sessions/leitner/{session}` | Dedicated UI workspaces with progress auto-save (`POST /session/{session}/pomodoro/progress`, `POST /session/{session}/leitner/progress`), completion, and termination controls. |
| **Library & History** | `/library`, `/history` | Organizes active, completed, and terminated study sessions for resumption, review, or deletion (`DELETE /session/{session}`). |
| **Profile Management** | `/profile` | Allows users to update personal details, change passwords, or permanently delete their account with password confirmation. |

### 1.5 Resource Governance & Usage Limits

To protect external AI API quotas and prevent abuse, `SessionController::generate` enforces a **daily quota of 10 non-failed study session generations per user** (returning HTTP `429 Too Many Requests` when exceeded), alongside route-level rate limiting on authentication and verification endpoints.

---

## 2. Architectural Foundation and Technology

### 2.1 High-Level System Architecture

LearnGen follows a **Monolithic Full-Stack Hybrid (Server-Driven SPA)** architecture powered by **Laravel 12** and **Inertia.js 2.0**. Instead of maintaining a separate REST/GraphQL backend and a decoupled client-side router, Laravel controllers handle routing, authorization, database queries, and business logic, and return **Inertia responses** that hydrate **React 18** page components directly with typed JSON props.

Long-running AI generation workloads are decoupled from the HTTP request/response lifecycle using **Laravel's Database Queue** (`GenerateStudySession` job), while the frontend monitors progress via lightweight polling and a global toast notification provider (`SessionGenerationProvider`).

```mermaid
flowchart TB
    subgraph Client["Client Browser (React 18 + Inertia.js 2)"]
        UI["React Pages & Components\n(Dashboard, Sessions, Pomodoro, Leitner, Library)"]
        Crypto["Web Crypto API\n(RSA-OAEP + AES-256-GCM)"]
        Toast["SessionGenerationProvider\n(Status Polling & Notifications)"]
    end

    subgraph WebServer["Application Container (Apache + PHP 8.3 / Laravel 12)"]
        MW["Middleware Pipeline\n(TrustProxies, ForceHttps, DecryptAuthPayload,\nCheckSessionExpiry, HandleInertiaRequests)"]
        Ctrl["Controllers\n(SessionController, Auth/*, GoogleAuthController)"]
        Svc["Service Layer\n(StudySessionService, DocumentTextExtractor,\nGeminiService, OtpService, AuthPayloadCipher)"]
        Mail["BrevoApiTransport\n(Custom Symfony Mailer)"]
        Worker["Queue Worker\n(GenerateStudySession Job)"]
    end

    subgraph DataLayer["Persistence & Storage"]
        PG[("PostgreSQL\nApp Tables, Sessions,\nCache, Queue Jobs")]
        FS["Local Filesystem\n(storage/app/private/materials & temp)"]
    end

    subgraph External["External Cloud Services"]
        Gemini["Google Gemini API\n(v1beta generateContent)"]
        GoogleOAuth["Google OAuth 2.0\n(Socialite)"]
        Brevo["Brevo Transactional Email API\n(v3/smtp/email)"]
    end

    UI <-->|"Inertia XHR / JSON Props"| MW
    Crypto -->|"Encrypted Auth Payload"| MW
    Toast -->|"GET /session/generation/{jobId}/status"| MW
    MW --> Ctrl
    Ctrl --> Svc
    Ctrl -->|"Dispatch Job"| PG
    Worker -->|"Poll & Execute"| PG
    Worker --> Svc
    Svc -->|"Store & Extract Files"| FS
    Svc <-->|"Read / Write Transactions"| PG
    Svc -->|"HTTPS POST (Fallback Chain)"| Gemini
    Ctrl <-->|"OAuth Redirect / Callback"| GoogleOAuth
    Svc --> Mail -->|"HTTPS POST"| Brevo
```

---

### 2.2 Complete Technology Stack

| Layer | Technology | Version / Spec | Role in System |
| :--- | :--- | :--- | :--- |
| **Backend Framework** | Laravel Framework | `^12.0` (PHP `^8.2`, Runtime `8.3`) | Core MVC framework, routing, middleware, validation, queues, caching, and database transactions. |
| **SPA Bridge** | Inertia.js (`inertiajs/inertia-laravel` & `@inertiajs/react`) | `^2.0` | Connects Laravel controllers to React pages without a separate REST API layer; handles client-side navigation and shared props. |
| **Frontend Library** | React & React DOM | `^18.2.0` | Component-based interactive UI for study players, dashboards, and authentication forms. |
| **Build Tool** | Vite (`vite`, `laravel-vite-plugin`, `@vitejs/plugin-react`) | `^7.0.7` (Node 22) | Fast HMR in development and optimized static asset bundling (`public/build`) for production. |
| **Styling & UI** | Tailwind CSS, `@tailwindcss/forms`, Headless UI, Lucide React | TW `^3.2.1` / `@tailwindcss/vite ^4.0`, Headless UI `^2.0`, Lucide `^1.17` | Utility-first styling, accessible unstyled interactive primitives, and crisp iconography. |
| **Data Visualization** | Recharts | `^3.8.1` | Renders weekly study analytics (planned vs. actual hours) on the Dashboard. |
| **Routing Helper** | Tightenco Ziggy | `^2.0` | Exposes named Laravel routes safely to React components. |
| **HTTP Client** | Axios | `^1.11.0` | Handles asynchronous JSON requests (session generation submission, status polling, progress saves). |
| **Primary Database** | PostgreSQL | `16-alpine` (local) / Managed PG (Render) | Primary relational store, plus backing store for sessions, cache, and queue jobs. |
| **AI / LLM Engine** | Google Gemini REST API (`v1beta`) | `gemini-2.5-flash` (default) + fallbacks | Synthesizes structured JSON Pomodoro plans and Leitner flashcard decks. |
| **Document Parsing** | `spatie/pdf-to-text` + `poppler-utils` (`pdftotext`), `smalot/pdfparser`, `phpoffice/phpword` | `^1.54` / `^2.12` / `^1.1` | Multi-format text extraction from PDF (native binary with pure-PHP fallback), DOCX, and TXT files. |
| **Authentication** | Laravel Breeze, Laravel Sanctum, Laravel Socialite | Breeze `^2.4`, Sanctum `^4.0`, Socialite `^5.26` | Session authentication, Google OAuth 2.0 integration, and CSRF-protected auth flows. |
| **Transactional Email** | Custom `BrevoApiTransport` (Symfony Mailer) | Brevo API v3 | Delivers 6-digit OTP emails for email verification and password resets over HTTPS. |
| **Testing & Quality** | PHPUnit, Laravel Pint, Mockery, Faker, Collision | PHPUnit `^11.5`, Pint `^1.24` | Automated feature/unit testing and PSR-12/Laravel code formatting. |

---

### 2.3 Backend Architecture

LearnGen's Laravel backend is organized into clean, single-responsibility layers under `learngen/app/`:

1. **Routing Layer (`routes/`):**
   - `web.php`: Public entry route (`/`) and includes `auth.php` and `authenticated.php`. Health check endpoint `/up` is registered in `bootstrap/app.php`.
   - `auth.php`: Guest-only routes (login, register, Google OAuth, forgot/reset password via OTP) and authenticated-only account routes (email OTP verification, password confirmation, logout).
   - `authenticated.php`: Protected by `['auth', 'verified', 'check.session.expiry']`, serving Dashboard, Library, History, Sessions, Study Players, Progress endpoints, and Profile management.
2. **Middleware Pipeline (`app/Http/Middleware/`):**
   - `TrustProxies(at: '*')`: Ensures accurate scheme and client IP detection behind reverse proxies (e.g., Render load balancers).
   - `ForceHttps`: Redirects non-HTTPS traffic to HTTPS outside `local` environments and sets strict `Cache-Control: no-store, no-cache, must-revalidate, max-age=0, private` headers to prevent sensitive page caching.
   - `DecryptAuthPayload`: Intercepts `POST /login` and `POST /register` to transparently decrypt hybrid-encrypted credential payloads before validation.
   - `CheckSessionExpiry`: Enforces explicit session expiration timestamps (`session.expires_at`), logging out and flushing expired sessions.
   - `HandleInertiaRequests`: Shares authenticated user context, flash messages, and public encryption keys with the React frontend.
3. **Service Layer (`app/Services/`):**
   - `StudySessionService`: Orchestrates file storage, text extraction, Gemini prompting, output validation, and atomic multi-table database persistence (`DB::transaction`).
   - `DocumentTextExtractor`: Performs deep file validation (size ≤ 10 MB, extension-to-MIME matching, `%PDF` header check, DOCX ZIP structure `[Content_Types].xml` + `word/document.xml` check, null-byte binary detection for TXT), extracts text, cleans control characters/HTML entities, and deletes temporary files.
   - `GeminiService`: Constructs technique-specific strict-JSON prompts, executes HTTP calls with a multi-model fallback chain, parses/repairs markdown-wrapped or nested JSON responses, and normalizes schemas into guaranteed frontend-safe structures.
   - `AuthPayloadCipher`: Implements hybrid RSA-OAEP + AES-256-GCM encryption/decryption for authentication payloads.
   - `OtpService`: Issues cryptographically random 6-digit OTPs (`random_int`), stores SHA-256 hashes in `otp_tokens` with expiration and cooldown controls, and verifies using timing-safe `hash_equals`.
   - `SessionExpiryService`: Computes deterministic session expiry timestamps.
4. **Background Job Layer (`app/Jobs/GenerateStudySession.php`):**
   - Implements `ShouldQueue` with `$timeout = 300` seconds (5 minutes) and `$tries = 3`.
   - Tracks lifecycle transitions (`pending` → `processing` → `completed` / `failed`) in `session_generation_jobs` and guarantees cleanup of temporary uploaded files in a `finally` block.

---

### 2.4 AI Generation & Document Extraction Pipeline

Because LLM calls can take 10–60+ seconds and may encounter transient rate limits, LearnGen executes generation asynchronously:

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant React as React UI + Toast Provider
    participant Ctrl as SessionController
    participant DB as PostgreSQL
    participant Job as GenerateStudySession Worker
    participant Ext as DocumentTextExtractor
    participant AI as GeminiService (Google Gemini)

    User->>React: Submit Study Form (File or Topic)
    React->>Ctrl: POST /session/generate
    Ctrl->>DB: Check daily quota (< 10 jobs today)
    Ctrl->>DB: Insert session_generation_jobs (status: pending)
    Ctrl->>DB: Dispatch GenerateStudySession to jobs table
    Ctrl-->>React: HTTP 202 Accepted { job_id }

    loop Every few seconds until terminal state
        React->>Ctrl: GET /session/generation/{jobId}/status
        Ctrl->>DB: Query status (auto-expire if stale > 10m)
        Ctrl-->>React: { status, result | error }
    end

    Job->>DB: Update status = processing
    alt Input Mode == file
        Job->>Ext: Validate magic bytes & extract text (pdftotext -> PdfParser / PhpWord)
        Ext-->>Job: Cleaned text (<= 80,000 chars)
    end
    Job->>AI: generateStudySession(input)
    Note over AI: Model Fallback Chain (2s backoff):<br/>preferred -> gemini-2.5-flash -> gemini-2.0-flash<br/>-> gemini-1.5-flash -> gemini-1.5-pro
    AI-->>Job: Strict JSON (Pomodoro phases or Leitner cards)
    Job->>AI: normalizeStudySession() & validate non-empty output
    Job->>DB: Atomic Transaction: insert materials, extracted_contents,<br/>study_sessions, pomodoro|leitner (+ flashcards & leitner_tasks)
    Job->>DB: Update session_generation_jobs (status: completed, result_data)
    React->>User: Toast notification + redirect to Study Player
```

#### Key Resilience Mechanisms in the Pipeline
- **Dual PDF Extraction Fallback:** `DocumentTextExtractor` first invokes the fast native `pdftotext` binary (`poppler-utils` via `spatie/pdf-to-text`). If the binary is missing (e.g., on Windows local dev environments), it transparently falls back to pure-PHP `smalot/pdfparser`.
- **Multi-Model Gemini Fallback:** If the configured model returns quota exhaustion, high demand, rate limits, `404`/`unsupported`, or payload size errors, `GeminiService` waits 2 seconds and iterates through `gemini-2.5-flash`, `gemini-2.0-flash`, `gemini-1.5-flash`, and `gemini-1.5-pro`.
- **Truncation & Schema Guardrails:** Responses terminated by `MAX_TOKENS` raise an explicit error. Before any database write occurs, `StudySessionService` validates that Pomodoro sessions contain at least one phase and Leitner sessions contain at least one flashcard, preventing partial or corrupted records.
- **Stale Job Recovery:** `SessionController::generationStatus` automatically marks orphaned jobs stuck in `pending`/`processing` for over 10 minutes (with no matching entry in `jobs`) as `failed`, preventing infinite client polling.

---

### 2.5 Frontend Architecture

The frontend resides in `learngen/resources/js/` and is compiled with **Vite 7**:

- **Entry Point (`app.jsx`):** Bootstraps `createInertiaApp`, dynamically resolves page components via `import.meta.glob('./Pages/**/*.jsx')`, and wraps the entire application tree in `<SessionGenerationProvider>` so background generation notifications persist seamlessly across Inertia page navigations.
- **Page Views (`Pages/`):**
  - `Index.jsx` (Landing), `Dashboard.jsx` (Recharts analytics + recent sessions), `Sessions.jsx` (Generator form), `PomodoroSession.jsx` (Timer + phase content blocks), `LeitnerSession.jsx` (Box-based spaced repetition player), `Library.jsx`, `SessionHistory.jsx`, `Profile/Edit.jsx`, and `Auth/*` (`Login`, `Register`, `VerifyEmailOtp`, `ForgotPassword`, `ResetPassword`, `ConfirmPassword`).
- **Reusable Components (`Components/` & `Layouts/`):** Includes `AuthenticatedLayout.jsx`, `AuthLayout.jsx`, `AuthBrandingPanel.jsx`, `SessionGenerationToast.jsx`, `ThemeToggle.jsx`, `Modal.jsx`, `Dropdown.jsx`, and form primitives.
- **Client-Side Cryptography (`lib/authPayloadCipher.js`):** Uses the browser's native **Web Crypto API** (`window.crypto.subtle`) to generate a 256-bit AES-GCM key and 12-byte IV, encrypt the login/registration JSON payload, encrypt the AES key with the server's RSA-OAEP public key, and submit the base64-encoded envelope.

---

### 2.6 Database Schema & Relational Data Model

LearnGen uses **PostgreSQL** with 18 versioned migrations (`learngen/database/migrations/`). Notably, PostgreSQL serves both **domain persistence** and **application infrastructure** (`sessions`, `cache`, `jobs`, `failed_jobs`).

```mermaid
erDiagram
    users ||--o{ materials : "uploads / owns"
    users ||--o{ study_sessions : "creates"
    users ||--o{ session_generation_jobs : "queues"
    users ||--o{ otp_tokens : "verifies via"

    materials ||--o| extracted_contents : "has text"
    materials ||--o{ study_sessions : "powers"
    materials ||--o{ flashcards : "generates"

    study_sessions ||--o| pomodoro : "configures (1:1)"
    study_sessions ||--o| leitner : "configures (1:1)"
    study_sessions ||--o{ leitner_tasks : "tracks"

    flashcards ||--o{ leitner_tasks : "reviewed in"

    users {
        bigint id PK
        string first_name
        string last_name
        string email UK
        timestamp email_verified_at
        string password
        int failed_login_attempts
        timestamp locked_until
    }

    materials {
        bigint material_id PK
        bigint user_id FK
        string title
        string file_type
        string file_path
        timestamptz uploaded_at
    }

    extracted_contents {
        bigint content_id PK
        bigint material_id FK
        text extracted_text
        timestamptz created_at
    }

    study_sessions {
        bigint session_id PK
        bigint material_id FK
        bigint user_id FK
        string session_type
        string status
        timestamptz created_at
        timestamptz completed_at
    }

    pomodoro {
        bigint session_id PK,FK
        int work_interval
        int break_interval
        int cycles
        int duration
        json session_data
    }

    leitner {
        bigint session_id PK,FK
        string deck_name
        json session_data
    }

    flashcards {
        bigint card_id PK
        bigint material_id FK
        string front
        string back
        int interval
        timestamp last_review_at
    }

    leitner_tasks {
        bigint ltask_id PK
        bigint session_id FK
        bigint flashcard_id FK
        smallint box_level
        string result
        int order_no
        timestamp reviewed_at
    }

    session_generation_jobs {
        uuid id PK
        bigint user_id FK
        string status
        json validated_data
        string file_path
        json result_data
        text error_message
    }

    otp_tokens {
        bigint id PK
        bigint user_id FK
        string email
        string purpose
        string otp_hash
        timestamp expires_at
        timestamp used_at
    }
```

#### Hybrid Relational + JSON Design
- **Normalized relational tables** (`materials`, `study_sessions`, `flashcards`, `leitner_tasks`) enforce referential integrity with `CASCADE` deletes and support indexed analytics queries (e.g., weekly aggregates, active vs. completed history).
- **Semi-structured JSON columns** (`pomodoro.session_data`, `leitner.session_data`, `session_generation_jobs.result_data`) store rich, nested AI-generated structures (such as `contentBlocks`, `focusAreas`, and live timer/card states) without requiring brittle join tables for deeply nested study content.

---

### 2.7 Security & Authentication Architecture

LearnGen implements defense-in-depth across transport, authentication, file handling, and session management:

| Security Control | Implementation Details |
| :--- | :--- |
| **Application-Layer Auth Encryption** | `authPayloadCipher.js` + `DecryptAuthPayload` middleware + `AuthPayloadCipher` service encrypt login/registration credentials client-side using **RSA-OAEP + AES-256-GCM** before transmission, protecting credentials even if TLS is terminated at intermediate proxies. |
| **Multi-Provider Authentication** | Supports standard email/password (bcrypt with 12 rounds) and **Google OAuth 2.0** (`GoogleAuthController` via Laravel Socialite stateless flow, auto-verifying Google emails). |
| **OTP Verification & Password Reset** | 6-digit numeric OTPs generated via `random_int()`, stored strictly as **SHA-256 hashes**, verified with timing-safe `hash_equals()`, single-use (`used_at`), and delivered over HTTPS via **Brevo API v3**. |
| **Brute-Force & Abuse Protection** | Account lockout after repeated failed logins (`User::recordFailedLoginAttempt` sets `locked_until`), combined with named `RateLimiter` rules (`login`: 10/min per IP & 5/min per email; `register`: 5/min; `verification`: 6/min; `api`: 60/min). |
| **Session Lifecycle & Transport Security** | `ForceHttps` enforces HTTPS in non-local environments and disables browser caching (`no-store`); `CheckSessionExpiry` enforces server-side session TTLs; sessions regenerate on login and invalidate on logout/account deletion. |
| **Strict File Ingestion Validation** | `DocumentTextExtractor` verifies file size (≤ 10 MB), enforces exact extension-to-MIME correspondence, inspects `%PDF` headers, validates DOCX ZIP internal XML manifests, and rejects null-byte binary files masquerading as `.txt`. |

---

## 3. Deployment Strategy and Rationale

### 3.1 Containerization Strategy (`Dockerfile`)

LearnGen uses a **two-stage Docker build** (`Dockerfile` at the repository root) to separate frontend build tooling from the PHP production runtime:

1. **Stage 1 — Frontend Asset Builder (`node:22-alpine AS assets`):**
   - Uses Node 22 (required by Vite 7) on Alpine Linux for minimal footprint.
   - Copies `package.json` and `package-lock.json` first to leverage Docker layer caching with `npm ci`.
   - Compiles React/Tailwind assets via `npm run build` into `public/build`.
2. **Stage 2 — Production Runtime (`php:8.3-apache`):**
   - Installs system dependencies (`libpq-dev`, `libzip-dev`, `libxml2-dev`, `libpng-dev`, `libonig-dev`, and **`poppler-utils`** for native `pdftotext` PDF extraction).
   - Compiles and enables PHP extensions: `pdo_pgsql`, `pgsql`, `zip`, `xml`, `mbstring`, `gd`, `bcmath`, `pcntl`.
   - Enables Apache `mod_rewrite` and reconfigures `DocumentRoot` to `/var/www/html/public` with `AllowOverride All`.
   - Copies Composer 2, installs production-only PHP packages (`composer install --no-dev --optimize-autoloader`), copies compiled Vite assets from Stage 1, and assigns `www-data` ownership to `storage` and `bootstrap/cache`.
   - Exposes port `10000` (Render's default container port) and delegates startup to `docker-entrypoint.sh`.

### 3.2 Startup & Runtime Lifecycle (`learngen/docker-entrypoint.sh`)

Every container boot executes an automated, idempotent initialization sequence:

1. **Dynamic Port Binding:** Reads `${PORT:-10000}` and patches Apache's `ports.conf` and `000-default.conf` so the container seamlessly adapts to PaaS-assigned ports.
2. **Storage & Framework Optimization:** Creates the public storage symlink (`php artisan storage:link || true`) and warms Laravel's production caches (`config:cache`, `route:cache`, `view:cache`).
3. **Database Configuration Guardrail:** Explicitly checks if `DB_CONNECTION=pgsql` is set without `DATABASE_URL`/`DB_URL` while pointing at `localhost`, emitting an actionable error log to simplify cloud debugging.
4. **Automated Schema Migrations:** Runs `php artisan migrate --force` so schema changes apply automatically on every deployment without manual SSH intervention.
5. **Process Execution:** Hands off PID 1 to `exec apache2-foreground` for proper signal handling (`SIGTERM`) and container lifecycle management.

### 3.3 Cloud Hosting Topology (Render) & Local Parity (Docker Compose)

#### Production Blueprint (`render.yaml`)
LearnGen uses **Infrastructure-as-Code** via Render Blueprints (`render.yaml`):
- **Web Service (`learngen`):** Docker runtime built from `./Dockerfile` (free tier configured for initial deployment), automatically injected with `APP_ENV=production`, `APP_DEBUG=false`, `DB_CONNECTION=pgsql`, and the managed database's `DATABASE_URL`. Sensitive secrets (`APP_KEY`, `GEMINI_API_KEY`, `BREVO_API_KEY`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `AUTH_PAYLOAD_PRIVATE_KEY`, `AUTH_PAYLOAD_PUBLIC_KEY`) are managed securely via Render Environment Variables (`sync: false`).
- **Managed Database (`learngen-db`):** Provisioned PostgreSQL instance (`databaseName: learngen`, `user: learngen`) linked natively to the web service via `fromDatabase.connectionString`.

#### Local Containerized Parity (`docker-compose.yml`)
Developers and testers can mirror production locally with `docker compose up --build`:
- **`app` service:** Builds the exact production `Dockerfile`, exposes port `10000:10000`, and sets `SESSION_DRIVER=database`, `CACHE_STORE=database`, and `QUEUE_CONNECTION=database`.
- **`postgres` service:** Runs `postgres:16-alpine` with a persistent named volume (`pgdata`) and a `pg_isready` healthcheck, ensuring the `app` container only starts once PostgreSQL is ready to accept migrations.

---

### 3.4 Architectural & Deployment Rationale

Every major architectural and deployment decision in LearnGen reflects deliberate engineering trade-offs aimed at maximizing velocity, reliability, and cost-efficiency:

| Decision | Chosen Approach | Rationale & Trade-Offs |
| :--- | :--- | :--- |
| **Application Topology** | **Monolithic Laravel + Inertia.js + React** instead of decoupled REST/GraphQL API + standalone React SPA | Eliminates duplicate routing, API serialization boilerplate, CORS complexity, and separate frontend/backend deployments while still delivering a fast, stateful React SPA experience. Ideal for a focused product team. |
| **Containerization** | **Multi-stage Docker (`node:22-alpine` → `php:8.3-apache`)** | Guarantees bit-for-bit parity between local machines and cloud hosting, ensures native binary dependencies like `poppler-utils` (`pdftotext`) and PHP extensions (`pdo_pgsql`, `pcntl`, `gd`) are always present, and keeps Node.js build tools out of the production image. |
| **Hosting Platform** | **Render PaaS (Blueprint `render.yaml`)** instead of raw VPS or Kubernetes | Provides Git-driven CI/CD, managed TLS termination, zero-downtime deploys, and managed PostgreSQL with minimal DevOps overhead. Offers a free tier for MVP/academic deployment with a clean vertical/horizontal upgrade path. |
| **Unified PostgreSQL Backing** | **PostgreSQL for Data + Sessions + Cache + Queue** instead of adding Redis | Eliminates an additional managed service dependency and cost during early deployment. PostgreSQL handles ACID transactions for study sessions, database sessions, cache entries, and queued jobs reliably at small-to-medium scale. |
| **Email Delivery** | **Custom Brevo HTTP API Transport** instead of traditional SMTP | Many PaaS providers (including Render free/starter tiers) restrict or throttle outbound SMTP ports (25/465/587). Sending transactional OTPs over HTTPS port 443 via Brevo's REST API ensures reliable, low-latency delivery without firewall issues. |
| **Async AI Processing** | **Database Queue (`GenerateStudySession`) + Client Polling** instead of synchronous HTTP requests | LLM generation (especially with model fallbacks) can exceed standard 30–60s reverse-proxy HTTP timeouts. Offloading generation to a 300s-timeout queued job with 3 retries prevents `504 Gateway Timeout` errors and lets users navigate the app freely while waiting. |

---

### 3.5 Operational Considerations & Scaling Roadmap

As LearnGen transitions from initial deployment to higher production traffic, the following operational items and scaling evolutions are recommended:

1. **Dedicated Queue Worker Process:**
   - Because `docker-entrypoint.sh` currently launches `apache2-foreground` as the sole foreground process, production deployments using `QUEUE_CONNECTION=database` must run a companion **Background Worker** service in Render (e.g., `php artisan queue:work --tries=3 --timeout=300`)—or use a process supervisor like `supervisord` inside the container—so `GenerateStudySession` jobs are continuously consumed.
2. **External Object Storage for Uploaded Materials:**
   - Uploaded study files are currently persisted on the container's local disk (`storage/app/private/materials/{userId}`). Because Render web containers use an ephemeral filesystem (resetting on redeploy or restart), migrating `FILESYSTEM_DISK` to **S3-compatible object storage** (AWS S3, Cloudflare R2, or Supabase Storage) is essential for durable file retention and multi-instance scaling, as well as sharing temp files between web and separate worker containers.
3. **Environment-Managed Cryptographic Keys:**
   - Ensure `AUTH_PAYLOAD_PRIVATE_KEY` and `AUTH_PAYLOAD_PUBLIC_KEY` are always explicitly provisioned via environment secrets in production rather than relying on fallback constants, and rotate keys periodically.
4. **Horizontal Scaling Path:**
   - **Stage 1 (Current):** Single Docker Web Service + Managed PostgreSQL (handling data, sessions, cache, queue).
   - **Stage 2 (Growth):** Separate Render Background Worker for `queue:work` + S3/R2 object storage for materials + upgraded PostgreSQL plan.
   - **Stage 3 (High Scale):** Introduce **Redis** for high-throughput `CACHE_STORE`, `SESSION_DRIVER`, and `QUEUE_CONNECTION` (with Laravel Horizon), horizontally scale stateless web containers behind Render's load balancer, and optionally replace status polling with WebSockets (Laravel Reverb / Pusher).
