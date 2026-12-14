/** Заглавия за fetch към Laravel (CSRF чрез XSRF-TOKEN бисквитката). */
export function jsonHeaders(extra = {}) {
    const xsrf = document.cookie.split('; ').find((c) => c.startsWith('XSRF-TOKEN='))?.split('=')[1];

    return {
        Accept: 'application/json',
        ...(xsrf ? { 'X-XSRF-TOKEN': decodeURIComponent(xsrf) } : {}),
        ...extra,
    };
}

/** JSON заявка. Връща { ok, status, data } и не хвърля при HTTP грешки. */
export async function api(method, url, body) {
    const response = await fetch(url, {
        method,
        credentials: 'same-origin',
        headers: jsonHeaders(body ? { 'Content-Type': 'application/json' } : {}),
        body: body ? JSON.stringify(body) : undefined,
    });

    return { ok: response.ok, status: response.status, data: await response.json().catch(() => ({})) };
}
