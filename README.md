# Booking Manager

A full-stack booking dashboard application built as a monorepo.

## Overview

Booking Manager is a comprehensive booking management system that provides a modern, intuitive interface for managing bookings, reservations, and appointments. The application features JWT-based authentication, CRUD operations for bookings, and a responsive design that works seamlessly on both desktop and mobile devices. The application is structured as a monorepo, allowing for shared code, consistent tooling, and streamlined development workflows.

## Features

- **Authentication**: JWT-based authentication with protected routes
- **Booking Management**: 
  - Create new bookings with customer name, date, time, and optional notes
  - View all bookings in a responsive table (desktop) or card view (mobile)
  - Update booking status (pending, confirmed, cancelled)
  - Delete bookings
- **API Documentation**: Interactive Swagger/OpenAPI documentation
- **Responsive Design**: Mobile-first approach with Tailwind CSS
- **Docker Support**: Containerized deployment with Docker Compose

## Tech Stack

### Backend
- **Runtime**: Node.js 20
- **Framework**: Fastify - A fast and low overhead web framework
- **Language**: TypeScript
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **API Documentation**: Swagger/OpenAPI 3.0
- **Testing**: Jest with Supertest

### Frontend
- **Framework**: React 19 with React Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS - Utility-first CSS framework
- **Forms**: React Hook Form
- **HTTP Client**: Axios with interceptors
- **Notifications**: React Toastify
- **UI**: Modern, responsive design with mobile support

### Development Tools
- **Package Manager**: npm workspaces (monorepo management)
- **Type Checking**: TypeScript (end-to-end)
- **Containerization**: Docker & Docker Compose
- **Version Control**: Git

## Setup Steps

### Prerequisites
- Node.js (v18 or higher)
- npm (v9 or higher)
- MongoDB (local instance or connection string)
- Docker & Docker Compose (optional, for containerized deployment)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd booking-manager
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```
   This will install dependencies for both backend and frontend workspaces.

3. **Set up environment variables**
   
   Create `.env` files in both `backend/` and `frontend/` directories:
   
   **backend/.env**
   ```env
   PORT=3001
   MONGO_URI=mongodb://localhost:27017/booking-manager
   JWT_SECRET=your-secret-key-here
   NODE_ENV=development
   ```
   
   **frontend/.env.local** (or `.env`)
   ```env
   REACT_APP_API_URL=http://localhost:3001
   ```

4. **Start MongoDB**
   ```bash
   # If using local MongoDB
   mongod
   ```
   
   Or use MongoDB Atlas or another cloud MongoDB service and update `MONGO_URI` accordingly.

5. **Run the development servers**
   
   Run both backend and frontend:
   ```bash
   npm run dev
   ```
   
   Or run them separately:
   ```bash
   # Backend only
   npm run dev:backend
   
   # Frontend only
   npm run dev:frontend
   ```

6. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:3001
   - API Documentation (Swagger): http://localhost:3001/docs

### Default Login Credentials

For development, use these credentials:
- **Username**: `admin`
- **Password**: `password`

### Docker Deployment

1. **Create a `.env` file in the root directory** (for Docker Compose):
   ```env
   MONGO_URI=mongodb://localhost:27017/booking-manager
   JWT_SECRET=your-secret-key-here
   ```

2. **Build and run with Docker Compose**:
   ```bash
   docker-compose up --build
   ```

3. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:3001
   - API Documentation: http://localhost:3001/docs

### Building for Production

```bash
# Build both projects
npm run build

# Or build individually
npm run build:backend
npm run build:frontend
```

### Running Tests

```bash
# Run backend tests
cd backend
npm test

