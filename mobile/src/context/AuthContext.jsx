import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, configureApi } from '../lib/api';
import { getItem, KEYS, setItem } from '../lib/storage';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [state, setState] = useState({ ready: false, token: null, user: null, baseUrl: '' });

    const clearSession = useCallback(async () => {
        configureApi({ token: null });
        await setItem(KEYS.token, null);
        setState((s) => ({ ...s, token: null, user: null }));
    }, []);

    useEffect(() => {
        configureApi({ onUnauthorized: clearSession });

        (async () => {
            const [token, baseUrl] = await Promise.all([getItem(KEYS.token), getItem(KEYS.baseUrl)]);
            configureApi({ token, baseUrl: baseUrl ?? '' });

            let user = null;
            let valid = !!token;

            if (token && baseUrl) {
                try {
                    user = (await api.get('/me')).user;
                } catch (e) {
                    // Невалиден токен (401) → излизане; при липса на мрежа сесията се запазва.
                    if (e.status === 401) valid = false;
                }
            }

            setState({ ready: true, token: valid ? token : null, user, baseUrl: baseUrl ?? '' });
        })();
    }, [clearSession]);

    const signIn = useCallback(async ({ baseUrl, token, user }) => {
        configureApi({ baseUrl, token });
        await Promise.all([setItem(KEYS.baseUrl, baseUrl), setItem(KEYS.token, token)]);
        setState({ ready: true, token, user, baseUrl });
    }, []);

    const signOut = useCallback(async () => {
        try {
            await api.post('/auth/logout');
        } catch (e) {
            /* токенът се изчиства локално и при грешка */
        }

        await clearSession();
    }, [clearSession]);

    const setBaseUrl = useCallback(async (baseUrl) => {
        configureApi({ baseUrl });
        await setItem(KEYS.baseUrl, baseUrl);
        setState((s) => ({ ...s, baseUrl }));
    }, []);

    const updateUser = useCallback((user) => setState((s) => ({ ...s, user })), []);

    const value = useMemo(
        () => ({ ...state, signIn, signOut, setBaseUrl, updateUser }),
        [state, signIn, signOut, setBaseUrl, updateUser],
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
