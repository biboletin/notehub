import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from '../src/context/AuthContext';
import { I18nProvider } from '../src/lib/i18n';
import { useColors } from '../src/lib/theme';
import { ActivityIndicator, View } from 'react-native';

function Routes() {
    const { ready, token } = useAuth();
    const { c } = useColors();

    if (!ready) {
        return (
            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: c.bg }}>
                <ActivityIndicator color={c.brand} />
            </View>
        );
    }

    return (
        <Stack screenOptions={{ headerShown: false }}>
            <Stack.Protected guard={!!token}>
                <Stack.Screen name="(app)" />
            </Stack.Protected>
            <Stack.Protected guard={!token}>
                <Stack.Screen name="(auth)" />
            </Stack.Protected>
        </Stack>
    );
}

export default function RootLayout() {
    const { isDark } = useColors();

    return (
        <SafeAreaProvider>
            <I18nProvider>
                <AuthProvider>
                    <StatusBar style={isDark ? 'light' : 'dark'} />
                    <Routes />
                </AuthProvider>
            </I18nProvider>
        </SafeAreaProvider>
    );
}
