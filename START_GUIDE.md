# LearnGen Start Guide

This guide covers how to start, migrate, seed, and run the LearnGen Laravel + React application with PostgreSQL.

## Quick Start

### 1. Environment Setup

Copy the environment file:
```bash
cp .env.example .env
```

Generate application key:
```bash
php artisan key:generate
```

### 2. Database Setup

#### PostgreSQL (Recommended)
1. Create a PostgreSQL database named `learngen`:
```bash
createdb learngen
```

2. Update your `.env` file with database credentials:
```env
DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=learngen
DB_USERNAME=postgres
DB_PASSWORD=your_password
```

#### Alternative: SQLite (for development)
If you prefer SQLite for development:
1. Create SQLite database:
```bash
touch database/database.sqlite
```

2. Update `.env`:
```env
DB_CONNECTION=sqlite
DB_DATABASE=database/database.sqlite
```

### 3. Install Dependencies

Install PHP dependencies:
```bash
composer install
```

Install Node.js dependencies:
```bash
npm install
```

### 4. Database Migration

Run database migrations:
```bash
php artisan migrate
```

### 5. Database Seeding (Optional)

Populate database with sample data:
```bash
php artisan db:seed
```

Or run a specific seeder:
```bash
php artisan db:seed --class=UserSeeder
php artisan db:seed --class=ModuleSeeder
```

### 6. Build Assets

Build frontend assets for production:
```bash
npm run build
```

Or for development with hot reload:
```bash
npm run dev
```

## Running the Application

### Development Mode

**Terminal 1 - Laravel Server:**
```bash
php artisan serve
```
Server runs at `http://localhost:8000`

**Terminal 2 - Vite Dev Server:**
```bash
npm run dev
```
Hot module replacement for React components

### Using Laravel Sail (Docker)

If you prefer containerized development:
```bash
# Install Sail (first time only)
php artisan sail:install

# Start all services
php artisan sail up

# Run commands within Sail
php artisan sail npm run dev
php artisan sail artisan migrate
```

### Using Composer Dev Script

Convenient command that starts all services:
```bash
composer run dev
```

This runs:
- `php artisan serve` (Laravel server)
- `php artisan queue:listen --tries=1` (Queue worker for background jobs)
- `php artisan pail --timeout=0` (Log viewer)
- `npm run dev` (Vite dev server)

## Common Development Tasks

### Fresh Database Reset

Completely reset your database and reseed:
```bash
php artisan migrate:fresh --seed
```

### Clearing Caches

Clear all Laravel caches:
```bash
php artisan optimize:clear
```

Or clear specific caches:
```bash
php artisan cache:clear
php artisan config:clear
php artisan route:clear
php artisan view:clear
```

### Creating New Migrations

Create a new migration:
```bash
php artisan make:migration create_table_name
```

Create a migration with model:
```bash
php artisan make:model ModelName -m
```

### Creating New Seeders

Create a new seeder for data population:
```bash
php artisan make:seeder SeederName
```

### Creating New API Routes

Add routes in `routes/api.php`:
```php
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/modules', 'ModuleController@index');
    Route::post('/modules', 'ModuleController@store');
    Route::get('/modules/{id}', 'ModuleController@show');
    Route::put('/modules/{id}', 'ModuleController@update');
    Route::delete('/modules/{id}', 'ModuleController@destroy');
});
```

### Creating New React Components

Create a new page component:
```bash
# Create the file manually in resources/js/Pages/
touch resources/js/Pages/NewPage.jsx
```

Add the route in `routes/web.php`:
```php
Route::get('/new-page', function () {
    return Inertia::render('NewPage');
});
```

Create a reusable component:
```bash
touch resources/js/Components/MyComponent.jsx
```

## User Roles & Authentication

### Creating Roles

In your database seeder or migration, define user roles:
```php
// roles: admin, instructor, student
```

### Protecting Routes

#### Backend - Laravel Routes:
```php
// Protect routes by role
Route::middleware(['auth:sanctum', 'role:admin'])->group(function () {
    Route::get('/admin/dashboard', 'AdminController@dashboard');
});

Route::middleware(['auth:sanctum', 'role:instructor'])->group(function () {
    Route::get('/instructor/modules', 'InstructorController@modules');
});
```

#### Frontend - React Components:
```jsx
// Use Inertia middleware in routes/web.php
Route::middleware(['auth:sanctum'])->group(function () {
    Route::get('/dashboard', function () {
        return Inertia::render('Dashboard');
    });
});
```

## API Endpoints

### Authentication Endpoints
```
POST   /api/auth/register         # Register new user
POST   /api/auth/login            # Login user
POST   /api/auth/logout           # Logout user
POST   /api/auth/refresh          # Refresh token
GET    /api/auth/user             # Get current user
```

### Modules Endpoints
```
GET    /api/modules               # List all modules
POST   /api/modules               # Create new module (admin/instructor)
GET    /api/modules/{id}          # Get module details
PUT    /api/modules/{id}          # Update module (admin/instructor)
DELETE /api/modules/{id}          # Delete module (admin)
```

### Users Endpoints
```
GET    /api/users                 # List users (admin only)
GET    /api/users/{id}            # Get user profile
PUT    /api/users/{id}            # Update user profile
DELETE /api/users/{id}            # Delete user (admin only)
```

## Testing

### Running Tests

Run all tests:
```bash
php artisan test
```

Run specific test file:
```bash
php artisan test tests/Feature/ModuleTest.php
```

Run tests with coverage:
```bash
php artisan test --coverage
```

### Code Style

Run Laravel Pint for code formatting:
```bash
./vendor/bin/pint
```

## Production Deployment

### Environment Setup

Set production environment:
```env
APP_ENV=production
APP_DEBUG=false
```

### Optimization

