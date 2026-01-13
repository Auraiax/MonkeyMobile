import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    Modal as RNModal,
    TouchableOpacity,
    TouchableWithoutFeedback,
} from 'react-native';
import { AlertTriangle, Trash2, Info } from 'lucide-react-native';
import { useTheme } from '../../theme/ThemeContext';

interface ConfirmModalProps {
    visible: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    variant?: 'danger' | 'warning' | 'info';
    loading?: boolean;
}

export function ConfirmModal({
    visible,
    onClose,
    onConfirm,
    title,
    message,
    confirmText = 'Confirmar',
    cancelText = 'Cancelar',
    variant = 'danger',
    loading = false,
}: ConfirmModalProps) {
    const { colors } = useTheme();

    const getVariantColor = () => {
        switch (variant) {
            case 'danger':
                return colors.destructive;
            case 'warning':
                return colors.warning;
            case 'info':
                return colors.primary;
            default:
                return colors.destructive;
        }
    };

    const getIcon = () => {
        const color = getVariantColor();
        const size = 32;
        switch (variant) {
            case 'danger':
                return <Trash2 size={size} color={color} />;
            case 'warning':
                return <AlertTriangle size={size} color={color} />;
            case 'info':
                return <Info size={size} color={color} />;
            default:
                return <AlertTriangle size={size} color={color} />;
        }
    };

    const variantColor = getVariantColor();

    return (
        <RNModal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onClose}
        >
            <TouchableWithoutFeedback onPress={onClose}>
                <View style={styles.overlay}>
                    <TouchableWithoutFeedback>
                        <View style={[styles.container, { backgroundColor: colors.card }]}>
                            {/* Icon */}
                            <View style={[styles.iconContainer, { backgroundColor: variantColor + '15' }]}>
                                {getIcon()}
                            </View>

                            {/* Title */}
                            <Text style={[styles.title, { color: colors.foreground }]}>
                                {title}
                            </Text>

                            {/* Message */}
                            <Text style={[styles.message, { color: colors.mutedForeground }]}>
                                {message}
                            </Text>

                            {/* Buttons */}
                            <View style={styles.buttonRow}>
                                <TouchableOpacity
                                    style={[
                                        styles.button,
                                        styles.cancelButton,
                                        { backgroundColor: colors.muted },
                                    ]}
                                    onPress={onClose}
                                    disabled={loading}
                                >
                                    <Text style={[styles.buttonText, { color: colors.foreground }]}>
                                        {cancelText}
                                    </Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={[
                                        styles.button,
                                        styles.confirmButton,
                                        { backgroundColor: variantColor },
                                    ]}
                                    onPress={onConfirm}
                                    disabled={loading}
                                >
                                    <Text style={[styles.buttonText, { color: '#fff' }]}>
                                        {loading ? 'Aguarde...' : confirmText}
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </TouchableWithoutFeedback>
                </View>
            </TouchableWithoutFeedback>
        </RNModal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    container: {
        width: '100%',
        maxWidth: 340,
        borderRadius: 20,
        padding: 24,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.25,
        shadowRadius: 20,
        elevation: 10,
    },
    iconContainer: {
        width: 64,
        height: 64,
        borderRadius: 32,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
    },
    title: {
        fontSize: 20,
        fontWeight: '700',
        marginBottom: 8,
        textAlign: 'center',
    },
    message: {
        fontSize: 14,
        lineHeight: 20,
        textAlign: 'center',
        marginBottom: 24,
    },
    buttonRow: {
        flexDirection: 'row',
        width: '100%',
        gap: 12,
    },
    button: {
        flex: 1,
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: 'center',
    },
    cancelButton: {},
    confirmButton: {},
    buttonText: {
        fontSize: 16,
        fontWeight: '600',
    },
});
