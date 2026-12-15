import { Image, Pressable, Text, View } from 'react-native';
import { useI18n } from '../lib/i18n';
import { useColors } from '../lib/theme';

function formatDate(iso, lang) {
    try {
        return new Date(iso).toLocaleDateString(lang === 'bg' ? 'bg-BG' : 'en-US', { day: 'numeric', month: 'short', year: 'numeric' });
    } catch (e) {
        return '';
    }
}

export default function NoteCard({ note, onPress }) {
    const { t, lang } = useI18n();
    const { c } = useColors();

    return (
        <Pressable
            onPress={onPress}
            style={({ pressed }) => ({
                backgroundColor: c.card,
                borderColor: c.border,
                borderWidth: 1,
                borderRadius: 16,
                overflow: 'hidden',
                marginBottom: 12,
                opacity: pressed ? 0.9 : 1,
            })}
        >
            {note.cover ? <Image source={{ uri: note.cover }} style={{ width: '100%', height: 140, backgroundColor: c.border }} /> : null}
            <View style={{ padding: 14, gap: 8 }}>
                <Text numberOfLines={2} style={{ color: c.text, fontSize: 16, fontWeight: '600' }}>{note.title}</Text>
                {note.excerpt ? <Text numberOfLines={3} style={{ color: c.muted, fontSize: 14, lineHeight: 20 }}>{note.excerpt}</Text> : null}
                {note.code ? (
                    <View style={{ backgroundColor: c.code, borderRadius: 8, padding: 10 }}>
                        <Text numberOfLines={5} style={{ color: '#e2e8f0', fontFamily: 'monospace', fontSize: 11 }}>{note.code}</Text>
                    </View>
                ) : null}
                {note.tags.length > 0 ? (
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                        {note.tags.map((tag) => (
                            <Text key={tag} style={{ backgroundColor: c.brandSoft, color: c.brand, fontSize: 12, borderRadius: 999, paddingHorizontal: 9, paddingVertical: 2, overflow: 'hidden' }}>
                                #{tag}
                            </Text>
                        ))}
                    </View>
                ) : null}
                <Text style={{ color: c.muted, fontSize: 12 }}>
                    {formatDate(note.updated_at, lang)} · {note.reading_time} {t('min')}
                </Text>
            </View>
        </Pressable>
    );
}
