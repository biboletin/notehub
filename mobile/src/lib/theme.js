import { useColorScheme } from 'react-native';

const light = {
    bg: '#f8fafc', card: '#ffffff', border: '#e2e8f0', text: '#0f172a', muted: '#64748b',
    brand: '#4f46e5', brandSoft: '#eef2ff', onBrand: '#ffffff', danger: '#dc2626', code: '#0f172a',
};
const dark = {
    bg: '#0b1020', card: '#0f172a', border: '#1e293b', text: '#f1f5f9', muted: '#94a3b8',
    brand: '#6366f1', brandSoft: '#1e1b4b', onBrand: '#ffffff', danger: '#f87171', code: '#020617',
};

/** Цветове според системната тема. */
export function useColors() {
    const isDark = useColorScheme() === 'dark';

    return { isDark, c: isDark ? dark : light };
}
