import { Stack } from 'expo-router';
import { useI18n } from '../../src/lib/i18n';
import { useColors } from '../../src/lib/theme';

export default function AppLayout() {
    const { t } = useI18n();
    const { c } = useColors();

    return (
        <Stack
            screenOptions={{
                headerStyle: { backgroundColor: c.card },
                headerTintColor: c.text,
                contentStyle: { backgroundColor: c.bg },
                headerBackTitle: t('Back'),
            }}
        >
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="note/[id]" options={{ title: '' }} />
            <Stack.Screen name="note/edit" options={{ title: t('Note'), presentation: 'modal' }} />
        </Stack>
    );
}