# Run tests in watch mode
npm run test:watch
```

## Architectural Decisions

### Monorepo Structure
- **Rationale**: Enables code sharing, consistent tooling, and simplified dependency management
- **Structure**: Root-level configuration files with workspace-specific implementations in `/backend` and `/frontend`
- **Benefits**: 
  - Single source of truth for shared types and utilities
  - Unified development workflow
  - Easier refactoring across boundaries

### TypeScript End-to-End
- **Rationale**: Type safety across the entire stack reduces bugs and improves developer experience
- **Implementation**: Shared TypeScript configuration at root level with workspace-specific overrides
- **Benefits**:
  - Compile-time error detection
  - Better IDE support and autocomplete
  - Self-documenting code through types

### Fastify Backend
- **Rationale**: High performance, low overhead, and excellent TypeScript support
- **Architecture**: RESTful API with JSON responses
- **Features**: 
  - Fast request handling
  - Built-in validation and serialization
  - Plugin ecosystem

### React Frontend
- **Rationale**: Component-based architecture, large ecosystem, and excellent developer experience
- **Architecture**: Single Page Application (SPA) with React Router for client-side routing
- **Features**:
  - Component reusability
  - React Hook Form for form management
  - Axios interceptors for authentication
  - Protected routes with route guards
  - Responsive design with mobile-first approach

### MongoDB Database
- **Rationale**: Flexible schema for booking data, horizontal scalability, and JSON-like document structure
- **Usage**: Document-based storage for bookings, users, and related entities
- **Benefits**:
  - Schema flexibility for evolving requirements
  - Easy integration with JavaScript/TypeScript
  - Rich query capabilities

### Tailwind CSS
- **Rationale**: Utility-first approach for rapid UI development and consistent design
- **Implementation**: Configured at the frontend workspace level
- **Benefits**:
  - Fast development iteration
  - Small production bundle size
  - Responsive design utilities

## Project Structure

```
booking-manager/
├── backend/                    # Fastify API server
│   ├── src/
│   │   ├── config/            # Configuration files (Swagger)
│   │   ├── middleware/        # Authentication middleware
│   │   ├── models/            # Mongoose models
│   │   ├── routes/            # API routes (auth, bookings)
│   │   ├── schemas/           # Validation schemas
│   │   ├── db.ts              # Database connection
│   │   └── index.ts           # Server entry point
│   ├── tests/                 # Jest test files
│   ├── Dockerfile             # Backend container config
│   └── package.json
├── frontend/                   # React application
│   ├── src/
│   │   ├── components/        # Reusable components
│   │   ├── pages/             # Page components
│   │   ├── utils/             # Utility functions (API client)
│   │   ├── App.tsx            # Main app component with routing
│   │   └── index.tsx          # Entry point
│   ├── public/                # Static assets
│   ├── Dockerfile             # Frontend container config
│   └── package.json
├── docker-compose.yml          # Docker Compose configuration
├── package.json               # Root package.json with workspaces
├── tsconfig.json              # Root TypeScript configuration
├── .gitignore                 # Git ignore rules
└── README.md                  # This file
```

## API Endpoints

### Authentication
- `POST /auth/login` - Authenticate and receive JWT token

### Bookings (Protected - requires JWT)
- `GET /bookings` - List all bookings
- `POST /bookings` - Create a new booking
- `PATCH /bookings/:id` - Update booking status
- `DELETE /bookings/:id` - Delete a booking

### Other
- `GET /health` - Health check endpoint
- `GET /docs` - Swagger API documentation UI

All booking endpoints require authentication via JWT token in the `Authorization` header:
```
Authorization: Bearer <token>
```

## Data Models

### Booking
- `customerName` (string, required) - Name of the customer
- `date` (Date, required) - Booking date
- `time` (string, required) - Booking time
- `status` (enum, default: 'pending') - Booking status: 'pending', 'confirmed', or 'cancelled'
- `notes` (string, optional) - Additional notes
- `createdAt` (Date, auto) - Creation timestamp
- `updatedAt` (Date, auto) - Last update timestamp

## Development Workflow

1. Make changes in the respective workspace (`backend/` or `frontend/`)
2. TypeScript will automatically type-check your code
3. Development servers support hot-reload for rapid iteration
4. Use workspace-specific scripts for targeted operations
5. Test your changes using the test suites
6. Check API documentation at `/docs` endpoint for backend changes

## Authentication

The application uses JWT (JSON Web Tokens) for authentication:

1. **Login**: POST to `/auth/login` with username and password
2. **Token Storage**: Frontend stores the JWT token in localStorage
3. **Protected Routes**: All booking endpoints require a valid JWT token
4. **Token Expiration**: Tokens expire after 24 hours
5. **Auto-redirect**: Unauthorized requests (401) automatically redirect to login

The frontend uses Axios interceptors to:
- Automatically attach the JWT token to all API requests
- Handle 401 responses by clearing tokens and redirecting to login

## Contributing

1. Create a feature branch
2. Make your changes
3. Ensure TypeScript compiles without errors
4. Run tests: `npm test` (in backend directory)
5. Test your changes manually
6. Update documentation if needed
7. Submit a pull request

## License

ISC

