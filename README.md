Integrative Programming
Christopher John Bautista
IT15 Final Project
A streamlined administrative platform developed using a decoupled full-stack architecture. This system focuses on data integration, providing a centralized dashboard for student metrics, academic trends, and real-time campus weather updates.

System Capabilities
Performance Metrics: Instant calculation of total enrollment and academic program counts.

Data Visualization Modules:

Attendance Trends: Linear analysis of student presence over specific periods.

Program Distribution: A breakdown of student density per academic unit.

Enrollment Statistics: Bar graphs representing monthly registration growth.

External API Integration: Live meteorological data for Tagum City, powered by the Open-Meteo API.

Unified Registry: A comprehensive student management interface with real-time search and filtering.

Protected Access: Secure login gateway utilizing JSON Web Token (JWT) technology.

Technical Stack
Presentation Layer (Frontend)
React.js & TypeScript: For modular, type-safe interface components.

Tailwind CSS: Modern utility-first styling with high-depth UI elements.

Chart.js: Robust library for rendering analytical data visualizations.

Lucide React: A consistent set of vector icons for improved UX.

Axios: Handling all asynchronous HTTP communication with the backend.

Logic Layer (Backend)
Laravel Framework: Managing the RESTful API and business logic.

MySQL Database: Relational data storage for consistency and speed.

Eloquent ORM: Advanced mapping of database entities and relationships.

Database Architecture and API
Core Tables
users: Administrative credentials for secure system entry.

students: Comprehensive learner profiles and registration details.

courses: Structural data for different departments and program titles.

school_days: Time-stamped logs used for attendance reporting.

Installation and Setup
1. Backend Configuration (Laravel)
Bash
# Obtain the project files
git clone [repository-link]

# Install PHP dependencies
composer install

# Configure environment settings
cp .env.example .env
php artisan key:generate

# Build the database structure
php artisan migrate --seed

# Start the API service
php artisan serve
2. Frontend Configuration (React)
Bash
# Install required JavaScript packages
npm install

# Run the development interface
npm run dev
Architectural Philosophy
This project demonstrates an Integrative Programming approach by bridging a standalone React frontend with a Laravel-powered backend. The system architecture emphasizes the separation of concerns, ensuring that the user interface remains responsive while the server manages data integrity and security through a RESTful API.