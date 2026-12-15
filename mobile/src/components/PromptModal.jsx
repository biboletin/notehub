import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, Text, View } from 'react-native';
import { useI18n } from '../lib/i18n';
import { useColors } from '../lib/theme';
import { Button, Input } from './ui';

/** Диалог с едно текстово поле (име на папка). */
export default function PromptModal({ visible, title, label, initialValue = '', confirmText, error, loading, onSubmit, onClose }) {
    const { t } = useI18n();
    const { c } = useColors();
    const [value, setValue] = useState(initialValue);

    useEffect(() => {
        if (visible) setValue(initialValue);
    }, [visible, initialValue]);

    return (
        <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
                <Pressable style={{ flex: 1, backgroundColor: '#0008', justifyContent: 'center', padding: 24 }} onPress={onClose}>
                    <Pressable style={{ backgroundColor: c.card, borderRadius: 20, padding: 20 }}>
                        <Text style={{ color: c.text, fontSize: 18, fontWeight: '600', marginBottom: 14 }}>{title}</Text>
                        <Input label={label} value={value} onChangeText={setValue} maxLength={100} error={error} autoFocus />
                        <View style={{ flexDirection: 'row', gap: 10 }}>
                            <Button title={t('Cancel')} variant="secondary" onPress={onClose} style={{ flex: 1 }} />
                            <Button
                                title={confirmText ?? t('Save')}
                                onPress={() => value.trim() && onSubmit(value.trim())}
                                loading={loading}
                                disabled={!value.trim()}
                                style={{ flex: 1 }}
                            />
                        </View>
                    </Pressable>
                </Pressable>
            </KeyboardAvoidingView>
        </Modal>
    );
}
