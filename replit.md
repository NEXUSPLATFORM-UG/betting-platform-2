# Betwin Platform

## Overview
Angular 21 betting platform application.

## Project Structure
- `src/` - Main application source code
  - `app/` - Angular application components and services
    - `components/` - UI components (header, footer, sidebar, auth-modal, etc.)
    - `services/` - Application services (auth, bet-slip, firebase, toast)
    - `models/` - Data models
  - `index.html` - Main HTML entry point
  - `main.ts` - Application bootstrap
  - `styles.scss` - Global styles
- `public/` - Static assets
- `angular.json` - Angular CLI configuration

## Development
- **Framework**: Angular 21
- **Styling**: SCSS
- **Package Manager**: npm

### Running Locally
```bash
npm install
npm run start
```
The dev server runs on port 5000 with host 0.0.0.0.

## Configuration
- Angular analytics disabled
- Dev server configured to allow all hosts for Replit proxy compatibility
