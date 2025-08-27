# Overview

TallerPro is a comprehensive automotive workshop management system built with a modern full-stack architecture. The system provides complete workshop operations management including customer management, vehicle registration, work order tracking, inventory control, sales processing, and reporting capabilities. It features a React-based dashboard interface with role-based access control and a RESTful API backend.

# User Preferences

Preferred communication style: Simple, everyday language.

# Recent Changes

- **August 20, 2025**: Migration from Replit Agent to Replit environment completed
- **August 20, 2025**: Enhanced database schema for comprehensive workshop management
- **August 20, 2025**: Complete migration from in-memory storage to PostgreSQL database
- **August 20, 2025**: Implemented comprehensive customer portal with automated report generation
- **August 20, 2025**: Enhanced dashboard with portal analytics and real-time metrics
- **Features Added**: 
  - Advanced inventory management with stock alerts and supplier integration
  - Comprehensive supplier and worker management systems
  - Tool tracking and loan management
  - Purchase order management with automated ordering
  - Customer-specific pricing and discount systems
  - Report generation with customizable templates
  - Profitability analytics and productivity reporting
  - Enhanced dashboard with extended metrics
  - **NEW**: Automated report template system with customer portal
  - **NEW**: Customer portal for form completion and document generation
  - **NEW**: Dynamic form generation from JSON templates
  - **NEW**: Multi-format document export (HTML, PDF, Word)

# System Architecture

## Customer Portal
The system now includes a comprehensive customer portal that allows clients to:
- Authenticate using RUN and phone number
- Access and complete dynamic report templates
- Submit forms that generate professional documents
- View their report history and download completed documents
- Access inspection reports, estimates, and custom forms

Portal features:
- Public access (no admin login required)
- Dynamic form generation from JSON templates
- Real-time form validation
- Automatic document generation in multiple formats
- Mobile-responsive interface

## Frontend Architecture
The client-side is built with React 18 using TypeScript and follows a modern component-based architecture:

- **UI Framework**: React with TypeScript for type safety
- **Styling**: Tailwind CSS with shadcn/ui component library using the "new-york" style
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation schemas
- **Build Tool**: Vite for fast development and optimized production builds

The frontend structure follows a page-based routing system with protected routes for authenticated users. The UI uses a sidebar navigation layout with a top bar for search and user actions.

## Backend Architecture
The server-side uses Express.js with TypeScript in an ESM module setup:

- **Runtime**: Node.js with tsx for TypeScript execution in development
- **Framework**: Express.js with middleware for JSON parsing and logging
- **Authentication**: JWT-based authentication with bcrypt for password hashing
- **API Design**: RESTful endpoints with proper HTTP status codes and JSON responses
- **Error Handling**: Centralized error middleware with structured error responses

## Database Layer
The application uses a PostgreSQL database with Drizzle ORM:

- **Database**: PostgreSQL (configured for Neon serverless)
- **ORM**: Drizzle ORM with TypeScript schema definitions
- **Migrations**: Drizzle Kit for schema management and migrations
- **Connection**: Neon serverless driver for scalable database connections
- **Schema Validation**: Zod schemas generated from Drizzle tables for runtime validation

The database schema includes tables for users, customers, vehicles, work orders, inventory parts, sales, and related junction tables for many-to-many relationships.

## Authentication & Authorization
JWT-based authentication system with role-based access control:

- **Authentication Method**: JSON Web Tokens with secure HTTP-only approach
- **Password Security**: bcrypt hashing with salt rounds
- **Role System**: Admin, Manager, and Employee roles with different access levels
- **Session Management**: Token verification middleware for protected routes
- **User Management**: Complete CRUD operations for user accounts

## File Organization
The project uses a monorepo structure with shared schemas:

- **Client Directory**: React frontend application with component library
- **Server Directory**: Express.js backend with API routes and middleware
- **Shared Directory**: Common TypeScript types and Zod validation schemas
- **Path Aliases**: Configured for clean imports (@/ for client, @shared for shared code)

The architecture separates concerns cleanly with the shared schema acting as a contract between frontend and backend, ensuring type safety across the full stack.

# External Dependencies

## Database Services
- **Neon**: PostgreSQL serverless database platform for scalable data storage
- **Drizzle ORM**: Type-safe database toolkit with PostgreSQL dialect

## Frontend Libraries
- **Radix UI**: Unstyled, accessible UI primitives for building the design system
- **TanStack Query**: Data fetching and caching library for API state management
- **React Hook Form**: Performant forms library with built-in validation
- **Tailwind CSS**: Utility-first CSS framework for styling
- **shadcn/ui**: Pre-built component library based on Radix UI and Tailwind

## Development Tools
- **Vite**: Build tool with HMR and optimized production builds
- **TypeScript**: Static type checking for enhanced developer experience
- **ESBuild**: Fast JavaScript bundler for server-side builds
- **Replit Plugins**: Development environment integration for Replit platform

## Authentication & Security
- **JWT**: JSON Web Tokens for stateless authentication
- **bcrypt**: Password hashing and verification library

## Utility Libraries
- **Zod**: Runtime type validation and schema definition
- **date-fns**: Date manipulation and formatting utilities
- **clsx & tailwind-merge**: Conditional CSS class name utilities