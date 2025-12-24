// src/services/authService.ts
// Authentication service for communicating with the backend

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

interface LoginRequest {
    email: string;
    password: string;
}

interface RegisterRequest {
    email: string;
    password: string;
    name?: string;
}

interface AuthResponse {
    message: string;
    user: {
        id: number;
        email: string;
        name: string | null;
        role: string;
    };
    token: string;
}

interface UserResponse {
    user: {
        id: number;
        email: string;
        name: string | null;
        role: string;
        created_at: string;
        last_login: string | null;
    };
}

const TOKEN_KEY = 'dds_auth_token';

/**
 * Store the JWT token in localStorage
 */
export function setToken(token: string): void {
    localStorage.setItem(TOKEN_KEY, token);
}

/**
 * Get the JWT token from localStorage
 */
export function getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
}

/**
 * Remove the JWT token from localStorage
 */
export function removeToken(): void {
    localStorage.removeItem(TOKEN_KEY);
}

/**
 * Check if the user has a token stored
 */
export function hasToken(): boolean {
    return !!getToken();
}

/**
 * Login with email and password
 */
export async function login(data: LoginRequest): Promise<AuthResponse> {
    const response = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Login failed');
    }

    const result: AuthResponse = await response.json();
    setToken(result.token);
    return result;
}

/**
 * Register a new user
 */
export async function register(data: RegisterRequest): Promise<AuthResponse> {
    const response = await fetch(`${API_URL}/api/auth/register`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Registration failed');
    }

    const result: AuthResponse = await response.json();
    setToken(result.token);
    return result;
}

/**
 * Logout the current user
 */
export function logout(): void {
    removeToken();
}

/**
 * Get the current authenticated user info
 */
export async function getCurrentUser(): Promise<UserResponse> {
    const token = getToken();
    if (!token) {
        throw new Error('No authentication token');
    }

    const response = await fetch(`${API_URL}/api/auth/me`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    if (!response.ok) {
        if (response.status === 401) {
            removeToken();
            throw new Error('Session expired');
        }
        const error = await response.json();
        throw new Error(error.error || 'Failed to get user info');
    }

    return response.json();
}

/**
 * Change the user's password
 */
export async function changePassword(
    currentPassword: string,
    newPassword: string
): Promise<{ message: string }> {
    const token = getToken();
    if (!token) {
        throw new Error('No authentication token');
    }

    const response = await fetch(`${API_URL}/api/auth/password`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ currentPassword, newPassword }),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to change password');
    }

    return response.json();
}

/**
 * Refresh the JWT token
 */
export async function refreshToken(): Promise<{ token: string }> {
    const token = getToken();
    if (!token) {
        throw new Error('No authentication token');
    }

    const response = await fetch(`${API_URL}/api/auth/refresh`, {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    if (!response.ok) {
        if (response.status === 401) {
            removeToken();
            throw new Error('Session expired');
        }
        const error = await response.json();
        throw new Error(error.error || 'Failed to refresh token');
    }

    const result = await response.json();
    setToken(result.token);
    return result;
}

/**
 * Get authorization headers for API requests
 */
export function getAuthHeaders(): Record<string, string> {
    const token = getToken();
    if (!token) {
        return {};
    }
    return {
        Authorization: `Bearer ${token}`,
    };
}
