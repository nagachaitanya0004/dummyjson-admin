/*
 * Why Zustand over Redux:
 * - Zero boilerplate: no actions/reducers/dispatchers to wire up
 * - Built-in async: async functions work natively without middleware like redux-thunk
 * - Small footprint: <1KB gzipped vs Redux Toolkit's 11KB+
 * - Hook-based API: components subscribe only to the slice they need (prevents over-renders)
 * - Immer integration: safe immutable updates with mutable syntax via produce()
 * - Perfect for small-medium apps where Redux's complexity adds no value
 */

import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { persist } from 'zustand/middleware';
import axios from 'axios';
import type { AuthUser } from '@/types';

/**
 * AuthStore State Shape
 * 
 * Why these fields:
 * - user: Full user object from API (needed for display in UI)
 * - token: JWT token for API authentication
 * - isAuthenticated: Boolean flag for quick auth checks (avoids null checks everywhere)
 * - isLoading: Prevents double-submits and shows loading UI
 * - error: User-friendly error messages for display
 */
interface AuthStore {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  // Actions
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  initializeAuth: () => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthStore>()(
  // Persist middleware: auto-syncs state to localStorage
  // Why persist? Prevents login flicker on page refresh
  persist(
    immer((set, get) => ({
      // Initial state
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      /**
       * Login Action
       * 
       * Flow:
       * 1. Set loading state (disables form, shows spinner)
       * 2. Call DummyJSON auth endpoint
       * 3. On success: store user + token in state AND localStorage
       * 4. On failure: set error message for display
       * 5. Always clear loading in finally block
       * 
       * Why localStorage AND Zustand persist?
       * - Zustand persist: syncs entire store automatically
       * - Manual localStorage: needed for axios interceptor to read token
       *   (interceptor runs before Zustand hydrates on page load)
       */
      login: async (username: string, password: string) => {
        // Clear any previous errors
        set((state) => {
          state.error = null;
          state.isLoading = true;
        });

        try {
          // Call DummyJSON auth API
          // expiresInMins: 60 gives us 1 hour token validity
          const { data } = await axios.post('https://dummyjson.com/auth/login', {
            username,
            password,
            expiresInMins: 60,
          });

          // Transform API response to our AuthUser shape
          const user: AuthUser = {
            id: data.id,
            username: data.username,
            email: data.email,
            firstName: data.firstName,
            lastName: data.lastName,
            token: data.token,
            image: data.image,
          };

          // Update Zustand state
          set((state) => {
            state.user = user;
            state.token = data.token;
            state.isAuthenticated = true;
            state.error = null;
          });

          // Persist to localStorage for axios interceptor
          // Why separate from Zustand persist? Axios interceptor needs
          // immediate access before Zustand hydration completes
          if (typeof window !== 'undefined') {
            localStorage.setItem('auth_token', data.token);
            localStorage.setItem('auth_user', JSON.stringify(user));
          }
        } catch (error) {
          // Normalize error messages for user display
          const errorMessage =
            (error as { response?: { data?: { message?: string } }; message?: string }).response?.data?.message ||
            (error as { message?: string }).message ||
            'Invalid username or password. Please try again.';

          set((state) => {
            state.error = errorMessage;
            state.isAuthenticated = false;
          });

          // Re-throw for component-level handling if needed
          throw new Error(errorMessage);
        } finally {
          // Always clear loading state, even on error
          set((state) => {
            state.isLoading = false;
          });
        }
      },

      /**
       * Logout Action
       * 
       * Why clear everything?
       * - Security: remove sensitive data from memory
       * - UX: clean slate for next login
       * - localStorage: prevent stale token usage
       */
      logout: () => {
        set((state) => {
          state.user = null;
          state.token = null;
          state.isAuthenticated = false;
          state.error = null;
        });

        // Clear localStorage
        if (typeof window !== 'undefined') {
          localStorage.removeItem('auth_token');
          localStorage.removeItem('auth_user');
        }
      },

      /**
       * Initialize Auth on App Start
       * 
       * Why needed?
       * - Zustand persist middleware handles state hydration automatically
       * - But we need to validate that persisted data is still valid
       * - This runs once on app mount to check localStorage consistency
       * 
       * Note: With persist middleware, this is mostly for validation.
       * The middleware will auto-restore state from localStorage.
       */
      initializeAuth: () => {
        if (typeof window === 'undefined') return;

        const token = localStorage.getItem('auth_token');
        const userStr = localStorage.getItem('auth_user');

        // If both exist, we have a valid session
        if (token && userStr) {
          try {
            const user = JSON.parse(userStr) as AuthUser;

            // Validate user object has required fields
            if (user.id && user.username && user.token) {
              set((state) => {
                state.user = user;
                state.token = token;
                state.isAuthenticated = true;
              });
            } else {
              // Invalid user object, clear everything
              get().logout();
            }
          } catch {
            // JSON parse failed, clear everything
            get().logout();
          }
        } else {
          // Incomplete session data, clear everything
          get().logout();
        }
      },

      /**
       * Clear Error
       * 
       * Why separate action?
       * - Allows dismissing error alerts without affecting other state
       * - Common pattern: user dismisses error, tries again
       */
      clearError: () => {
        set((state) => {
          state.error = null;
        });
      },
    })),
    {
      name: 'auth-storage', // localStorage key
      // Only persist these fields (exclude isLoading, error)
      // Why? Loading/error are transient UI state, not session data
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
