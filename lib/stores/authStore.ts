import { create } from 'zustand';
import { User } from '../types/auth.types';

interface AuthStore {
    user: User | null;
    isAuthenticated: boolean;
    login: (email: string, name?: string) => void;
    logout: () => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
    user: null,
    isAuthenticated: false,
    login: (email, name = 'User') => set({
        user: {
            id: '1',
            name,
            email,
            avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`
        },
        isAuthenticated: true
    }),
    logout: () => set({ user: null, isAuthenticated: false }),
}));
