/** Качва изображение към POST /uploads и връща адреса му. Хвърля Error със съобщение за потребителя. */
export async function uploadImage(file) {
    const body = new FormData();
    body.append('image', file);

    const xsrf = document.cookie.split('; ').find((c) => c.startsWith('XSRF-TOKEN='))?.split('=')[1];

    const response = await fetch('/uploads', {
        method: 'POST',
        body,
        credentials: 'same-origin',
        headers: { Accept: 'application/json', ...(xsrf ? { 'X-XSRF-TOKEN': decodeURIComponent(xsrf) } : {}) },
    });

    const json = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(json.errors?.image?.[0] ?? json.message ?? `HTTP ${response.status}`);
    }

    return json.url;
}
