import { Stack, useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, Linking, Pressable, Share, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';
import ActionSheet from '../../../src/components/ActionSheet';
import { Centered } from '../../../src/components/ui';
import { api, errorMessage, getBaseUrl } from '../../../src/lib/api';
import { useI18n } from '../../../src/lib/i18n';
import { useColors } from '../../../src/lib/theme';

export default function NoteView() {
    const { t, lang } = useI18n();
    const { c, isDark } = useColors();
    const router = useRouter();
    const { id } = useLocalSearchParams();

    const [note, setNote] = useState(null);
    const [folders, setFolders] = useState([]);
    const [error, setError] = useState('');
    const [menu, setMenu] = useState(null); // 'main' | 'folder'
    const [webLoading, setWebLoading] = useState(true);

    // Презареждаме при връщане (след редакция); view_url е временен адрес, затова го вземаме отново.
    useFocusEffect(
        useCallback(() => {
            (async () => {
                try {
                    const [n, f] = await Promise.all([api.get(`/notes/${id}`), api.get('/folders')]);
                    setNote(n.note);
                    setFolders(f.folders);
                    setError('');
                } catch (e) {
                    setError(errorMessage(e, t('Error')));
                }
            })();
        }, [id, t]),
    );

    const share = async () => {
        try {
            const url = note.share_url ?? (await api.post(`/notes/${note.id}/share`)).share_url;
            setNote((n) => ({ ...n, share_url: url }));
            await Share.share({ message: url });
        } catch (e) {
            Alert.alert(t('Error'), errorMessage(e, t('Error')));
        }
    };

    const stopSharing = async () => {
        try {
            await api.del(`/notes/${note.id}/share`);
            setNote((n) => ({ ...n, share_url: null }));
        } catch (e) {
            Alert.alert(t('Error'), errorMessage(e, t('Error')));
        }
    };

    const moveTo = async (folderId) => {
        try {
            const data = await api.patch(`/notes/${note.id}/folder`, { folder_id: folderId });
            setNote(data.note);
        } catch (e) {
            Alert.alert(t('Error'), errorMessage(e, t('Error')));
        }
    };

    const remove = () =>
        Alert.alert(t('Delete note'), t('Are you sure you want to delete ":name"?', { name: note.title }), [
            { text: t('Cancel'), style: 'cancel' },
            {
                text: t('Delete'),
                style: 'destructive',
                onPress: async () => {
                    try {
                        await api.del(`/notes/${note.id}`);
                        router.back();
                    } catch (e) {
                        Alert.alert(t('Error'), errorMessage(e, t('Error')));
                    }
                },
            },
        ]);

    const mainOptions = note
        ? [
              { label: t('Edit'), onPress: () => router.push({ pathname: '/note/edit', params: { id: note.id } }) },
              { label: note.share_url ? t('Share link') : t('Share'), onPress: share },
              ...(note.share_url ? [{ label: t('Stop sharing'), onPress: stopSharing }] : []),
              { label: t('Move to folder'), onPress: () => setTimeout(() => setMenu('folder'), 250) },
              { label: t('Delete'), danger: true, onPress: remove },
          ]
        : [];

    const folderOptions = [
        { label: t('— No folder —'), onPress: () => moveTo(null) },
        ...folders.map((f) => ({ label: f.name, onPress: () => moveTo(f.id) })),
    ];

    // Тема и език за страницата във WebView: четат се от localStorage / адреса преди зареждане.
    const injected = `try{localStorage.setItem('notehub.theme','${isDark ? 'dark' : 'light'}')}catch(e){};true;`;

    return (
        <View style={{ flex: 1 }}>
            <Stack.Screen
                options={{
                    title: note?.title ?? '',
                    headerRight: () =>
                        note ? (
                            <Pressable onPress={() => setMenu('main')} hitSlop={12} accessibilityLabel={t('Actions')}>
                                <Text style={{ color: c.text, fontSize: 24, paddingHorizontal: 6 }}>⋯</Text>
                            </Pressable>
                        ) : null,
                }}
            />

            {error ? (
                <Centered>
                    <Text style={{ color: c.danger, textAlign: 'center' }}>{error}</Text>
                </Centered>
            ) : !note ? (
                <Centered>
                    <ActivityIndicator color={c.brand} />
                </Centered>
            ) : (
                <>
                    <View style={{ paddingHorizontal: 16, paddingTop: 12 }}>
                        <Text style={{ color: c.text, fontSize: 24, fontWeight: '700' }}>{note.title}</Text>
                        <Text style={{ color: c.muted, fontSize: 12, marginTop: 4 }}>
                            {new Date(note.updated_at).toLocaleDateString(lang === 'bg' ? 'bg-BG' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric' })} ·{' '}
                            {t(':count min read', { count: note.reading_time })}
                            {note.share_url ? ` · ${t('Shared')}` : ''}
                        </Text>
                        {note.tags.length > 0 ? (
                            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                                {note.tags.map((tag) => (
                                    <Text key={tag} style={{ backgroundColor: c.brandSoft, color: c.brand, fontSize: 12, borderRadius: 999, paddingHorizontal: 9, paddingVertical: 2, overflow: 'hidden' }}>
                                        #{tag}
                                    </Text>
                                ))}
                            </View>
                        ) : null}
                    </View>

                    <WebView
                        key={note.view_url}
                        source={{ uri: note.view_url }}
                        style={{ flex: 1, backgroundColor: c.bg, marginTop: 8 }}
                        injectedJavaScriptBeforeContentLoaded={injected}
                        onLoadEnd={() => setWebLoading(false)}
                        onLoadStart={() => setWebLoading(true)}
                        // Връзките извън приложението се отварят в браузъра.
                        onShouldStartLoadWithRequest={(request) => {
                            if (request.url.startsWith(getBaseUrl()) || request.url === 'about:blank') return true;

                            Linking.openURL(request.url);

                            return false;
                        }}
                        setSupportMultipleWindows={false}
                    />
                    {webLoading ? (
                        <View pointerEvents="none" style={{ position: 'absolute', top: 120, left: 0, right: 0, alignItems: 'center' }}>
                            <ActivityIndicator color={c.brand} />
                        </View>
                    ) : null}
                </>
            )}

            <ActionSheet visible={menu === 'main'} options={mainOptions} onClose={() => setMenu(null)} />
            <ActionSheet visible={menu === 'folder'} title={t('Move to folder')} options={folderOptions} onClose={() => setMenu(null)} />
        </View>
    );
}
