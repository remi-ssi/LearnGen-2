# LearnGen

A modern learning management system built with Laravel and React.

## Quick Links

- **[📖 Start Guide](START_GUIDE.md)** - Complete setup and development guide
- **[🚀 Quick Start](#quick-start)** - Get running in minutes

## Quick Start

1. **Clone and setup environment:**
   ```bash
   cp .env.example .env
   php artisan key:generate
   ```

2. **Configure database (PostgreSQL):**
   ```bash
   createdb learngen
   # Update .env with your database credentials
   ```

3. **Install dependencies and migrate:**
   ```bash
   composer install
   npm install
   php artisan migrate
   ```

4. **Run development servers:**
   ```bash
   # Terminal 1
   php artisan serve
   
   # Terminal 2
   npm run dev
   ```

5. **Visit** `http://localhost:8000`

## Tech Stack

- **Backend**: Laravel 11
- **Frontend**: React 18 + Inertia.js
- **Database**: PostgreSQL
- **Styling**: TailwindCSS + Shadcn/ui
- **Build Tool**: Vite

## Features

- 🔐 User authentication & authorization with role-based access
- 📚 Module and lesson management
- 👥 User role system (admin, instructor, student)
- 🎯 RESTful API endpoints
- ⚡ Hot module replacement in development
- 🗄️ PostgreSQL database integration

## Project Structure

```
app/         # Laravel models and controllers
database/    # Migrations and seeders
resources/   # React components and views
routes/      # API and web routes
```

See [START_GUIDE.md](START_GUIDE.md) for detailed documentation including:
- Complete setup instructions
- Development workflow
- Testing guidelines
- Deployment guide
- Troubleshooting
- API endpoints
- File structure

## Development

See [START_GUIDE.md](START_GUIDE.md) for:
- Environment setup
- Database configuration
- Development server setup
- Common development tasks
- Running tests
- Production deployment

## License

The LearnGen project is open-sourced software licensed under the MIT license.