Optimize the application:
```bash
php artisan config:cache
php artisan route:cache
php artisan view:cache
php artisan optimize
```

### Build Assets

Build optimized assets:
```bash
npm run build
```

### File Permissions

Ensure proper file permissions:
```bash
chmod -R 755 storage
chmod -R 755 bootstrap/cache
```

## Troubleshooting

### Common Issues

**1. Vite 404 Errors**
- Ensure `npm run dev` is running in a separate terminal
- Verify `APP_URL` in `.env` matches your server URL
- Check that Vite is listening on the correct port (default: 5173)

**2. PostgreSQL Connection Errors**
- Verify PostgreSQL is running
- Check database credentials in `.env`
- Confirm database `learngen` exists
- Test connection: `psql -h localhost -U postgres -d learngen`

**3. Permission Errors**
```bash
chmod -R 755 storage bootstrap/cache
```

**4. Composer Autoload Issues**
```bash
composer dump-autoload
```

**5. Node Module Issues**
```bash
rm -rf node_modules package-lock.json
npm install
```

**6. Mixed Content Errors**
- Ensure APP_URL in `.env` uses correct protocol (http/https)
- Match protocol across development environment

### Debug Mode

Enable debug mode in `.env`:
```env
APP_DEBUG=true
```

View detailed error logs:
```bash
php artisan log:clear
php artisan tail
```

## URLs After Setup

- **Landing Page**: `http://localhost:8000`
- **Login**: `http://localhost:8000/login`
- **Register**: `http://localhost:8000/register`
- **Dashboard**: `http://localhost:8000/dashboard` (requires login)
- **Profile**: `http://localhost:8000/profile` (requires login)
- **Admin Panel**: `http://localhost:8000/admin` (admin only)

## Development Workflow

1. Create feature branch: `git checkout -b feature/my-feature`
2. Make changes to Laravel controllers/models or React components
3. Vite automatically rebuilds React components (hot reload)
4. Test in browser at `http://localhost:8000`
5. Write tests for new features
6. Run tests: `php artisan test`
7. Format code: `./vendor/bin/pint`
8. Commit changes with meaningful messages
9. Push to repository

## Additional Commands

### Queue Management

Start queue worker for background jobs:
```bash
php artisan queue:work
```

View failed queue jobs:
```bash
php artisan queue:failed
```

Retry failed jobs:
```bash
php artisan queue:retry all
```

### Storage

Create symbolic link to storage:
```bash
php artisan storage:link
```

Clear compiled views:
```bash
php artisan view:clear
```

### Scheduler

Run scheduled tasks:
```bash
php artisan schedule:run
```

## File Structure

```
app/
├── Models/
│   ├── User.php
│   ├── Module.php
│   ├── Lesson.php
│   └── ...
├── Http/
│   ├── Controllers/
│   │   ├── AuthController.php
│   │   ├── ModuleController.php
│   │   ├── AdminController.php
│   │   └── ...
│   ├── Middleware/
│   │   ├── CheckRole.php
│   │   └── ...
│   └── Requests/
│       ├── StoreModuleRequest.php
│       └── ...
├── Policies/           # Authorization policies
└── Jobs/               # Queue jobs

database/
├── migrations/         # Database schemas
├── seeders/           # Database seeders
└── database.sqlite    # SQLite database (if using SQLite)

resources/
├── js/
│   ├── Components/          # React components
│   │   ├── ui/            # Shadcn/ui components
│   │   ├── LessonCard.jsx
│   │   ├── ModuleCard.jsx
│   │   └── ...
│   ├── Layouts/           # Layout components
│   │   ├── AuthenticatedLayout.jsx
│   │   ├── GuestLayout.jsx
│   │   └── AdminLayout.jsx
│   ├── Pages/             # Page components
│   │   ├── Auth/
│   │   │   ├── Login.jsx
│   │   │   └── Register.jsx
│   │   ├── Profile/
│   │   │   └── Edit.jsx
│   │   ├── Dashboard.jsx
│   │   ├── Modules.jsx
│   │   ├── ModuleDetail.jsx
│   │   ├── Welcome.jsx
│   │   └── Admin/
│   │       ├── Dashboard.jsx
│   │       └── UserManagement.jsx
│   ├── lib/
│   │   ├── utils.js       # Utility functions
│   │   └── api.js         # API client
│   ├── hooks/             # Custom React hooks
│   │   └── useAuth.js
│   └── app.jsx            # Main React app
├── css/
│   └── app.css            # TailwindCSS + Shadcn/ui styles
└── views/
    └── app.blade.php      # Main layout template

routes/
├── web.php                # Frontend routes
├── api.php                # API routes
└── auth.php               # Auth routes

tests/
├── Feature/
│   ├── ModuleTest.php
│   ├── AuthTest.php
│   └── ...
└── Unit/
    └── ...

.env.example              # Environment template
.env                      # Environment variables (don't commit)
composer.json             # PHP dependencies
package.json              # Node.js dependencies
```

## Environment Variables Reference

```env
# Application
APP_NAME=LearnGen
APP_ENV=local
APP_KEY=
APP_DEBUG=true
APP_URL=http://localhost:8000

# Database
DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=learngen
DB_USERNAME=postgres
DB_PASSWORD=

# Mail (optional)
MAIL_MAILER=log
MAIL_HOST=localhost
MAIL_PORT=1025

# Queue
QUEUE_CONNECTION=database

# Session
SESSION_DRIVER=cookie
```

## Getting Help

- **Laravel Documentation**: https://laravel.com/docs
- **React Documentation**: https://react.dev
- **Inertia.js Documentation**: https://inertiajs.com
- **PostgreSQL Documentation**: https://www.postgresql.org/docs
- **TailwindCSS**: https://tailwindcss.com/docs
