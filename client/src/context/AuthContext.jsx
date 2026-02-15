import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const checkUser = async () => {
            if (localStorage.getItem('accessToken')) {
                try {
                    // This endpoint needs to be implemented in backend or use a mock
                    // For showcase, we can assume decoding the token or a simple /me endpoint
                    // Let's assume we decode token for now or just set a dummy user if backend isn't fully ready
                    // But in a real showcase we want real auth.
                    // Let's rely on api call failure to clear auth.
                    // Since we don't have /users/me in the simplified backend yet, I should add it or use a different check.
                    // I'll add /users/me to server.js or just store user info in localstorage for demo simplification?
                    // No, let's add a simple /me endpoint to server.js later or just decode token here.
                    // For now, I'll just set loading false and assume if token exists we are mostly good, 
                    // or better, decode the token payload.
                    
                    const token = localStorage.getItem('accessToken');
                    if (token) {
                        const payload = JSON.parse(atob(token.split('.')[1]));
                        setUser({ ...payload.user, role: payload.role }); 
                    }
                } catch (e) {
                    console.error("Auth check failed", e);
                    localStorage.removeItem('accessToken');
                }
            }
            setLoading(false);
        };
        checkUser();
    }, []);

    const login = async (email, password) => {
        const data = await api('/auth/login', 'POST', { email, password });
        localStorage.setItem('accessToken', data.accessToken);
        localStorage.setItem('refreshToken', data.refreshToken);
        const payload = JSON.parse(atob(data.accessToken.split('.')[1]));
        setUser({ ...payload.user, role: payload.role });
    };

    const logout = () => {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        setUser(null);
        window.location.href = '/login';
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, loading }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
