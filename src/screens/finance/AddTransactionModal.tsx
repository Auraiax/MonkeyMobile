import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { format } from 'date-fns';
import { useTheme } from '../../theme/ThemeContext';
import { useApp } from '../../context/AppContext';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { CurrencyInput } from '../../components/ui/CurrencyInput';

interface AddTransactionModalProps {
    visible: boolean;
    onClose: () => void;
}

const CATEGORIES = [
    { value: 'Food', label: 'Alimentação', emoji: '🍔' },
    { value: 'Transport', label: 'Transporte', emoji: '🚗' },
    { value: 'Health', label: 'Saúde', emoji: '💊' },
    { value: 'Shopping', label: 'Compras', emoji: '🛍️' },
    { value: 'Entertainment', label: 'Lazer', emoji: '🎬' },
    { value: 'Bills', label: 'Contas', emoji: '📄' },
    { value: 'Salary', label: 'Salário', emoji: '💰' },
    { value: 'Other', label: 'Outros', emoji: '📦' },
];

export function AddTransactionModal({ visible, onClose }: AddTransactionModalProps) {
    const { colors } = useTheme();
    const { addTransaction, accounts, creditCards } = useApp();

    const [type, setType] = useState<'income' | 'expense'>('expense');
    const [description, setDescription] = useState('');
    const [amount, setAmount] = useState(0);
    const [category, setCategory] = useState('Other');
    const [paymentMethod, setPaymentMethod] = useState<'account' | 'card'>('account');
    const [selectedAccountId, setSelectedAccountId] = useState<string | null>(
        accounts[0]?.id || null
    );
    const [selectedCardId, setSelectedCardId] = useState<string | null>(
        creditCards[0]?.id || null
    );
    const [installments, setInstallments] = useState('1');
    const [loading, setLoading] = useState(false);

    const handleSave = async () => {
        if (!description.trim() || amount <= 0) return;

        setLoading(true);
        try {
            const parsedInstallments = parseInt(installments) || 1;

            await addTransaction({
                tribe_id: '',
                description: description.trim(),
                amount: amount,
                date: new Date().toISOString().split('T')[0],
                type,
                category,
                account_id: paymentMethod === 'account' ? selectedAccountId || undefined : undefined,
                card_id: paymentMethod === 'card' ? selectedCardId || undefined : undefined,
                installments_total: paymentMethod === 'card' && parsedInstallments > 1 ? parsedInstallments : undefined,
            });

            // Reset form
            setDescription('');
            setAmount(0);
            setCategory('Other');
            setInstallments('1');
            onClose();
        } catch (error) {
            console.error('Error adding transaction:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal visible={visible} onClose={onClose} title="Nova Transação">
            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Type Toggle */}
                <View style={styles.typeRow}>
                    <TouchableOpacity
                        style={[
                            styles.typeButton,
                            {
                                backgroundColor: type === 'income'
                                    ? colors.success
                                    : colors.muted,
                            },
                        ]}
                        onPress={() => setType('income')}
                    >
                        <Text
                            style={[
                                styles.typeText,
                                { color: type === 'income' ? 'white' : colors.foreground },
                            ]}
                        >
                            Receita
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[
                            styles.typeButton,
                            {
                                backgroundColor: type === 'expense'
                                    ? colors.destructive
                                    : colors.muted,
                            },
                        ]}
                        onPress={() => setType('expense')}
                    >
                        <Text
                            style={[
                                styles.typeText,
                                { color: type === 'expense' ? 'white' : colors.foreground },
                            ]}
                        >
                            Despesa
                        </Text>
                    </TouchableOpacity>
                </View>

                <Input
                    label="Descrição"
                    placeholder="Ex: Almoço, Uber..."
                    value={description}
                    onChangeText={setDescription}
                />

                <CurrencyInput
                    label="Valor"
                    value={amount}
                    onChangeValue={setAmount}
                />

                {/* Category */}
                <Text style={[styles.label, { color: colors.foreground }]}>
                    Categoria
                </Text>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={styles.categoryScroll}
                >
                    {CATEGORIES.map(cat => (
                        <TouchableOpacity
                            key={cat.value}
                            style={[
                                styles.categoryChip,
                                {
                                    backgroundColor: category === cat.value
                                        ? colors.primary
                                        : colors.muted,
                                },
                            ]}
                            onPress={() => setCategory(cat.value)}
                        >
                            <Text style={styles.categoryEmoji}>{cat.emoji}</Text>
                            <Text
                                style={[
                                    styles.categoryText,
                                    {
                                        color: category === cat.value
                                            ? colors.primaryForeground
                                            : colors.foreground,
                                    },
                                ]}
                            >
                                {cat.label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>

                {/* Payment Method */}
                {type === 'expense' && (
                    <>
                        <Text style={[styles.label, { color: colors.foreground }]}>
                            Forma de Pagamento
                        </Text>
                        <View style={styles.typeRow}>
                            <TouchableOpacity
                                style={[
                                    styles.typeButton,
                                    {
                                        backgroundColor: paymentMethod === 'account'
                                            ? colors.primary
                                            : colors.muted,
                                    },
                                ]}
                                onPress={() => setPaymentMethod('account')}
                            >
                                <Text
                                    style={[
                                        styles.typeText,
                                        {
                                            color: paymentMethod === 'account'
                                                ? colors.primaryForeground
                                                : colors.foreground,
                                        },
                                    ]}
                                >
                                    Conta
                                </Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[
                                    styles.typeButton,
                                    {
                                        backgroundColor: paymentMethod === 'card'
                                            ? colors.primary
                                            : colors.muted,
                                    },
                                ]}
                                onPress={() => setPaymentMethod('card')}
                            >
                                <Text
                                    style={[
                                        styles.typeText,
                                        {
                                            color: paymentMethod === 'card'
                                                ? colors.primaryForeground
                                                : colors.foreground,
                                        },
                                    ]}
                                >
                                    Cartão
                                </Text>
                            </TouchableOpacity>
                        </View>

                        {/* Account/Card Selection */}
                        {paymentMethod === 'account' && accounts.length > 0 && (
                            <View style={styles.selectionContainer}>
                                {accounts.map(acc => (
                                    <TouchableOpacity
                                        key={acc.id}
                                        style={[
                                            styles.selectionItem,
                                            {
                                                backgroundColor: selectedAccountId === acc.id
                                                    ? colors.primary + '20'
                                                    : colors.muted,
                                                borderColor: selectedAccountId === acc.id
                                                    ? colors.primary
                                                    : 'transparent',
                                            },
                                        ]}
                                        onPress={() => setSelectedAccountId(acc.id)}
                                    >
                                        <Text style={[styles.selectionText, { color: colors.foreground }]}>
                                            {acc.name}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        )}

                        {paymentMethod === 'card' && creditCards.length > 0 && (
                            <>
                                <View style={styles.selectionContainer}>
                                    {creditCards.map(card => (
                                        <TouchableOpacity
                                            key={card.id}
                                            style={[
                                                styles.selectionItem,
                                                {
                                                    backgroundColor: selectedCardId === card.id
                                                        ? colors.primary + '20'
                                                        : colors.muted,
                                                    borderColor: selectedCardId === card.id
                                                        ? colors.primary
                                                        : 'transparent',
                                                },
                                            ]}
                                            onPress={() => setSelectedCardId(card.id)}
                                        >
                                            <Text style={[styles.selectionText, { color: colors.foreground }]}>
                                                {card.name}
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>

                                <Input
                                    label="Parcelas"
                                    placeholder="1"
                                    value={installments}
                                    onChangeText={setInstallments}
                                    keyboardType="number-pad"
                                />
                            </>
                        )}
                    </>
                )}

                {/* Account selection for income */}
                {type === 'income' && accounts.length > 0 && (
                    <View style={styles.selectionContainer}>
                        <Text style={[styles.label, { color: colors.foreground }]}>
                            Conta de Destino
                        </Text>
                        {accounts.map(acc => (
                            <TouchableOpacity
                                key={acc.id}
                                style={[
                                    styles.selectionItem,
                                    {
                                        backgroundColor: selectedAccountId === acc.id
                                            ? colors.primary + '20'
                                            : colors.muted,
                                        borderColor: selectedAccountId === acc.id
                                            ? colors.primary
                                            : 'transparent',
                                    },
                                ]}
                                onPress={() => setSelectedAccountId(acc.id)}
                            >
                                <Text style={[styles.selectionText, { color: colors.foreground }]}>
                                    {acc.name}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                )}

                <Button
                    title="Salvar Transação"
                    onPress={handleSave}
                    loading={loading}
                    style={styles.saveButton}
                />
            </ScrollView>
        </Modal>
    );
}

const styles = StyleSheet.create({
    typeRow: {
        flexDirection: 'row',
        gap: 8,
        marginBottom: 16,
    },
    typeButton: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 12,
        alignItems: 'center',
    },
    typeText: {
        fontSize: 14,
        fontWeight: '600',
    },
    label: {
        fontSize: 14,
        fontWeight: '500',
        marginBottom: 8,
    },
    categoryScroll: {
        marginBottom: 16,
    },
    categoryChip: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
        marginRight: 8,
    },
    categoryEmoji: {
        fontSize: 14,
        marginRight: 4,
    },
    categoryText: {
        fontSize: 14,
        fontWeight: '500',
    },
    selectionContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 16,
    },
    selectionItem: {
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 12,
        borderWidth: 2,
    },
    selectionText: {
        fontSize: 14,
        fontWeight: '500',
    },
    saveButton: {
        marginTop: 8,
        marginBottom: 24,
    },
});
