/**
 * Клиент за JSON API на NoteHub (/api/v1). Токенът, адресът на сървъра и езикът се задават
 * чрез configureApi() от AuthProvider.
 */
const config = { baseUrl: '', token: null, lang: 'bg', onUnauthorized: () => {} };

export const configureApi = (patch) => Object.assign(config, patch);
export const getBaseUrl = () => config.baseUrl;

export class ApiError extends Error {
    constructor(status, message, errors = {}) {
        super(message);
        this.status = status;
        this.errors = errors;
    }
}

/** "notehub.example.com/" → "https://notehub.example.com" (http:// се запазва, ако е въведено). */
export function normalizeBaseUrl(input) {
    const trimmed = input.trim().replace(/\/+$/, '');

    if (!trimmed) return '';

    return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

/** Първото съобщение за грешка от валидацията (или резервно). */
export function errorMessage(error, fallback) {
    const first = Object.values(error?.errors ?? {})[0];

    return (Array.isArray(first) ? first[0] : first) ?? (error?.status ? error.message : fallback);
}

/** Относителен адрес на сървъра (/storage/…) → абсолютен. */
export const mediaUrl = (url) => (!url ? null : /^https?:\/\//i.test(url) ? url : `${config.baseUrl}${url}`);

export async function request(method, path, { body, form, query, auth = true } = {}) {
    const params = query ? Object.entries(query).filter(([, v]) => v !== '' && v != null && v !== 'all') : [];
    const qs = params.length ? `?${params.map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join('&')}` : '';

    const headers = { Accept: 'application/json', 'Accept-Language': config.lang };

    if (auth && config.token) headers.Authorization = `Bearer ${config.token}`;
    if (body) headers['Content-Type'] = 'application/json';

    let response;

    try {
        response = await fetch(`${config.baseUrl}/api/v1${path}${qs}`, {
            method,
            headers,
            body: form ?? (body ? JSON.stringify(body) : undefined),
        });
    } catch (e) {
        throw new ApiError(0, 'network');
    }

    const data = await response.json().catch(() => ({}));

    if (response.status === 401 && auth) config.onUnauthorized();

    if (!response.ok) throw new ApiError(response.status, data.message ?? 'Error', data.errors ?? {});

    return data;
}

export const api = {
    get: (path, options) => request('GET', path, options),
    post: (path, body, options) => request('POST', path, { ...options, body }),
    put: (path, body, options) => request('PUT', path, { ...options, body }),
    patch: (path, body, options) => request('PATCH', path, { ...options, body }),
    del: (path, options) => request('DELETE', path, options),
};

/** Качва изображение (от expo-image-picker) и връща относителния му адрес. */
export async function uploadImage(asset) {
    const form = new FormData();

    form.append('image', {
        uri: asset.uri,
        name: asset.fileName ?? `photo-${Date.now()}.jpg`,
        type: asset.mimeType ?? 'image/jpeg',
    });

    return (await request('POST', '/uploads', { form })).url;
}
