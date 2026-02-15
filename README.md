# XPARK - Code Showcase

## Project Purpose
This repository is a **Code Showcase** derived from a private production application, **XPARK**. It demonstrates full-stack engineering practices, architectural decisions, and coding standards without exposing sensitive business logic or proprietary algorithms.

The original application is an EdTech platform for cybersecurity education, featuring gamified learning modules, student progress tracking, and school administration tools.

## Architecture Overview
The project follows a **MERN Stack** (MongoDB, Express, React, Node.js) architecture with a clear separation of concerns:

- **Client (`/client`)**: A modern React application built with Vite.
    - **State Management**: Context API for global auth state.
    - **Styling**: Tailwind CSS for utility-first styling with a consistent design system.
    - **Routing**: React Router v6 with protected routes and role-based access control.
    - **Services**: Centralized API service for handling HTTP requests, interceptors, and token management.

- **Server (`/server`)**: A robust Node.js/Express REST API.
    - **Controllerwidth-Service-Repository Pattern**: Logic is separated into controllers (request handling), services (business logic - *mocked here*), and models (data access).
    - **Security**: Implements partial helmet security headers, CORS configuration, and JWT-based authentication (Access + Refresh tokens).
    - **Logging**: Structured logging using `pino` for production-grade observability.
    - **Error Handling**: Centralized error handling middleware.

## Tech Stack
- **Frontend**: React, Vite, Tailwind CSS, Lucide React, Axios (conceptually).
- **Backend**: Node.js, Express, Mongoose, JSON Web Token, Bcrypt, Pino.
- **Database**: MongoDB (Schema designs included).

## Documentation
- [System Architecture & Diagrams](docs/architecture.md)


## Coding Standards
- **Clean Code**: Meaningful variable names, small functions, and modular file structure.
- **SOLID Principles**: Applied where appropriate (e.g., Single Responsibility in controllers).
- **Security-First**: Input validation (`express-validator`), password hashing (`bcrypt`), and sanitized logs (redaction of secrets).
- **Modern JavaScript**: Usage of ES6+ features (async/await, destructuring, modules).

## Mocked Components
To protect IP and ensure this repo is runnable as a standalone sample, certain parts have been mocked:
1.  **Email Service**: Replaced with a console logger. Real implementation uses `nodemailer` / `AWS SES`.
2.  **Database Seeding**: Complex seeding logic involving game content has been simplified.
3.  **School/Game Logic**: References to specific game mechanics and school hierarchy have been simplified to focus on the Core Auth & User Management structure.

## Getting Started

### Prerequisites
- Node.js (v18+)
- MongoDB (Local or Atlas URI)

### Installation

1.  **Setup Server**
    ```bash
    cd server
    npm install
    # Create .env based on .env.example
    npm start
    ```

2.  **Setup Client**
    ```bash
    cd client
    npm install
    npm run dev
    ```

3.  **Explore**
    - Navigate to `http://localhost:5173`
    - Register a new account (Code will be logged to server console)
    - Verify code and Login to see the Dashboard.
