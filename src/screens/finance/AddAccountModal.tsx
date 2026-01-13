import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { useApp } from '../../context/AppContext';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { CurrencyInput } from '../../components/ui/CurrencyInput';

interface AddAccountModalProps {
    visible: boolean;
    onClose: () => void;
}

const ACCOUNT_TYPES = [
    { value: 'checking', label: 'Conta Corrente', emoji: '🏦' },
    { value: 'savings', label: 'Poupança', emoji: '🐷' },
    { value: 'investment', label: 'Investimento', emoji: '📈' },
    { value: 'cash', label: 'Dinheiro', emoji: '💵' },
];

export function AddAccountModal({ visible, onClose }: AddAccountModalProps) {
    const { colors } = useTheme();
    const { addAccount } = useApp();

    const [name, setName] = useState('');
    const [balance, setBalance] = useState(0);
    const [type, setType] = useState<'checking' | 'savings' | 'investment' | 'cash'>('checking');
    const [loading, setLoading] = useState(false);

    const handleSave = async () => {
        if (!name.trim()) return;

        setLoading(true);
        try {
            await addAccount({
                tribe_id: '',
                name: name.trim(),
                type,
                balance: balance,
            });
            setName('');
            setBalance(0);
            setType('checking');
            onClose();
        } catch (error) {
            console.error('Error adding account:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal visible={visible} onClose={onClose} title="Nova Conta">
            <Input
                label="Nome da Conta"
                placeholder="Ex: Nubank, Itaú..."
                value={name}
                onChangeText={setName}
            />

            <CurrencyInput
                label="Saldo Inicial"
                value={balance}
                onChangeValue={setBalance}
            />

            <Text style={[styles.label, { color: colors.foreground }]}>
                Tipo de Conta
            </Text>
            <View style={styles.typeGrid}>
                {ACCOUNT_TYPES.map(t => (
                    <TouchableOpacity
                        key={t.value}
                        style={[
                            styles.typeOption,
                            {
                                backgroundColor: type === t.value
                                    ? colors.primary
                                    : colors.muted,
                            },
                        ]}
                        onPress={() => setType(t.value as any)}
                    >
                        <Text style={styles.typeEmoji}>{t.emoji}</Text>
                        <Text
                            style={[
                                styles.typeLabel,
                                {
                                    color: type === t.value
                                        ? colors.primaryForeground
                                        : colors.foreground,
                                },
                            ]}
                        >
                            {t.label}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            <Button
                title="Criar Conta"
                onPress={handleSave}
                loading={loading}
                style={styles.saveButton}
            />
        </Modal>
    );
}

const styles = StyleSheet.create({
    label: {
        fontSize: 14,
        fontWeight: '500',
        marginBottom: 8,
    },
    typeGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 24,
    },
    typeOption: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderRadius: 12,
    },
    typeEmoji: {
        fontSize: 18,
        marginRight: 6,
    },
    typeLabel: {
        fontSize: 14,
        fontWeight: '500',
    },
    saveButton: {
        marginBottom: 24,
    },
});
