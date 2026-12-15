import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useColors } from '../lib/theme';

export function Button({ title, onPress, variant = 'primary', loading = false, disabled = false, style }) {
    const { c } = useColors();
    const primary = variant === 'primary';
    const danger = variant === 'danger';

    return (
        <Pressable
            accessibilityRole="button"
            onPress={onPress}
            disabled={disabled || loading}
            style={({ pressed }) => [
                styles.button,
                {
                    backgroundColor: primary ? c.brand : danger ? c.danger : c.card,
                    borderColor: primary || danger ? 'transparent' : c.border,
                    opacity: disabled || loading ? 0.6 : pressed ? 0.85 : 1,
                },
                style,
            ]}
        >
            {loading && <ActivityIndicator color={primary || danger ? c.onBrand : c.text} style={{ marginRight: 8 }} />}
            <Text style={{ color: primary || danger ? c.onBrand : c.text, fontWeight: '600', fontSize: 15 }}>{title}</Text>
        </Pressable>
    );
}

export function Input({ label, error, style, multiline, ...props }) {
    const { c } = useColors();

    return (
        <View style={{ marginBottom: 14 }}>
            {label ? <Text style={[styles.label, { color: c.muted }]}>{label}</Text> : null}
            <TextInput
                placeholderTextColor={c.muted}
                multiline={multiline}
                {...props}
                style={[
                    styles.input,
                    { backgroundColor: c.card, borderColor: error ? c.danger : c.border, color: c.text },
                    multiline && { minHeight: 90, textAlignVertical: 'top' },
                    style,
                ]}
            />
            {error ? <Text style={[styles.error, { color: c.danger }]}>{error}</Text> : null}
        </View>
    );
}

export function Chip({ label, active, onPress, onLongPress, color }) {
    const { c } = useColors();

    return (
        <Pressable
            onPress={onPress}
            onLongPress={onLongPress}
            style={[
                styles.chip,
                { backgroundColor: active ? c.brand : c.card, borderColor: active ? c.brand : c.border },
            ]}
        >
            {color ? <View style={[styles.dot, { backgroundColor: color }]} /> : null}
            <Text style={{ color: active ? c.onBrand : c.text, fontSize: 13, fontWeight: '500' }}>{label}</Text>
        </Pressable>
    );
}

export function Card({ children, style }) {
    const { c } = useColors();

    return <View style={[styles.card, { backgroundColor: c.card, borderColor: c.border }, style]}>{children}</View>;
}

export function ErrorText({ children }) {
    const { c } = useColors();

    return children ? <Text style={{ color: c.danger, marginBottom: 12, fontSize: 13 }}>{children}</Text> : null;
}

export function Centered({ children }) {
    return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>{children}</View>;
}

const styles = StyleSheet.create({
    button: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderRadius: 12, borderWidth: 1, paddingVertical: 13, paddingHorizontal: 16 },
    label: { fontSize: 13, fontWeight: '500', marginBottom: 6 },
    input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 11, fontSize: 15 },
    error: { fontSize: 12, marginTop: 4 },
    chip: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 999, paddingHorizontal: 13, paddingVertical: 7, marginRight: 8 },
    dot: { width: 8, height: 8, borderRadius: 4, marginRight: 6 },
    card: { borderWidth: 1, borderRadius: 16, padding: 16 },
});
