import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList } from 'react-native';
import { Plus, Trash2, TrendingUp, TrendingDown } from 'lucide-react-native';
import { useTheme } from '../../theme/ThemeContext';
import { useApp } from '../../context/AppContext';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { formatCurrency } from '../../utils/format';

interface FixedCostsModalProps {
    visible: boolean;
    onClose: () => void;
}

export function FixedCostsModal({ visible, onClose }: FixedCostsModalProps) {
    const { colors } = useTheme();
    const { recurringItems, addRecurringItem, deleteRecurringItem, accounts, creditCards } = useApp();

    const [showAddForm, setShowAddForm] = useState(false);
    const [title, setTitle] = useState('');
    const [amount, setAmount] = useState('');
    const [type, setType] = useState<'income' | 'expense'>('expense');
    const [dayOfMonth, setDayOfMonth] = useState('');
    const [loading, setLoading] = useState(false);

    const handleAdd = async () => {
        if (!title.trim() || !amount || !dayOfMonth) return;

        setLoading(true);
        try {
            await addRecurringItem({
                tribe_id: '',
                title: title.trim(),
                amount: parseFloat(amount.replace(',', '.')) || 0,
                type,
                day_of_month: parseInt(dayOfMonth) || 1,
                category: type === 'income' ? 'Salary' : 'Bills',
            });
            setTitle('');
            setAmount('');
            setDayOfMonth('');
            setShowAddForm(false);
        } catch (error) {
            console.error('Error adding recurring item:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        await deleteRecurringItem(id);
    };

    const totalIncome = recurringItems
        .filter(i => i.type === 'income')
        .reduce((sum, i) => sum + i.amount, 0);

    const totalExpense = recurringItems
        .filter(i => i.type === 'expense')
        .reduce((sum, i) => sum + i.amount, 0);

    return (
        <Modal visible={visible} onClose={onClose} title="Custos Fixos">
            {/* Summary */}
            <View style={styles.summaryRow}>
                <View style={[styles.summaryCard, { backgroundColor: colors.success + '20' }]}>
                    <TrendingUp size={16} color={colors.success} />
                    <Text style={[styles.summaryValue, { color: colors.success }]}>
                        {formatCurrency(totalIncome)}
                    </Text>
                    <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>
                        Receitas
                    </Text>
                </View>
                <View style={[styles.summaryCard, { backgroundColor: colors.destructive + '20' }]}>
                    <TrendingDown size={16} color={colors.destructive} />
                    <Text style={[styles.summaryValue, { color: colors.destructive }]}>
                        {formatCurrency(totalExpense)}
                    </Text>
                    <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>
                        Despesas
                    </Text>
                </View>
            </View>

            {/* Add Form Toggle */}
            {!showAddForm ? (
                <TouchableOpacity
                    style={[styles.addButton, { borderColor: colors.border }]}
                    onPress={() => setShowAddForm(true)}
                >
                    <Plus size={20} color={colors.primary} />
                    <Text style={[styles.addButtonText, { color: colors.primary }]}>
                        Adicionar Item Recorrente
                    </Text>
                </TouchableOpacity>
            ) : (
                <View style={[styles.addForm, { backgroundColor: colors.muted }]}>
                    <View style={styles.typeRow}>
                        <TouchableOpacity
                            style={[
                                styles.typeButton,
                                {
                                    backgroundColor: type === 'income'
                                        ? colors.success
                                        : 'transparent',
                                },
                            ]}
                            onPress={() => setType('income')}
                        >
                            <Text
                                style={{
                                    color: type === 'income' ? 'white' : colors.foreground,
                                    fontWeight: '500',
                                }}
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
                                        : 'transparent',
                                },
                            ]}
                            onPress={() => setType('expense')}
                        >
                            <Text
                                style={{
                                    color: type === 'expense' ? 'white' : colors.foreground,
                                    fontWeight: '500',
                                }}
                            >
                                Despesa
                            </Text>
                        </TouchableOpacity>
                    </View>

                    <Input
                        label="Título"
                        placeholder="Ex: Aluguel, Salário..."
                        value={title}
                        onChangeText={setTitle}
                    />

                    <View style={styles.row}>
                        <View style={styles.flex1}>
                            <Input
                                label="Valor"
                                placeholder="0,00"
                                value={amount}
                                onChangeText={setAmount}
                                keyboardType="decimal-pad"
                            />
                        </View>
                        <View style={styles.flex1}>
                            <Input
                                label="Dia do mês"
                                placeholder="5"
                                value={dayOfMonth}
                                onChangeText={setDayOfMonth}
                                keyboardType="number-pad"
                            />
                        </View>
                    </View>

                    <View style={styles.formButtons}>
                        <Button
                            title="Cancelar"
                            variant="outline"
                            onPress={() => setShowAddForm(false)}
                            style={styles.flex1}
                        />
                        <Button
                            title="Salvar"
                            onPress={handleAdd}
                            loading={loading}
                            style={styles.flex1}
                        />
                    </View>
                </View>
            )}

            {/* Items List */}
            <View style={styles.listContainer}>
                {recurringItems.length === 0 ? (
                    <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                        Nenhum item recorrente cadastrado
                    </Text>
                ) : (
                    recurringItems.map(item => (
                        <View
                            key={item.id}
                            style={[styles.itemRow, { borderColor: colors.border }]}
                        >
                            <View style={styles.itemInfo}>
                                <View
                                    style={[
                                        styles.itemIcon,
                                        {
                                            backgroundColor: item.type === 'income'
                                                ? colors.success + '20'
                                                : colors.destructive + '20',
                                        },
                                    ]}
                                >
                                    {item.type === 'income' ? (
                                        <TrendingUp size={14} color={colors.success} />
                                    ) : (
                                        <TrendingDown size={14} color={colors.destructive} />
                                    )}
                                </View>
                                <View>
                                    <Text style={[styles.itemTitle, { color: colors.foreground }]}>
                                        {item.title}
                                    </Text>
                                    <Text style={[styles.itemDay, { color: colors.mutedForeground }]}>
                                        Dia {item.day_of_month}
                                    </Text>
                                </View>
                            </View>
                            <View style={styles.itemActions}>
                                <Text
                                    style={[
                                        styles.itemAmount,
                                        {
                                            color: item.type === 'income'
                                                ? colors.success
                                                : colors.destructive,
                                        },
                                    ]}
                                >
                                    {formatCurrency(item.amount)}
                                </Text>
                                <TouchableOpacity onPress={() => handleDelete(item.id)}>
                                    <Trash2 size={18} color={colors.destructive} />
                                </TouchableOpacity>
                            </View>
                        </View>
                    ))
                )}
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    summaryRow: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 16,
    },
    summaryCard: {
        flex: 1,
        alignItems: 'center',
        padding: 12,
        borderRadius: 12,
    },
    summaryValue: {
        fontSize: 16,
        fontWeight: 'bold',
        marginTop: 4,
    },
    summaryLabel: {
        fontSize: 12,
    },
    addButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 12,
        borderRadius: 12,
        borderWidth: 1,
        borderStyle: 'dashed',
        marginBottom: 16,
    },
    addButtonText: {
        fontSize: 14,
        fontWeight: '500',
        marginLeft: 8,
    },
    addForm: {
        padding: 16,
        borderRadius: 12,
        marginBottom: 16,
    },
    typeRow: {
        flexDirection: 'row',
        gap: 8,
        marginBottom: 12,
    },
    typeButton: {
        flex: 1,
        paddingVertical: 8,
        borderRadius: 8,
        alignItems: 'center',
    },
    row: {
        flexDirection: 'row',
        gap: 12,
    },
    flex1: {
        flex: 1,
    },
    formButtons: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 8,
    },
    listContainer: {
        marginBottom: 24,
    },
    emptyText: {
        textAlign: 'center',
        fontSize: 14,
        paddingVertical: 24,
    },
    itemRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 12,
        borderBottomWidth: 1,
    },
    itemInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    itemIcon: {
        width: 32,
        height: 32,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    itemTitle: {
        fontSize: 14,
        fontWeight: '500',
    },
    itemDay: {
        fontSize: 12,
    },
    itemActions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    itemAmount: {
        fontSize: 14,
        fontWeight: '600',
    },
});
