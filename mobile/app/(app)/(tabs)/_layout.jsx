import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import { useI18n } from '../../../src/lib/i18n';
import { useColors } from '../../../src/lib/theme';

export default function TabsLayout() {
    const { t } = useI18n();
    const { c } = useColors();

    return (
        <Tabs
            screenOptions={{
                headerStyle: { backgroundColor: c.card },
                headerTintColor: c.text,
                tabBarStyle: { backgroundColor: c.card, borderTopColor: c.border },
                tabBarActiveTintColor: c.brand,
                tabBarInactiveTintColor: c.muted,
            }}
        >
            <Tabs.Screen name="index" options={{ title: t('My notes'), tabBarLabel: t('Notes'), tabBarIcon: () => <Text style={{ fontSize: 18 }}>📝</Text> }} />
            <Tabs.Screen name="profile" options={{ title: t('Profile'), tabBarIcon: () => <Text style={{ fontSize: 18 }}>👤</Text> }} />
        </Tabs>
    );
}
