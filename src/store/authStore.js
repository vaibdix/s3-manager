// store/authStore.js
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const authStore = create(
  persist(
    (set) => ({
      isAuthenticated: false,
      isLoading: false,
      user: null,
      session: null,
      error: null,

      setAuthenticated: (isAuthenticated, user = null) =>
        set({ isAuthenticated, user }),

      clearError: () => set({ error: null }),

      resetAuth: () =>
        set({
          isAuthenticated: false,
          isLoading: false,
          user: null,
          session: null,
          error: null,
        }),

      cognitoConfig: {}, // kept only to avoid undefined access

      setCognitoConfig: () => {
      },

      initializeAuth: async () => {
        return false;
      },

      signUp: async () => {
        throw new Error('Authentication is disabled (Cognito removed).');
      },

      confirmRegistration: async () => {
        throw new Error('Authentication is disabled (Cognito removed).');
      },

      resendConfirmationCode: async () => {
        throw new Error('Authentication is disabled (Cognito removed).');
      },

      signIn: async () => {
        throw new Error('Authentication is disabled (Cognito removed).');
      },

      signOut: async () => {
        // treat as local sign out
        set({
          isAuthenticated: false,
          user: null,
          session: null,
          isLoading: false,
          error: null,
        });
      },

      forgotPassword: async () => {
        throw new Error('Authentication is disabled (Cognito removed).');
      },

      confirmPassword: async () => {
        throw new Error('Authentication is disabled (Cognito removed).');
      },

      changePassword: async () => {
        throw new Error('Authentication is disabled (Cognito removed).');
      },

      updateAttributes: async () => {
        throw new Error('Authentication is disabled (Cognito removed).');
      },

      getAWSCredentials: async () => {
        throw new Error('AWS credentials via Cognito are disabled.');
      },

      refreshSession: async () => {
        // no session to refresh
        return null;
      },

      checkAuth: async () => {
        // with no Cognito, we default to "not authenticated"
        return false;
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        isAuthenticated: state.isAuthenticated,
        user: state.user,
      }),
    }
  )
);

export default authStore;
