import { jsonHeaders } from './http';

/** Качва изображение към POST /uploads и връща адреса му. Хвърля Error със съобщение за потребителя. */
export async function uploadImage(file) {
    const body = new FormData();
    body.append('image', file);

    const response = await fetch('/uploads', {
        method: 'POST',
        body,
        credentials: 'same-origin',
        headers: jsonHeaders(),
    });

    const json = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(json.errors?.image?.[0] ?? json.message ?? `HTTP ${response.status}`);
    }

    return json.url;
}
