## Texora Frontend Project Architecture Document

### 1. Introduction

This document outlines the architecture of the Texora frontend application. Texora is a web-based fabric recommendation system designed to provide personalized fabric suggestions based on user preferences and environmental conditions. This document focuses solely on the frontend structure, technologies, and key design patterns.

### 2. Overall Architecture

The Texora frontend is a Single Page Application (SPA) built with React and TypeScript. It communicates with a backend API (assumed to be a RESTful API) to handle user authentication, profile management, preference storage, and fabric recommendation logic.

The application follows a component-based architecture, where the UI is composed of reusable and modular React components. State management is centralized using Redux Toolkit, ensuring a predictable and maintainable data flow.

### 3. Technology Stack

*   **Framework**: React (v18.x)
*   **Language**: TypeScript
*   **State Management**: Redux Toolkit (with `react-redux` hooks)
*   **Routing**: React Router DOM (v6.x)
*   **Styling**: Tailwind CSS, PostCSS, Autoprefixer
*   **HTTP Client**: Axios
*   **Form Validation**: Yup
*   **Icons**: React Icons
*   **Mapping**: React Leaflet (with Leaflet)
*   **Charting**: Recharts
*   **Animations**: Framer Motion
*   **Build Tool**: Vite

### 4. Folder Structure

The project adheres to a clear and organized folder structure:

```
C:/Users/Aux-210/Downloads/texora/frontend/
├───node_modules/
├───public/
├───src/
│   ├───App.tsx                 // Main application component
│   ├───index.css               // Global CSS (Tailwind base)
│   ├───main.tsx                // Entry point (React DOM render, Redux Provider)
│   ├───components/             // Reusable UI components
│   │   ├───AIAgentRecommendations.tsx
│   │   ├───BackgroundShapes.tsx
│   │   ├───LocationPickerModal.tsx
│   │   ├───Logo.tsx
│   │   ├───Logout.tsx
│   │   ├───Notification.tsx    // Global notification display
│   │   ├───NoRecommendations.tsx // Reusable "no data" message
│   │   ├───ProfileAvatar.tsx
│   │   ├───ProtectedRoute.tsx
│   │   ├───ThemeToggle.tsx
│   │   └───ValidationError.tsx
│   ├───constants/              // Application-wide constants
│   │   ├───options.ts          // Garment, fiber, weave options
│   │   └───theme.ts            // Color palette, fonts
│   ├───contexts/               // (Currently empty, but reserved for React Contexts if needed)
│   ├───helpers/                // Utility functions
│   │   └───validation.ts       // Yup schemas for form validation
│   ├───hooks/                  // Custom React hooks
│   │   ├───useAuth.ts          // Redux-integrated authentication hook
│   │   └───useNotification.ts  // Hook for dispatching notifications
│   ├───lib/                    // External library configurations/wrappers
│   │   └───api.ts              // Axios instance and API service functions
│   ├───pages/                  // Top-level page components
│   │   ├───Dashboard.tsx
│   │   ├───GetStarted.tsx
│   │   ├───Login.tsx
│   │   ├───Register.tsx
│   │   └───Reports.tsx
│   ├───store/                  // Redux store configuration
│   │   ├───index.ts            // Root store setup
│   │   ├───notificationSlice.ts // Redux slice for notifications
│   │   └───userSlice.ts        // Redux slice for user authentication and profile
│   └───types/                  // TypeScript type definitions
│       └───index.ts
├───.gitignore
├───index.html
├───package-lock.json
├───package.json
├───postcss.config.js
├───tailwind.config.js
├───tsconfig.json
├───vite.config.ts
├───eslint.config.js          // ESLint v9 configuration
```

### 5. Key Components and Their Responsibilities

*   **`App.tsx`**: The root component. Sets up global providers (Redux, React Router), renders the main layout (header, main content), and includes global components like `Notification`.
*   **`pages/`**: Contains components representing distinct views or pages of the application (e.g., `Login`, `Register`, `Dashboard`). These often orchestrate data fetching and display.
*   **`components/`**: Houses smaller, reusable UI components that can be used across different pages (e.g., `ProfileAvatar`, `ThemeToggle`, `LocationPickerModal`).
*   **`lib/api.ts`**: Centralizes all API calls using Axios. It includes an Axios interceptor for handling authentication tokens and global 401 error redirection.
*   **`hooks/useAuth.ts`**: A custom hook that integrates with the Redux `userSlice` to provide authentication status, user data, and functions to trigger user-related actions (e.g., `fetchUser`).
*   **`hooks/useNotification.ts`**: A custom hook that simplifies dispatching notifications to the Redux `notificationSlice`.

### 6. State Management (Redux Toolkit)

Redux Toolkit is used for managing the application's global state.

*   **`store/index.ts`**: Configures the Redux store, combining different slices.
*   **`store/userSlice.ts`**: Manages user-related state:
    *   `token`: User's authentication token (stored in localStorage and Redux state).
    *   `user`: User profile data (fetched from `/api/users/me`).
    *   `loading`: Indicates if an async operation (login, fetch profile) is in progress.
    *   `error`: Stores any error messages from user-related operations.
    *   **Async Thunks**: `loginUser`, `registerUser`, `fetchUserProfile`, `updateUserProfile` handle asynchronous API calls and update the state based on their lifecycle (pending, fulfilled, rejected).
*   **`store/notificationSlice.ts`**: Manages global UI notifications:
    *   `message`: The notification message.
    *   `type`: Type of notification (`success`, `error`, `info`).
    *   `visible`: Controls the visibility of the notification.
    *   **Actions**: `showNotification` and `hideNotification` are used to control notification display.

### 7. API Integration

All interactions with the backend API are encapsulated within `src/lib/api.ts`.

*   An Axios instance (`api`) is configured with a base URL and an interceptor.
*   The interceptor automatically attaches the authentication token to outgoing requests.
*   It also handles global 401 (Unauthorized) responses by clearing the token and redirecting to the login page.
*   Each API function (`login`, `getProfile`, `savePreferences`, etc.) is an `async` function that makes an HTTP request and handles basic error propagation.

### 8. Authentication Flow

1.  **Login/Register**: Users provide credentials/details on `Login.tsx` or `Register.tsx`.
2.  **Redux Thunks**: `loginUser` or `registerUser` thunks are dispatched, which call the respective API functions in `src/lib/api.ts`.
3.  **Token Storage**: Upon successful login, the `access_token` is stored in `localStorage` and the Redux `userSlice` state.
4.  **Protected Routes**: `ProtectedRoute.tsx` checks for the presence of a token in `localStorage` to guard routes.
5.  **Profile Fetching**: The `useAuth` hook dispatches `fetchUserProfile` when the `token` is present, populating the Redux `user` state with profile details.
6.  **Logout**: The `logout` action in `userSlice` clears the token from `localStorage` and Redux state, effectively logging out the user.

### 9. Styling Approach

*   **Tailwind CSS**: The primary styling framework. Utility-first CSS classes are applied directly in JSX for rapid UI development and consistent design.
*   **`index.css`**: Contains Tailwind's base styles and any custom global CSS.
*   **`tailwind.config.js`**: Configures Tailwind, including custom colors and fonts defined in `src/constants/theme.ts`.

### 10. Development Workflow

*   **`npm run dev`**: Starts the development server using Vite.
*   **`npm run build`**: Compiles the TypeScript code and bundles the application for production.
*   **`npm run lint`**: Runs ESLint to check for code quality and style issues, using `eslint.config.js` for configuration.
