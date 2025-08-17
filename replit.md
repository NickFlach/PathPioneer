# Graph Algorithm Visualizer

## Overview

A complete interactive web application for visualizing and comparing shortest path algorithms, featuring a novel partitioned algorithm implementation based on cutting-edge research. Users can build graphs interactively on an HTML5 canvas, then compare the performance of standard Dijkstra's algorithm against the advanced partitioned algorithm that breaks the traditional sorting barrier. The tool provides real-time visualization of shortest paths, performance metrics, and algorithm comparison data.

## Recent Changes (August 17, 2025)

- **Implemented Novel Partitioned Algorithm**: Complete implementation of the research-based O(m log^(2/3) n) algorithm from "Breaking the Sorting Barrier for Directed Single-Source Shortest Paths"
- **Enhanced Graph Presets**: Replaced random graph generation with consistent, deterministic presets for reliable testing
- **Improved Algorithm Visualization**: Real-time path highlighting and performance comparison between algorithms
- **Comprehensive Error Handling**: Fixed all TypeScript compilation errors and LSP diagnostics
- **Production-Ready State**: All functionality working, no external dependencies, fully self-contained

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite for fast development and building
- **UI Library**: shadcn/ui components built on Radix UI primitives for accessible, customizable components
- **Styling**: Tailwind CSS with CSS variables for theming and dark mode support
- **State Management**: React hooks and context for local state, TanStack React Query for server state
- **Routing**: Wouter for lightweight client-side routing
- **Canvas Rendering**: HTML5 Canvas API for interactive graph visualization and manipulation

### Backend Architecture
- **Runtime**: Node.js with Express.js server framework
- **Build System**: ESBuild for production bundling with platform-specific optimizations
- **Development**: Hot reload with Vite integration for seamless full-stack development
- **Storage**: In-memory storage implementation with interface-based design for easy database swapping

### Data Layer
- **ORM**: Drizzle ORM configured for PostgreSQL with schema-first approach
- **Database**: PostgreSQL (via Neon serverless) with connection pooling
- **Schema**: Shared TypeScript types between client and server using Zod for validation
- **Migrations**: Drizzle migrations stored in dedicated migrations directory

### Component Structure
- **Graph Canvas**: Custom canvas component handling node/edge rendering, interaction events, and algorithm visualization
- **Control Panel**: Form-based interface for graph building modes, algorithm selection, and preset loading
- **Results Panel**: Displays algorithm execution metrics and path comparisons
- **Modal System**: Help documentation and configuration dialogs using Radix Dialog primitives

### Algorithm Implementation
- **Core Algorithms**: Dijkstra's algorithm with extensible architecture for additional pathfinding algorithms
- **Performance Tracking**: Execution time measurement and node visit counting for algorithm comparison
- **Visualization**: Real-time path highlighting and distance display on graph canvas

## External Dependencies

### UI and Styling
- **shadcn/ui**: Complete component library with Radix UI primitives for accessibility
- **Tailwind CSS**: Utility-first CSS framework with custom design tokens
- **Lucide React**: Icon library for consistent iconography

### Development Tools
- **Vite**: Fast build tool with hot module replacement and TypeScript support
- **TypeScript**: Type safety across the entire application stack
- **ESLint/Prettier**: Code formatting and linting (implied by modern React setup)

### Database and ORM
- **@neondatabase/serverless**: Serverless PostgreSQL driver for edge deployments
- **Drizzle ORM**: Lightweight TypeScript ORM with excellent developer experience
- **Drizzle Kit**: Migration and schema management tools

### State Management
- **TanStack React Query**: Server state management with caching, background updates, and optimistic updates
- **Zod**: Runtime type validation and schema definition shared between client/server

### Deployment and Development
- **Replit Integration**: Platform-specific development tools and error handling
- **Session Management**: Connect-pg-simple for PostgreSQL-backed sessions
- **Development Banner**: Replit development environment integration