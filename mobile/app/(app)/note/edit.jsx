import * as ImagePicker from 'expo-image-picker';
import { Stack, useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import ActionSheet from '../../../src/components/ActionSheet';
import { Chip, ErrorText, Input } from '../../../src/components/ui';
import { api, errorMessage, mediaUrl, uploadImage } from '../../../src/lib/api';
import { useI18n } from '../../../src/lib/i18n';
import { useColors } from '../../../src/lib/theme';

export default function NoteEdit() {
    const { t } = useI18n();
    const { c } = useColors();
    const router = useRouter();
    const navigation = useNavigation();
    const { id, folder: presetFolder } = useLocalSearchParams();

    const [loaded, setLoaded] = useState(!id);
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [cover, setCover] = useState('');
    const [tags, setTags] = useState([]);
    const [tagDraft, setTagDraft] = useState('');
    const [folderId, setFolderId] = useState(presetFolder ? Number(presetFolder) : null);
    const [folders, setFolders] = useState([]);
    const [sel, setSel] = useState({ start: 0, end: 0 });
    const [folderMenu, setFolderMenu] = useState(false);
    const [errors, setErrors] = useState({});
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);

    const initial = useRef('');
    const saved = useRef(false);

    const snapshot = (v) => JSON.stringify([v.title, v.content, v.cover, v.tags, v.folderId]);
    const dirty = loaded && snapshot({ title, content, cover, tags, folderId }) !== initial.current;

    useEffect(() => {
        (async () => {
            const requests = [api.get('/folders')];
            if (id) requests.push(api.get(`/notes/${id}`));

            try {
                const [f, n] = await Promise.all(requests);
                setFolders(f.folders);

                if (n) {
                    const note = n.note;
                    setTitle(note.title);
                    setContent(note.content);
                    setCover(note.cover ?? '');
                    setTags(note.tags);
                    setFolderId(note.folder_id);
                    initial.current = snapshot({ title: note.title, content: note.content, cover: note.cover ?? '', tags: note.tags, folderId: note.folder_id });
                } else {
                    initial.current = snapshot({ title: '', content: '', cover: '', tags: [], folderId: presetFolder ? Number(presetFolder) : null });
                }

                setLoaded(true);
            } catch (e) {
                Alert.alert(t('Error'), errorMessage(e, t('Error')), [{ text: 'OK', onPress: () => router.back() }]);
            }
        })();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    // Незапазени промени: потвърждение при излизане.
    useEffect(
        () =>
            navigation.addListener('beforeRemove', (event) => {
                if (!dirty || saved.current) return;

                event.preventDefault();
                Alert.alert(t('Discard changes?'), t('Unsaved changes will be lost. Leave this page?'), [
                    { text: t('Keep editing'), style: 'cancel' },
                    { text: t('Discard'), style: 'destructive', onPress: () => navigation.dispatch(event.data.action) },
                ]);
            }),
        [navigation, dirty, t],
    );

    const save = async () => {
        setErrors({});
        setSaving(true);

        const payload = { title, content, cover_image: cover || null, folder_id: folderId, tags };

        try {
            const data = id ? await api.put(`/notes/${id}`, payload) : await api.post('/notes', payload);

            saved.current = true;

            if (id) router.back();
            else router.replace(`/note/${data.note.id}`);
        } catch (e) {
            if (e.status === 422) setErrors(e.errors);
            else Alert.alert(t('Error'), errorMessage(e, t('Error')));
        } finally {
            setSaving(false);
        }
    };

    const addTag = (raw = tagDraft) => {
        const tag = String(raw).trim().replace(/^#+/, '').replace(/\s+/g, '-').slice(0, 50);

        setTagDraft('');

        if (tag && !tags.some((x) => x.toLowerCase() === tag.toLowerCase())) setTags([...tags, tag]);
    };

    // --- Markdown инструменти (работят върху избрания текст) ---
    const apply = (before, after, placeholder) => {
        const { start, end } = sel;
        const selected = content.slice(start, end);
        const inner = selected || placeholder;
        const text = before + inner + after;

        setContent(content.slice(0, start) + text + content.slice(end));

        const from = selected ? start + text.length : start + before.length;
        setSel({ start: from, end: selected ? from : from + inner.length });
    };

    const insert = (text) => apply(text, '', '');

    const pickImage = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8 });

        return result.canceled ? null : result.assets[0];
    };

    const upload = async (asset) => {
        setUploading(true);

        try {
            return { url: await uploadImage(asset), name: asset.fileName ?? 'image' };
        } catch (e) {
            Alert.alert(t('Error'), errorMessage(e, t('Error')));

            return null;
        } finally {
            setUploading(false);
        }
    };

    const chooseCover = async () => {
        const asset = await pickImage();
        const uploaded = asset && (await upload(asset));

        if (uploaded) setCover(uploaded.url);
    };

    const insertImage = async () => {
        const asset = await pickImage();
        const uploaded = asset && (await upload(asset));

        if (uploaded) insert(`\n![${uploaded.name}](${uploaded.url})\n`);
    };

    const tools = [
        ['B', () => apply('**', '**', t('bold'))],
        ['I', () => apply('*', '*', t('italic'))],
        ['H2', () => insert(`\n## ${t('Heading')}\n`)],
        ['•', () => insert(`\n- ${t('item')}\n- ${t('item')}\n`)],
        ['❝', () => insert(`\n> ${t('quote')}\n`)],
        ['`·`', () => apply('`', '`', t('code'))],
        ['{ }', () => insert('\n```js\n// code\n```\n')],
        ['🔗', () => apply('[', '](https://)', t('text'))],
        ['🖼', insertImage],
        ['◇', () => insert('\n```mermaid\ngraph TD;\n  A-->B;\n```\n')],
        ['Σ', () => apply('$', '$', 'E = mc^2')],
    ];

    if (!loaded) {
        return (
            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                <ActivityIndicator color={c.brand} />
            </View>
        );
    }

    const folderName = folders.find((f) => f.id === folderId)?.name ?? t('— No folder —');
    const tagError = errors.tags?.[0] ?? Object.entries(errors).find(([k]) => k.startsWith('tags.'))?.[1]?.[0];

    return (
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
            <Stack.Screen
                options={{
                    title: id ? t('Edit note') : t('New note'),
                    headerRight: () => (
                        <Pressable onPress={save} disabled={saving} hitSlop={10}>
                            {saving ? <ActivityIndicator color={c.brand} /> : <Text style={{ color: c.brand, fontWeight: '700', fontSize: 16 }}>{t('Save')}</Text>}
                        </Pressable>
                    ),
                }}
            />

            <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
                {/* Корица */}
                <Pressable onPress={chooseCover} style={{ marginBottom: 14 }}>
                    {cover ? (
                        <View>
                            <Image source={{ uri: mediaUrl(cover) }} style={{ width: '100%', height: 160, borderRadius: 14, backgroundColor: c.border }} />
                            <Pressable onPress={() => setCover('')} style={{ position: 'absolute', top: 8, right: 8, backgroundColor: '#000a', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 }}>
                                <Text style={{ color: '#fff', fontSize: 12 }}>{t('Remove')}</Text>
                            </Pressable>
                        </View>
                    ) : (
                        <View style={{ borderWidth: 1, borderStyle: 'dashed', borderColor: c.border, borderRadius: 14, paddingVertical: 22, alignItems: 'center' }}>
                            {uploading ? <ActivityIndicator color={c.brand} /> : <Text style={{ color: c.muted }}>{t('Add a cover image')}</Text>}
                        </View>
                    )}
                    {errors.cover_image ? <ErrorText>{errors.cover_image[0]}</ErrorText> : null}
                </Pressable>

                <Input value={title} onChangeText={setTitle} placeholder={t('Note title...')} maxLength={255} error={errors.title?.[0]} style={{ fontSize: 20, fontWeight: '700' }} />

                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 14 }}>
                    <Text style={{ color: c.muted, marginRight: 8 }}>{t('Folder')}:</Text>
                    <Chip label={folderName} onPress={() => setFolderMenu(true)} />
                </View>

                {/* Тагове */}
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                    {tags.map((tag) => (
                        <Pressable key={tag} onPress={() => setTags(tags.filter((x) => x !== tag))} accessibilityLabel={t('Remove tag :tag', { tag })}>
                            <Text style={{ backgroundColor: c.brandSoft, color: c.brand, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4, overflow: 'hidden' }}>#{tag} ✕</Text>
                        </Pressable>
                    ))}
                    <TextInput
                        value={tagDraft}
                        onChangeText={(v) => (v.endsWith(',') ? addTag(v.slice(0, -1)) : setTagDraft(v))}
                        onSubmitEditing={() => addTag()}
                        onBlur={() => addTag()}
                        placeholder={t('add a tag + Enter')}
                        placeholderTextColor={c.muted}
                        autoCapitalize="none"
                        style={{ color: c.text, minWidth: 140, paddingVertical: 4 }}
                    />
                </View>
                <ErrorText>{tagError}</ErrorText>

                {/* Инструменти */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 8 }}>
                    {tools.map(([label, run]) => (
                        <Pressable
                            key={label}
                            onPress={run}
                            style={({ pressed }) => ({ backgroundColor: pressed ? c.brandSoft : c.card, borderColor: c.border, borderWidth: 1, borderRadius: 10, minWidth: 40, paddingVertical: 8, paddingHorizontal: 10, marginRight: 6, alignItems: 'center' })}
                        >
                            <Text style={{ color: c.text, fontWeight: '600' }}>{label}</Text>
                        </Pressable>
                    ))}
                </ScrollView>

                <TextInput
                    value={content}
                    onChangeText={setContent}
                    selection={sel}
                    onSelectionChange={(e) => setSel(e.nativeEvent.selection)}
                    multiline
                    scrollEnabled={false}
                    placeholder={t('Write in Markdown...')}
                    placeholderTextColor={c.muted}
                    autoCapitalize="sentences"
                    style={{
                        marginTop: 10, minHeight: 300, textAlignVertical: 'top', padding: 14, borderRadius: 14, borderWidth: 1,
                        borderColor: errors.content ? c.danger : c.border, backgroundColor: c.card, color: c.text,
                        fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace', fontSize: 14, lineHeight: 21,
                    }}
                />
                <ErrorText>{errors.content?.[0]}</ErrorText>
            </ScrollView>

            <ActionSheet
                visible={folderMenu}
                title={t('Folder')}
                onClose={() => setFolderMenu(false)}
                options={[{ label: t('— No folder —'), onPress: () => setFolderId(null) }, ...folders.map((f) => ({ label: f.name, onPress: () => setFolderId(f.id) }))]}
            />
        </KeyboardAvoidingView>
    );
}
