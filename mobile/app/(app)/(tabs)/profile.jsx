import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { Button, Card, ErrorText, Input } from '../../../src/components/ui';
import { useAuth } from '../../../src/context/AuthContext';
import { api, errorMessage } from '../../../src/lib/api';
import { useI18n } from '../../../src/lib/i18n';
import { useColors } from '../../../src/lib/theme';

function initials(name = '') {
    const parts = name.trim().split(/\s+/).filter(Boolean);

    return parts.length === 0 ? '?' : (parts.length === 1 ? parts[0].slice(0, 2) : parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function Profile() {
    const { t, lang, setLang } = useI18n();
    const { c } = useColors();
    const auth = useAuth();

    const [stats, setStats] = useState(null);
    const [form, setForm] = useState({ name: '', email: '', bio: '' });
    const [errors, setErrors] = useState({});
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);

    const [pw, setPw] = useState({ current_password: '', password: '', password_confirmation: '' });
    const [pwErrors, setPwErrors] = useState({});
    const [pwOpen, setPwOpen] = useState(false);
    const [pwSaving, setPwSaving] = useState(false);

    useFocusEffect(
        useCallback(() => {
            api.get('/profile')
                .then((data) => {
                    setStats(data.stats);
                    setForm({ name: data.user.name, email: data.user.email, bio: data.user.bio ?? '' });
                    auth.updateUser(data.user);
                })
                .catch(() => {});
            // eslint-disable-next-line react-hooks/exhaustive-deps
        }, []),
    );

    const saveProfile = async () => {
        setErrors({});
        setSaving(true);
        setSaved(false);

        try {
            const data = await api.put('/profile', form);
            auth.updateUser(data.user);
            setSaved(true);
        } catch (e) {
            if (e.status === 422) setErrors(e.errors);
            else Alert.alert(t('Error'), errorMessage(e, t('Error')));
        } finally {
            setSaving(false);
        }
    };

    const savePassword = async () => {
        setPwErrors({});
        setPwSaving(true);

        try {
            await api.put('/profile/password', pw);
            setPw({ current_password: '', password: '', password_confirmation: '' });
            setPwOpen(false);
            Alert.alert(t('Password changed.'));
        } catch (e) {
            if (e.status === 422) setPwErrors(e.errors);
            else Alert.alert(t('Error'), errorMessage(e, t('Error')));
        } finally {
            setPwSaving(false);
        }
    };

    const confirmSignOut = () =>
        Alert.alert(t('Sign out'), t('Do you want to sign out?'), [
            { text: t('Cancel'), style: 'cancel' },
            { text: t('Sign out'), style: 'destructive', onPress: auth.signOut },
        ]);

    const statCards = stats ? [[t('Notes'), stats.notes], [t('Folders'), stats.folders], [t('Shared notes'), stats.shared]] : [];

    return (
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
            <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40, gap: 14 }} keyboardShouldPersistTaps="handled">
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
                    <View style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: c.brand, alignItems: 'center', justifyContent: 'center' }}>
                        <Text style={{ color: c.onBrand, fontSize: 20, fontWeight: '700' }}>{initials(auth.user?.name)}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                        <Text numberOfLines={1} style={{ color: c.text, fontSize: 18, fontWeight: '700' }}>{auth.user?.name}</Text>
                        <Text numberOfLines={1} style={{ color: c.muted }}>{auth.user?.email}</Text>
                    </View>
                </View>

                <View style={{ flexDirection: 'row', gap: 10 }}>
                    {statCards.map(([label, value]) => (
                        <Card key={label} style={{ flex: 1, padding: 12 }}>
                            <Text style={{ color: c.muted, fontSize: 11 }}>{label}</Text>
                            <Text style={{ color: c.text, fontSize: 24, fontWeight: '700', marginTop: 4 }}>{value}</Text>
                        </Card>
                    ))}
                </View>

                <Card>
                    <Input label={t('Name')} value={form.name} onChangeText={(v) => setForm({ ...form, name: v })} maxLength={60} error={errors.name?.[0]} />
                    <Input label={t('Email')} value={form.email} onChangeText={(v) => setForm({ ...form, email: v })} autoCapitalize="none" keyboardType="email-address" error={errors.email?.[0]} />
                    <Input label={t('About me')} value={form.bio} onChangeText={(v) => setForm({ ...form, bio: v })} multiline maxLength={160} error={errors.bio?.[0]} />
                    <Button title={saved ? t('Profile saved.') : t('Save changes')} onPress={saveProfile} loading={saving} />
                </Card>

                <Card>
                    <Pressable onPress={() => setPwOpen((v) => !v)}>
                        <Text style={{ color: c.text, fontWeight: '600' }}>{t('Change password')}</Text>
                    </Pressable>
                    {pwOpen ? (
                        <View style={{ marginTop: 14 }}>
                            <Input label={t('Current password')} value={pw.current_password} onChangeText={(v) => setPw({ ...pw, current_password: v })} secureTextEntry error={pwErrors.current_password?.[0]} />
                            <Input label={t('New password')} value={pw.password} onChangeText={(v) => setPw({ ...pw, password: v })} secureTextEntry error={pwErrors.password?.[0]} />
                            <Input label={t('Confirm new password')} value={pw.password_confirmation} onChangeText={(v) => setPw({ ...pw, password_confirmation: v })} secureTextEntry error={pwErrors.password_confirmation?.[0]} />
                            <ErrorText>{pwErrors.form}</ErrorText>
                            <Button title={t('Save password')} onPress={savePassword} loading={pwSaving} />
                        </View>
                    ) : null}
                </Card>

                <Card style={{ gap: 12 }}>
                    <Text style={{ color: c.muted, fontSize: 12 }}>{t('Language')}</Text>
                    <View style={{ flexDirection: 'row', gap: 10 }}>
                        {[['bg', 'Български'], ['en', 'English']].map(([code, label]) => (
                            <Button key={code} title={label} variant={lang === code ? 'primary' : 'secondary'} onPress={() => setLang(code)} style={{ flex: 1 }} />
                        ))}
                    </View>
                    <Text style={{ color: c.muted, fontSize: 12 }}>{t('Server')}: {auth.baseUrl}</Text>
                    <Pressable onPress={() => Linking.openURL(`${auth.baseUrl}/settings`)}>
                        <Text style={{ color: c.brand }}>{t('Security settings (2FA) in the web app')} ↗</Text>
                    </Pressable>
                </Card>

                <Button title={t('Sign out')} variant="danger" onPress={confirmSignOut} />
            </ScrollView>
        </KeyboardAvoidingView>
    );
}
