export interface User {
    id: string;
    name: string;
    email: string;
    companyName?: string;
    avatar?: string;
}

export interface AuthState {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
}
