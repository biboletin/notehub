import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, ErrorText, Input } from '../../src/components/ui';
import { useAuth } from '../../src/context/AuthContext';
import { api, errorMessage, normalizeBaseUrl } from '../../src/lib/api';
import { useI18n } from '../../src/lib/i18n';
import { useColors } from '../../src/lib/theme';

export default function Login() {
    const { t, lang, setLang } = useI18n();
    const { c } = useColors();
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const auth = useAuth();

    const [server, setServer] = useState(auth.baseUrl);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [errors, setErrors] = useState({});
    const [busy, setBusy] = useState(false);

    const submit = async () => {
        const baseUrl = normalizeBaseUrl(server);
        const next = {};

        if (!baseUrl) next.server = t('Enter the server address.');
        if (!email.trim()) next.email = t('Enter your email.');
        if (!password) next.password = t('Enter your password.');

        setErrors(next);
        if (Object.keys(next).length) return;

        setBusy(true);

        try {
            await auth.setBaseUrl(baseUrl);

            const data = await api.post(
                '/auth/login',
                { email: email.trim(), password, device_name: Constants.deviceName ?? Platform.OS },
                { auth: false },
            );

            if (data.two_factor) {
                router.push({ pathname: '/two-factor', params: { challenge: data.challenge } });
            } else {
                await auth.signIn({ baseUrl, token: data.token, user: data.user });
            }
        } catch (e) {
            setErrors({
                form: e.status === 0 ? t('Cannot reach the server. Check the address and your connection.') : errorMessage(e, t('Error')),
            });
        } finally {
            setBusy(false);
        }
    };

    return (
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: c.bg }}>
            <ScrollView contentContainerStyle={{ padding: 24, paddingTop: insets.top + 40, paddingBottom: insets.bottom + 24 }} keyboardShouldPersistTaps="handled">
                <Text style={{ fontSize: 30, fontWeight: '800', color: c.text }}>NoteHub</Text>
                <Text style={{ color: c.muted, marginTop: 6, marginBottom: 28 }}>{t('Sign in to your account to continue.')}</Text>

                <ErrorText>{errors.form}</ErrorText>

                <Input
                    label={t('Server')}
                    value={server}
                    onChangeText={setServer}
                    placeholder="https://notehub.example.com"
                    autoCapitalize="none"
                    autoCorrect={false}
                    keyboardType="url"
                    error={errors.server}
                />
                <Input
                    label={t('Email')}
                    value={email}
                    onChangeText={setEmail}
                    autoCapitalize="none"
                    autoCorrect={false}
                    keyboardType="email-address"
                    textContentType="emailAddress"
                    error={errors.email}
                />
                <Input
                    label={t('Password')}
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                    textContentType="password"
                    error={errors.password}
                    onSubmitEditing={submit}
                />

                <Button title={t('Sign in')} onPress={submit} loading={busy} />

                <Pressable
                    onPress={() => normalizeBaseUrl(server) && Linking.openURL(`${normalizeBaseUrl(server)}/forgot-password`)}
                    style={{ alignSelf: 'center', marginTop: 18 }}
                >
                    <Text style={{ color: c.brand, fontWeight: '500' }}>{t('Forgot password?')}</Text>
                </Pressable>

                <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 12, marginTop: 28 }}>
                    {['bg', 'en'].map((code) => (
                        <Pressable key={code} onPress={() => setLang(code)}>
                            <Text style={{ color: lang === code ? c.brand : c.muted, fontWeight: lang === code ? '700' : '400' }}>{code.toUpperCase()}</Text>
                        </Pressable>
                    ))}
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}
