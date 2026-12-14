/** Маха празните филтри (и type=all), за да е URL адресът чист. */
export function clean(params) {
    return Object.fromEntries(
        Object.entries(params).filter(([, value]) => value !== '' && value != null && value !== 'all'),
    );
}
