import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, FlatList, Pressable, RefreshControl, ScrollView, Text, TextInput, View } from 'react-native';
import ActionSheet from '../../../src/components/ActionSheet';
import NoteCard from '../../../src/components/NoteCard';
import PromptModal from '../../../src/components/PromptModal';
import { Chip, Centered } from '../../../src/components/ui';
import { api, errorMessage } from '../../../src/lib/api';
import { useI18n } from '../../../src/lib/i18n';
import { useColors } from '../../../src/lib/theme';

const NONE = '__none__';

export default function NotesList() {
    const { t } = useI18n();
    const { c } = useColors();
    const router = useRouter();

    const [q, setQ] = useState('');
    const [debouncedQ, setDebouncedQ] = useState('');
    const [type, setType] = useState('all');
    const [folder, setFolder] = useState('');
    const [notes, setNotes] = useState([]);
    const [page, setPage] = useState({ hasMore: false, next: null });
    const [folders, setFolders] = useState([]);
    const [totals, setTotals] = useState({ all: 0, none: 0 });
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState('');

    const [folderDialog, setFolderDialog] = useState(null); // { mode: 'new' | 'rename', folder? }
    const [folderMenu, setFolderMenu] = useState(null);
    const [dialogError, setDialogError] = useState('');
    const requestId = useRef(0);

    useEffect(() => {
        const timer = setTimeout(() => setDebouncedQ(q.trim()), 300);

        return () => clearTimeout(timer);
    }, [q]);

    const loadFolders = useCallback(async () => {
        try {
            const data = await api.get('/folders');
            setFolders(data.folders);
            setTotals(data.totals);
        } catch (e) {
            /* списъкът с бележки показва грешката */
        }
    }, []);

    const load = useCallback(
        async (nextPage = 1) => {
            const id = ++requestId.current;

            try {
                const data = await api.get('/notes', { query: { q: debouncedQ, type, folder, page: nextPage } });

                if (id !== requestId.current) return; // изпреварена заявка

                setNotes((current) => (nextPage === 1 ? data.data : [...current, ...data.data]));
                setPage({ hasMore: data.has_more, next: data.next_page });
                setError('');
            } catch (e) {
                if (id === requestId.current) setError(e.status === 0 ? t('Cannot reach the server. Check the address and your connection.') : errorMessage(e, t('Error')));
            } finally {
                if (id === requestId.current) {
                    setLoading(false);
                    setRefreshing(false);
                }
            }
        },
        [debouncedQ, type, folder, t],
    );

    // При смяна на филтър и при връщане към екрана (след редакция/изтриване) презареждаме от началото.
    useFocusEffect(
        useCallback(() => {
            load(1);
            loadFolders();
        }, [load, loadFolders]),
    );

    const refresh = () => {
        setRefreshing(true);
        load(1);
        loadFolders();
    };

    const saveFolder = async (name) => {
        setDialogError('');

        try {
            if (folderDialog.mode === 'new') await api.post('/folders', { name });
            else await api.put(`/folders/${folderDialog.folder.id}`, { name });

            setFolderDialog(null);
            loadFolders();
        } catch (e) {
            setDialogError(errorMessage(e, t('Error')));
        }
    };

    const deleteFolder = (target) =>
        Alert.alert(t('Delete folder'), t('Delete ":name"? The notes will stay, but without a folder.', { name: target.name }), [
            { text: t('Cancel'), style: 'cancel' },
            {
                text: t('Delete'),
                style: 'destructive',
                onPress: async () => {
                    try {
                        await api.del(`/folders/${target.id}`);
                        if (folder === String(target.id)) setFolder('');
                        loadFolders();
                        load(1);
                    } catch (e) {
                        Alert.alert(t('Error'), errorMessage(e, t('Error')));
                    }
                },
            },
        ]);

    const types = [['all', t('All')], ['code', t('With code')], ['image', t('With image')], ['link', t('With link')]];

    const header = (
        <View style={{ paddingBottom: 8 }}>
            <TextInput
                value={q}
                onChangeText={setQ}
                placeholder={t('Search...')}
                placeholderTextColor={c.muted}
                autoCapitalize="none"
                returnKeyType="search"
                clearButtonMode="while-editing"
                style={{ backgroundColor: c.card, borderColor: c.border, borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, color: c.text, marginBottom: 12 }}
            />

            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 10 }}>
                <Chip label={`${t('All notes')} (${totals.all})`} active={folder === ''} onPress={() => setFolder('')} />
                <Chip label={`${t('No folder')} (${totals.none})`} active={folder === NONE} onPress={() => setFolder(NONE)} />
                {folders.map((f) => (
                    <Chip
                        key={f.id}
                        label={`${f.name} (${f.notes_count})`}
                        color={f.color}
                        active={folder === String(f.id)}
                        onPress={() => setFolder(String(f.id))}
                        onLongPress={() => setFolderMenu(f)}
                    />
                ))}
                <Chip label="＋" onPress={() => { setDialogError(''); setFolderDialog({ mode: 'new' }); }} />
            </ScrollView>

            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {types.map(([key, label]) => (
                    <Chip key={key} label={label} active={type === key} onPress={() => setType(key)} />
                ))}
            </ScrollView>
        </View>
    );

    return (
        <View style={{ flex: 1 }}>
            <FlatList
                data={notes}
                keyExtractor={(note) => String(note.id)}
                contentContainerStyle={{ padding: 16, paddingBottom: 96 }}
                ListHeaderComponent={header}
                keyboardShouldPersistTaps="handled"
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={c.brand} />}
                onEndReachedThreshold={0.4}
                onEndReached={() => page.hasMore && !loading && load(page.next)}
                renderItem={({ item }) => <NoteCard note={item} onPress={() => router.push(`/note/${item.id}`)} />}
                ListEmptyComponent={
                    loading ? null : (
                        <Centered>
                            <Text style={{ color: error ? c.danger : c.muted, textAlign: 'center' }}>
                                {error || (totals.all > 0 ? t('No notes found') : t('Create your first note to get started.'))}
                            </Text>
                        </Centered>
                    )
                }
            />

            <Pressable
                accessibilityLabel={t('New note')}
                onPress={() => router.push({ pathname: '/note/edit', params: /^\d+$/.test(folder) ? { folder } : {} })}
                style={({ pressed }) => ({
                    position: 'absolute', right: 20, bottom: 24, width: 56, height: 56, borderRadius: 28,
                    backgroundColor: c.brand, alignItems: 'center', justifyContent: 'center', elevation: 5, opacity: pressed ? 0.85 : 1,
                })}
            >
                <Text style={{ color: c.onBrand, fontSize: 28, lineHeight: 30 }}>＋</Text>
            </Pressable>

            <PromptModal
                visible={!!folderDialog}
                title={folderDialog?.mode === 'rename' ? t('Rename folder') : t('New folder')}
                label={t('Folder name')}
                initialValue={folderDialog?.folder?.name ?? ''}
                confirmText={folderDialog?.mode === 'rename' ? t('Save') : t('Create')}
                error={dialogError}
                onSubmit={saveFolder}
                onClose={() => setFolderDialog(null)}
            />

            <ActionSheet
                visible={!!folderMenu}
                title={folderMenu?.name}
                onClose={() => setFolderMenu(null)}
                options={[
                    { label: t('Rename'), onPress: () => { setDialogError(''); setFolderDialog({ mode: 'rename', folder: folderMenu }); } },
                    { label: t('Delete'), danger: true, onPress: () => deleteFolder(folderMenu) },
                ]}
            />
        </View>
    );
}
