import { jwtDecode } from 'jwt-decode';

export const setToken = (token) => {
    localStorage.setItem('auth_token', token);
};

export const getToken = () => {
    return localStorage.getItem('auth_token');
};

export const logout = () => {
    localStorage.removeItem('auth_token');
    window.location.href = '/login';
};

export const getUserContext = () => {
    const token = getToken();
    if (!token) return null;

    try {
        const decoded = jwtDecode(token);
        // Check if token has expired
        if (decoded.exp * 1000 < Date.now()) {
            logout();
            return null;
        }
        return decoded; // Returns { id, role, ... } depending on JWT payload
    } catch {
        return null;
    }
};
