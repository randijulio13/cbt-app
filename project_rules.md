# Project Development Rules & Standards

## Core Engineering Principles

### 1. DRY (Don't Repeat Yourself)
- **Mandatory Adherence**: DRY is a non-negotiable principle. 
- **Code Audit**: Before implementing any new logic, you **must** audit the `shared` packages and existing components to identify reusable utilities or functions.
- **Redundancy**: Zero tolerance for duplicated logic across the codebase.

### 2. SRP (Single Responsibility Principle)
- **Focused Scope**: Every function and component must have exactly **one** reason to change.
- **Decomposition**: Complex logic must be decomposed into granular, specialized sub-functions.

### 3. Function Complexity & Length
- **Atomic Functions**: Keep functions small and readable. 
- **Line Limits**: If a function exceeds a single logical responsibility or becomes too long to grasp at a glance, it **must** be refactored into smaller parts.

### 4. Type Safety (TypeScript)
- **Strict Typing**: Explicitly define types for all variables, function parameters, and return values.
- **No `any`**: The use of `any` is strictly prohibited. Use `unknown` or specific interfaces/types.
- **Inference**: Leverage TypeScript's type inference where it makes the code cleaner, but prioritize clarity for public APIs.

### 5. Error Handling
- **Graceful Failure**: Never assume a process will succeed. Always use `try-catch` blocks for asynchronous operations or risky logic.
- **Standardized Responses**: Use a unified error handling utility to ensure consistent error messages across the API and Frontend.

## Frontend Standards

### 1. Component Library
- **Shadcn/UI**: Use **shadcn/ui** as the foundation for all UI components. Consistency is paramount.

### 2. Theming & Styling
- **Semantic Tokens**: Exclusively use semantic Tailwind CSS classes for colors and spacing (e.g., `primary`, `secondary`, `bg-card`, `bg-background`, `text-foreground`).
- **Strict Prohibition**: Hardcoded values (hex codes, specific pixel values) are **strictly prohibited** unless explicitly justified by technical constraints. Use the design system tokens.

### 3. State Management
- **Minimal State**: Keep component state as local as possible. Move to global state (Zustand/Redux) only when data needs to be shared across disparate parts of the application.

### 4. API Interaction
- **Axios Standard**: Use the standardized `api` instance from `@/lib/axios` for all network requests to the backend.
- **Fetch Prohibition**: The use of global `fetch` for internal backend interaction is **strictly prohibited**. Interceptors are designed to handle tokens and common errors automatically.

## Professional Best Practices

### 1. Naming Conventions
- **Descriptive Names**: Variable names should describe their content and purpose (e.g., `isUserAuthenticated` instead of `isUser`).
- **Standard Styles**: 
    - `camelCase` for variables and functions.
    - `PascalCase` for Components, Classes, and Interfaces.
    - `UPPER_SNAKE_CASE` for constants.

### 2. Code Readability over Comments
- **Self-Documenting Code**: Prioritize writing code that is easy to understand without comments. 
- **The "Why" Rule**: Use comments only to explain **why** a specific decision was made, not **what** the code is doing.

### 3. Performance & Optimization
- **Memoization**: Use `useMemo` and `useCallback` strategically in the frontend to prevent unnecessary re-renders.
- **Resource Cleanup**: Always clean up side effects (event listeners, timers, subscriptions) in `useEffect`.

### 4. Git & Security
- **Atomic Commits**: Each commit should represent a single, logical change.
- **Environment Safety**: Never hardcode secrets. Use `.env` files and ensure they are never committed to version control.
