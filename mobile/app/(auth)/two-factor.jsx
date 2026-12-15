import Constants from 'expo-constants';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, ErrorText, Input } from '../../src/components/ui';
import { useAuth } from '../../src/context/AuthContext';
import { api, errorMessage } from '../../src/lib/api';
import { useI18n } from '../../src/lib/i18n';
import { useColors } from '../../src/lib/theme';

export default function TwoFactor() {
    const { t } = useI18n();
    const { c } = useColors();
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const auth = useAuth();
    const { challenge } = useLocalSearchParams();

    const [recovery, setRecovery] = useState(false);
    const [code, setCode] = useState('');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    const submit = async () => {
        setBusy(true);
        setError('');

        try {
            const data = await api.post(
                '/auth/two-factor',
                {
                    challenge,
                    device_name: Constants.deviceName ?? Platform.OS,
                    ...(recovery ? { recovery_code: code.trim() } : { code: code.trim() }),
                },
                { auth: false },
            );

            await auth.signIn({ baseUrl: auth.baseUrl, token: data.token, user: data.user });
        } catch (e) {
            setError(errorMessage(e, t('Error')));
        } finally {
            setBusy(false);
        }
    };

    return (
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: c.bg }}>
            <ScrollView contentContainerStyle={{ padding: 24, paddingTop: insets.top + 40 }} keyboardShouldPersistTaps="handled">
                <Text style={{ fontSize: 26, fontWeight: '800', color: c.text }}>{t('Two-factor authentication')}</Text>
                <Text style={{ color: c.muted, marginTop: 6, marginBottom: 28 }}>
                    {recovery ? t('Enter one of your emergency recovery codes.') : t('Enter the code from your authenticator app.')}
                </Text>

                <ErrorText>{error}</ErrorText>

                <Input
                    label={recovery ? t('Recovery code') : t('Authentication code')}
                    value={code}
                    onChangeText={setCode}
                    keyboardType={recovery ? 'default' : 'number-pad'}
                    autoCapitalize="none"
                    autoCorrect={false}
                    textContentType="oneTimeCode"
                    autoFocus
                    onSubmitEditing={submit}
                />

                <Button title={t('Confirm')} onPress={submit} loading={busy} disabled={!code.trim()} />

                <Pressable
                    onPress={() => {
                        setRecovery((v) => !v);
                        setCode('');
                        setError('');
                    }}
                    style={{ alignSelf: 'center', marginTop: 18 }}
                >
                    <Text style={{ color: c.brand, fontWeight: '500' }}>
                        {recovery ? t('Use an authentication code') : t('Use a recovery code')}
                    </Text>
                </Pressable>
                <Pressable onPress={() => router.back()} style={{ alignSelf: 'center', marginTop: 14 }}>
                    <Text style={{ color: c.muted }}>{t('Back')}</Text>
                </Pressable>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}
