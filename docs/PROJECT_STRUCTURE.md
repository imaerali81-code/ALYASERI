# ALYASERI - Project Structure

## Root Directory
The root directory contains the main application, configuration files, documentation, and shared project resources.

## Main Directories

### app/
Main Next.js application.
- page.tsx: Main homepage.
- layout.tsx: Application layout.
- globals.css: Global styles.

### public/
Static files available to the web application.
- branding/: Brand images and assets.

### docs/
Project documentation.
- architecture/: System architecture.
- database/: Database design.
- security/: Security policy.
- PROJECT_OVERVIEW.md: Project description.
- BRAND_IDENTITY.md: Brand identity.
- PROJECT_STRUCTURE.md: Project structure.

### backend/
Planned backend components.
- api/: API endpoints.
- services/: Business logic.
- database/: Database integration.

### packages/
Shared resources for future applications.
- ui/: Reusable interface components.
- types/: Shared TypeScript types.
- config/: Shared configuration.

## Planned Future Components
- Mobile application using Flutter.
- Administration dashboard.
- PostgreSQL database.
- Authentication service.
- Notifications service.
- Customer support system.

## Development Rules
- Keep the existing Next.js application working.
- Do not move existing application files without a migration plan.
- Keep secrets outside source control.
- Test changes before integration.
- Document important architectural decisions.

## Current Status
Initial project directory structure created.
Some components are planned and not implemented yet.