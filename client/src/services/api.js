const API_URL = '/api'; // Proxy handles the rest

// Simple console logger for showcase
const logger = {
    info: (msg, meta) => console.log(`[INFO] ${msg}`, meta),
    warn: (msg, meta) => console.warn(`[WARN] ${msg}`, meta),
    error: (msg, meta) => console.error(`[ERROR] ${msg}`, meta),
    success: (msg, meta) => console.log(`[SUCCESS] ${msg}`, meta),
};

export const api = async (endpoint, method = 'GET', body = null) => {
    let accessToken = localStorage.getItem('accessToken');

    const makeRequest = async (token) => {
        const headers = { 'Content-Type': 'application/json' };
        if (token) headers['Authorization'] = `Bearer ${token}`;

        const config = {
            method,
            headers,
            body: body ? JSON.stringify(body) : null
        };

        const response = await fetch(`${API_URL}${endpoint}`, config);

        if (response.status === 401) {
            // Simple refresh logic
            try {
                const refreshed = await refreshToken();
                if (refreshed) {
                    return makeRequest(refreshed);
                }
            } catch (e) {
                localStorage.removeItem('accessToken');
                localStorage.removeItem('refreshToken');
                window.location.href = '/login';
                throw e;
            }
        }

        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.msg || 'API Error');
        }
        return data;
    };

    return makeRequest(accessToken);
};

const refreshToken = async () => {
    const token = localStorage.getItem('refreshToken');
    if (!token) throw new Error('No refresh token');

    const res = await fetch(`${API_URL}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: token })
    });

    if (!res.ok) throw new Error('Refresh failed');
    const data = await res.json();
    localStorage.setItem('accessToken', data.accessToken);
    return data.accessToken;
};
