import { create } from 'zustand';

const getStoredAuth = () => {
  try {
    const stored = localStorage.getItem('auth-storage');
    return stored ? JSON.parse(stored) : { user: null, token: null, isAuthenticated: false };
  } catch {
    return { user: null, token: null, isAuthenticated: false };
  }
};

export const useAuthStore = create((set) => ({
  ...getStoredAuth(),
  
  setAuth: (user, token) => {
    const newState = { user, token, isAuthenticated: true };
    localStorage.setItem('auth-storage', JSON.stringify(newState));
    set(newState);
  },
  
  updateUser: (userData) => set((state) => {
    const newState = { ...state, user: { ...state.user, ...userData } };
    localStorage.setItem('auth-storage', JSON.stringify(newState));
    return newState;
  }),
  
  logout: () => {
    localStorage.removeItem('auth-storage');
    set({ user: null, token: null, isAuthenticated: false });
  },
}));
