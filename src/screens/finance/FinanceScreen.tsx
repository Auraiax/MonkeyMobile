import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    FlatList,
} from 'react-native';
import { format, startOfMonth, endOfMonth, subMonths, addMonths } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import {
    Plus,
    Wallet,
    CreditCard,
    TrendingUp,
    TrendingDown,
    ChevronLeft,
    ChevronRight,
    Calendar,
    DollarSign,
} from 'lucide-react-native';
import { useTheme } from '../../theme/ThemeContext';
import { useApp } from '../../context/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { formatCurrency } from '../../utils/format';
import { AddAccountModal } from './AddAccountModal';
import { AddCardModal } from './AddCardModal';
import { AddTransactionModal } from './AddTransactionModal';
import { FixedCostsModal } from './FixedCostsModal';

export function FinanceScreen() {
    const { colors } = useTheme();
    const {
        accounts,
        creditCards,
        transactions,
        recurringItems,
        syncRecurringTransactions,
    } = useApp();

    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [showAddAccount, setShowAddAccount] = useState(false);
    const [showAddCard, setShowAddCard] = useState(false);
    const [showAddTransaction, setShowAddTransaction] = useState(false);
    const [showFixedCosts, setShowFixedCosts] = useState(false);

    // Auto sync recurring transactions
    useEffect(() => {
        const year = currentMonth.getFullYear();
        const month = currentMonth.getMonth();
        syncRecurringTransactions(year, month);
    }, [currentMonth]);

    // Calculate totals
    const globalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);

    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);

    const monthTransactions = transactions.filter(t => {
        const date = new Date(t.date);
        return date >= monthStart && date <= monthEnd && t.status !== 'cancelled';
    });

    const monthIncome = monthTransactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);

    const monthExpense = monthTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);

    // Credit card debt calculation
    const calculateCardDebt = (cardId: string) => {
        return transactions
            .filter(t => t.card_id === cardId && t.type === 'expense' && t.status !== 'cancelled')
            .reduce((sum, t) => sum + t.amount, 0)
            - transactions
                .filter(t => t.card_id === cardId && t.type === 'payment')
                .reduce((sum, t) => sum + t.amount, 0);
    };

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
        <ScrollView
            style={styles.scrollView}
            showsVerticalScrollIndicator={false}
        >
            {/* Global Balance */}
            <Card style={styles.balanceCard}>
                <CardContent style={styles.balanceContent}>
                    <Text style={[styles.balanceLabel, { color: colors.mutedForeground }]}>
                        Saldo Total
                    </Text>
                    <Text
                        style={[
                            styles.balanceValue,
                            { color: globalBalance >= 0 ? colors.success : colors.destructive },
                        ]}
                    >
                        {formatCurrency(globalBalance)}
                    </Text>
                </CardContent>
            </Card>

            {/* Month Navigation */}
            <View style={styles.monthNav}>
                <TouchableOpacity
                    onPress={() => setCurrentMonth(subMonths(currentMonth, 1))}
                    style={[styles.navButton, { backgroundColor: colors.muted }]}
                >
                    <ChevronLeft size={20} color={colors.foreground} />
                </TouchableOpacity>
                <Text style={[styles.monthTitle, { color: colors.foreground }]}>
                    {format(currentMonth, 'MMMM yyyy', { locale: ptBR })}
                </Text>
                <TouchableOpacity
                    onPress={() => setCurrentMonth(addMonths(currentMonth, 1))}
                    style={[styles.navButton, { backgroundColor: colors.muted }]}
                >
                    <ChevronRight size={20} color={colors.foreground} />
                </TouchableOpacity>
            </View>

            {/* Monthly Summary */}
            <View style={styles.summaryRow}>
                <Card style={styles.summaryCard}>
                    <CardContent style={styles.summaryContent}>
                        <View style={[styles.summaryIcon, { backgroundColor: colors.success + '20' }]}>
                            <TrendingUp size={20} color={colors.success} />
                        </View>
                        <Text style={[styles.summaryValue, { color: colors.success }]}>
                            {formatCurrency(monthIncome)}
                        </Text>
                        <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>
                            Receitas
                        </Text>
                    </CardContent>
                </Card>

                <Card style={styles.summaryCard}>
                    <CardContent style={styles.summaryContent}>
                        <View style={[styles.summaryIcon, { backgroundColor: colors.destructive + '20' }]}>
                            <TrendingDown size={20} color={colors.destructive} />
                        </View>
                        <Text style={[styles.summaryValue, { color: colors.destructive }]}>
                            {formatCurrency(monthExpense)}
                        </Text>
                        <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>
                            Despesas
                        </Text>
                    </CardContent>
                </Card>
            </View>

            {/* Accounts Section */}
            <Card style={styles.sectionCard}>
                <CardHeader>
                    <View style={styles.sectionHeader}>
                        <CardTitle>💳 Contas</CardTitle>
                        <TouchableOpacity
                            style={[styles.addButton, { backgroundColor: colors.primary }]}
                            onPress={() => setShowAddAccount(true)}
                        >
                            <Plus size={16} color={colors.primaryForeground} />
                        </TouchableOpacity>
                    </View>
                </CardHeader>
                <CardContent>
                    {accounts.length === 0 ? (
                        <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                            Nenhuma conta cadastrada
                        </Text>
                    ) : (
                        accounts.map(account => (
                            <View
                                key={account.id}
                                style={[styles.accountItem, { borderColor: colors.border }]}
                            >
                                <View style={styles.accountInfo}>
                                    <Wallet size={20} color={colors.primary} />
                                    <View style={styles.accountText}>
                                        <Text style={[styles.accountName, { color: colors.foreground }]}>
                                            {account.name}
                                        </Text>
                                        <Text style={[styles.accountType, { color: colors.mutedForeground }]}>
                                            {account.type === 'checking' ? 'Conta Corrente' :
                                                account.type === 'savings' ? 'Poupança' :
                                                    account.type === 'investment' ? 'Investimento' : 'Dinheiro'}
                                        </Text>
                                    </View>
                                </View>
                                <Text
                                    style={[
                                        styles.accountBalance,
                                        { color: account.balance >= 0 ? colors.success : colors.destructive },
                                    ]}
                                >
                                    {formatCurrency(account.balance)}
                                </Text>
                            </View>
                        ))
                    )}
                </CardContent>
            </Card>

            {/* Credit Cards Section */}
            <Card style={styles.sectionCard}>
                <CardHeader>
                    <View style={styles.sectionHeader}>
                        <CardTitle>💳 Cartões de Crédito</CardTitle>
                        <TouchableOpacity
                            style={[styles.addButton, { backgroundColor: colors.primary }]}
                            onPress={() => setShowAddCard(true)}
                        >
                            <Plus size={16} color={colors.primaryForeground} />
                        </TouchableOpacity>
                    </View>
                </CardHeader>
                <CardContent>
                    {creditCards.length === 0 ? (
                        <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                            Nenhum cartão cadastrado
                        </Text>
                    ) : (
                        creditCards.map(card => {
                            const debt = calculateCardDebt(card.id);
                            const available = card.limit_amount - debt;
                            return (
                                <View
                                    key={card.id}
                                    style={[styles.cardItem, { borderColor: colors.border }]}
                                >
                                    <View style={styles.cardInfo}>
                                        <CreditCard size={20} color={colors.warning} />
                                        <View style={styles.cardText}>
                                            <Text style={[styles.cardName, { color: colors.foreground }]}>
                                                {card.name}
                                            </Text>
                                            <Text style={[styles.cardLimit, { color: colors.mutedForeground }]}>
                                                Limite: {formatCurrency(card.limit_amount)}
                                            </Text>
                                        </View>
                                    </View>
                                    <View style={styles.cardBalances}>
                                        <Text style={[styles.cardDebt, { color: colors.destructive }]}>
                                            Fatura: {formatCurrency(debt)}
                                        </Text>
                                        <Text style={[styles.cardAvailable, { color: colors.success }]}>
                                            Disponível: {formatCurrency(available)}
                                        </Text>
                                    </View>
                                </View>
                            );
                        })
                    )}
                </CardContent>
            </Card>

            {/* Fixed Costs Button */}
            <TouchableOpacity
                style={[styles.fixedCostsButton, { backgroundColor: colors.card, borderColor: colors.border }]}
                onPress={() => setShowFixedCosts(true)}
            >
                <Calendar size={20} color={colors.primary} />
                <View style={styles.fixedCostsText}>
                    <Text style={[styles.fixedCostsTitle, { color: colors.foreground }]}>
                        Custos Fixos
                    </Text>
                    <Text style={[styles.fixedCostsCount, { color: colors.mutedForeground }]}>
                        {recurringItems.length} itens recorrentes
                    </Text>
                </View>
                <ChevronRight size={20} color={colors.mutedForeground} />
            </TouchableOpacity>

            {/* Recent Transactions */}
            <Card style={[styles.sectionCard, styles.lastSection]}>
                <CardHeader>
                    <CardTitle>📝 Transações Recentes</CardTitle>
                </CardHeader>
                <CardContent>
                    {monthTransactions.length === 0 ? (
                        <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                            Nenhuma transação este mês
                        </Text>
                    ) : (
                        monthTransactions.slice(0, 10).map(tx => (
                            <View
                                key={tx.id}
                                style={[styles.transactionItem, { borderColor: colors.border }]}
                            >
                                <View style={styles.transactionInfo}>
                                    <View
                                        style={[
                                            styles.transactionIcon,
                                            {
                                                backgroundColor: tx.type === 'income'
                                                    ? colors.success + '20'
                                                    : colors.destructive + '20',
                                            },
                                        ]}
                                    >
                                        {tx.type === 'income' ? (
                                            <TrendingUp size={16} color={colors.success} />
                                        ) : (
                                            <TrendingDown size={16} color={colors.destructive} />
                                        )}
                                    </View>
                                    <View>
                                        <Text
                                            style={[styles.transactionDesc, { color: colors.foreground }]}
                                            numberOfLines={1}
                                        >
                                            {tx.description}
                                        </Text>
                                        <Text style={[styles.transactionDate, { color: colors.mutedForeground }]}>
                                            {format(new Date(tx.date), 'dd/MM')} • {tx.category}
                                        </Text>
                                    </View>
                                </View>
                                <Text
                                    style={[
                                        styles.transactionAmount,
                                        { color: tx.type === 'income' ? colors.success : colors.destructive },
                                    ]}
                                >
                                    {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                                </Text>
                            </View>
                        ))
                    )}
                </CardContent>
            </Card>

        </ScrollView>

            {/* FAB - Floating Action Button */}
            <TouchableOpacity
                style={[styles.fab, { backgroundColor: colors.primary }]}
                onPress={() => setShowAddTransaction(true)}
                activeOpacity={0.8}
            >
                <Plus size={28} color={colors.primaryForeground} />
            </TouchableOpacity>

            {/* Modals */}
            <AddAccountModal visible={showAddAccount} onClose={() => setShowAddAccount(false)} />
            <AddCardModal visible={showAddCard} onClose={() => setShowAddCard(false)} />
            <AddTransactionModal visible={showAddTransaction} onClose={() => setShowAddTransaction(false)} />
            <FixedCostsModal visible={showFixedCosts} onClose={() => setShowFixedCosts(false)} />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollView: {
        flex: 1,
    },
    balanceCard: {
        margin: 16,
        marginBottom: 8,
    },
    balanceContent: {
        alignItems: 'center',
        paddingVertical: 24,
    },
    balanceLabel: {
        fontSize: 14,
        marginBottom: 4,
    },
    balanceValue: {
        fontSize: 36,
        fontWeight: 'bold',
    },
    monthNav: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 16,
        marginBottom: 16,
    },
    navButton: {
        width: 36,
        height: 36,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
    },
    monthTitle: {
        fontSize: 18,
        fontWeight: '600',
        marginHorizontal: 16,
        textTransform: 'capitalize',
    },
    summaryRow: {
        flexDirection: 'row',
        paddingHorizontal: 16,
        gap: 12,
        marginBottom: 16,
    },
    summaryCard: {
        flex: 1,
    },
    summaryContent: {
        alignItems: 'center',
        paddingVertical: 16,
    },
    summaryIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 8,
    },
    summaryValue: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    summaryLabel: {
        fontSize: 12,
        marginTop: 4,
    },
    sectionCard: {
        marginHorizontal: 16,
        marginBottom: 16,
    },
    lastSection: {
        marginBottom: 100,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    addButton: {
        width: 28,
        height: 28,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
    emptyText: {
        textAlign: 'center',
        fontSize: 14,
        paddingVertical: 12,
    },
    accountItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 12,
        borderBottomWidth: 1,
    },
    accountInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    accountText: {
        marginLeft: 12,
    },
    accountName: {
        fontSize: 14,
        fontWeight: '500',
    },
    accountType: {
        fontSize: 12,
    },
    accountBalance: {
        fontSize: 16,
        fontWeight: '600',
    },
    cardItem: {
        paddingVertical: 12,
        borderBottomWidth: 1,
    },
    cardInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    cardText: {
        marginLeft: 12,
    },
    cardName: {
        fontSize: 14,
        fontWeight: '500',
    },
    cardLimit: {
        fontSize: 12,
    },
    cardBalances: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingLeft: 32,
    },
    cardDebt: {
        fontSize: 12,
        fontWeight: '500',
    },
    cardAvailable: {
        fontSize: 12,
        fontWeight: '500',
    },
    fixedCostsButton: {
        flexDirection: 'row',
        alignItems: 'center',
        marginHorizontal: 16,
        marginBottom: 16,
        padding: 16,
        borderRadius: 12,
        borderWidth: 1,
    },
    fixedCostsText: {
        flex: 1,
        marginLeft: 12,
    },
    fixedCostsTitle: {
        fontSize: 14,
        fontWeight: '500',
    },
    fixedCostsCount: {
        fontSize: 12,
    },
    transactionItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 12,
        borderBottomWidth: 1,
    },
    transactionInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    transactionIcon: {
        width: 36,
        height: 36,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    transactionDesc: {
        fontSize: 14,
        fontWeight: '500',
        maxWidth: 180,
    },
    transactionDate: {
        fontSize: 12,
    },
    transactionAmount: {
        fontSize: 14,
        fontWeight: '600',
    },
    fab: {
        position: 'absolute',
        right: 24,
        bottom: 100,
        width: 60,
        height: 60,
        borderRadius: 30,
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        zIndex: 100,
    },
});
