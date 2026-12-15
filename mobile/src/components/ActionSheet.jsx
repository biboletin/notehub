import { Modal, Pressable, Text, View } from 'react-native';
import { useI18n } from '../lib/i18n';
import { useColors } from '../lib/theme';

/** Меню от действия (Alert на Android е ограничен до 3 бутона). options: [{ label, onPress, danger? }] */
export default function ActionSheet({ visible, title, options, onClose }) {
    const { t } = useI18n();
    const { c } = useColors();

    return (
        <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
            <Pressable style={{ flex: 1, backgroundColor: '#0008', justifyContent: 'flex-end' }} onPress={onClose}>
                <Pressable style={{ backgroundColor: c.card, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 12, paddingBottom: 28 }}>
                    {title ? <Text style={{ color: c.muted, textAlign: 'center', paddingVertical: 8, fontSize: 13 }}>{title}</Text> : null}
                    {options.map((option) => (
                        <Pressable
                            key={option.label}
                            onPress={() => {
                                onClose();
                                option.onPress();
                            }}
                            style={({ pressed }) => ({ paddingVertical: 14, paddingHorizontal: 12, borderRadius: 12, backgroundColor: pressed ? c.bg : 'transparent' })}
                        >
                            <Text style={{ color: option.danger ? c.danger : c.text, fontSize: 16 }}>{option.label}</Text>
                        </Pressable>
                    ))}
                    <View style={{ height: 1, backgroundColor: c.border, marginVertical: 6 }} />
                    <Pressable onPress={onClose} style={{ paddingVertical: 14, paddingHorizontal: 12 }}>
                        <Text style={{ color: c.muted, fontSize: 16, textAlign: 'center' }}>{t('Cancel')}</Text>
                    </Pressable>
                </Pressable>
            </Pressable>
        </Modal>
    );
}
