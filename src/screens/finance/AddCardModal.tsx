import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { useApp } from '../../context/AppContext';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { CurrencyInput } from '../../components/ui/CurrencyInput';

interface AddCardModalProps {
    visible: boolean;
    onClose: () => void;
}

export function AddCardModal({ visible, onClose }: AddCardModalProps) {
    const { colors } = useTheme();
    const { addCreditCard } = useApp();

    const [name, setName] = useState('');
    const [limit, setLimit] = useState(0);
    const [closingDay, setClosingDay] = useState('');
    const [dueDay, setDueDay] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSave = async () => {
        if (!name.trim() || limit <= 0) return;

        setLoading(true);
        try {
            await addCreditCard({
                tribe_id: '',
                name: name.trim(),
                limit_amount: limit,
                closing_day: parseInt(closingDay) || undefined,
                due_day: parseInt(dueDay) || undefined,
            });
            setName('');
            setLimit(0);
            setClosingDay('');
            setDueDay('');
            onClose();
        } catch (error) {
            console.error('Error adding card:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal visible={visible} onClose={onClose} title="Novo Cartão de Crédito">
            <Input
                label="Nome do Cartão"
                placeholder="Ex: Nubank, Inter..."
                value={name}
                onChangeText={setName}
            />

            <CurrencyInput
                label="Limite"
                value={limit}
                onChangeValue={setLimit}
            />

            <View style={styles.row}>
                <View style={styles.halfInput}>
                    <Input
                        label="Dia de Fechamento"
                        placeholder="15"
                        value={closingDay}
                        onChangeText={setClosingDay}
                        keyboardType="number-pad"
                    />
                </View>
                <View style={styles.halfInput}>
                    <Input
                        label="Dia de Vencimento"
                        placeholder="22"
                        value={dueDay}
                        onChangeText={setDueDay}
                        keyboardType="number-pad"
                    />
                </View>
            </View>

            <Button
                title="Criar Cartão"
                onPress={handleSave}
                loading={loading}
                style={styles.saveButton}
            />
        </Modal>
    );
}

const styles = StyleSheet.create({
    row: {
        flexDirection: 'row',
        gap: 12,
    },
    halfInput: {
        flex: 1,
    },
    saveButton: {
        marginBottom: 24,
    },
});
