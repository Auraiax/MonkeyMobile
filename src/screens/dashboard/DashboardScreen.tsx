import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    RefreshControl,
} from 'react-native';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import {
    Target,
    CheckCircle2,
    TrendingUp,
    Calendar,
} from 'lucide-react-native';
import { useTheme } from '../../theme/ThemeContext';
import { useApp } from '../../context/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { ProgressBar } from '../../components/ui/ProgressBar';

export function DashboardScreen() {
    const { colors } = useTheme();
    const { profile, currentTribe, goals, habits, isLoading } = useApp();
    const [refreshing, setRefreshing] = React.useState(false);

    const today = format(new Date(), 'EEEE, d MMMM', { locale: ptBR });
    const todayStr = format(new Date(), 'yyyy-MM-dd');

    // Stats
    const completedGoals = goals.filter(g => g.status === 'completed').length;
    const totalGoals = goals.length;
    const goalProgress = totalGoals > 0 ? Math.round((completedGoals / totalGoals) * 100) : 0;

    const todayHabits = habits.filter(h => {
        if (h.frequency === 'daily') return true;
        if (typeof h.frequency === 'object' && h.frequency.type === 'specific_days') {
            const dayOfWeek = new Date().getDay();
            return h.frequency.days.includes(dayOfWeek);
        }
        return false;
    });

    const completedTodayHabits = todayHabits.filter(h =>
        h.completedDates.includes(todayStr)
    ).length;

    const habitProgress = todayHabits.length > 0
        ? Math.round((completedTodayHabits / todayHabits.length) * 100)
        : 0;

    const onRefresh = async () => {
        setRefreshing(true);
        // The AppContext will reload data when tribe changes
        setTimeout(() => setRefreshing(false), 1000);
    };

    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return 'Bom dia';
        if (hour < 18) return 'Boa tarde';
        return 'Boa noite';
    };

    return (
        <ScrollView
            style={[styles.container, { backgroundColor: colors.background }]}
            refreshControl={
                <RefreshControl
                    refreshing={refreshing}
                    onRefresh={onRefresh}
                    tintColor={colors.primary}
                />
            }
        >
            {/* Header */}
            <View style={styles.header}>
                <View>
                    <Text style={[styles.greeting, { color: colors.mutedForeground }]}>
                        {getGreeting()}, {profile?.full_name?.split(' ')[0] || 'Usuário'} 👋
                    </Text>
                    <Text style={[styles.date, { color: colors.foreground }]}>
                        {today}
                    </Text>
                </View>
                {currentTribe && (
                    <View
                        style={[
                            styles.tribeBadge,
                            { backgroundColor: colors.primary },
                        ]}
                    >
                        <Text
                            style={[
                                styles.tribeName,
                                { color: colors.primaryForeground },
                            ]}
                        >
                            {currentTribe.name}
                        </Text>
                    </View>
                )}
            </View>

            {/* Daily Summary */}
            <View style={styles.summaryRow}>
                <Card style={styles.summaryCard}>
                    <CardContent style={styles.summaryContent}>
                        <View
                            style={[
                                styles.iconContainer,
                                { backgroundColor: colors.success + '20' },
                            ]}
                        >
                            <CheckCircle2 size={24} color={colors.success} />
                        </View>
                        <Text style={[styles.summaryValue, { color: colors.foreground }]}>
                            {completedTodayHabits}/{todayHabits.length}
                        </Text>
                        <Text
                            style={[
                                styles.summaryLabel,
                                { color: colors.mutedForeground },
                            ]}
                        >
                            Hábitos hoje
                        </Text>
                    </CardContent>
                </Card>

                <Card style={styles.summaryCard}>
                    <CardContent style={styles.summaryContent}>
                        <View
                            style={[
                                styles.iconContainer,
                                { backgroundColor: colors.primary + '20' },
                            ]}
                        >
                            <Target size={24} color={colors.primary} />
                        </View>
                        <Text style={[styles.summaryValue, { color: colors.foreground }]}>
                            {completedGoals}/{totalGoals}
                        </Text>
                        <Text
                            style={[
                                styles.summaryLabel,
                                { color: colors.mutedForeground },
                            ]}
                        >
                            Metas
                        </Text>
                    </CardContent>
                </Card>
            </View>

            {/* Habits Progress */}
            <Card style={styles.progressCard}>
                <CardHeader>
                    <CardTitle>🎯 Progresso de Hoje</CardTitle>
                </CardHeader>
                <CardContent>
                    <View style={styles.progressRow}>
                        <Text style={[styles.progressLabel, { color: colors.foreground }]}>
                            Hábitos
                        </Text>
                        <Text style={[styles.progressValue, { color: colors.primary }]}>
                            {habitProgress}%
                        </Text>
                    </View>
                    <ProgressBar value={habitProgress} />

                    {habitProgress === 100 && (
                        <View
                            style={[
                                styles.celebrationBanner,
                                { backgroundColor: colors.success + '20' },
                            ]}
                        >
                            <Text style={[styles.celebrationText, { color: colors.success }]}>
                                🎉 Parabéns! Todos os hábitos de hoje completos!
                            </Text>
                        </View>
                    )}
                </CardContent>
            </Card>

            {/* Goals Progress */}
            <Card style={styles.progressCard}>
                <CardHeader>
                    <CardTitle>🏆 Metas Ativas</CardTitle>
                </CardHeader>
                <CardContent>
                    {goals.filter(g => g.status !== 'completed').slice(0, 3).map(goal => (
                        <View key={goal.id} style={styles.goalItem}>
                            <View style={styles.goalHeader}>
                                <Text
                                    style={[
                                        styles.goalTitle,
                                        { color: colors.foreground },
                                    ]}
                                    numberOfLines={1}
                                >
                                    {goal.title}
                                </Text>
                                <Text
                                    style={[
                                        styles.goalProgress,
                                        { color: colors.primary },
                                    ]}
                                >
                                    {goal.progress}%
                                </Text>
                            </View>
                            <ProgressBar value={goal.progress} height={6} />
                        </View>
                    ))}

                    {goals.filter(g => g.status !== 'completed').length === 0 && (
                        <Text
                            style={[
                                styles.emptyText,
                                { color: colors.mutedForeground },
                            ]}
                        >
                            Nenhuma meta ativa. Crie uma nova meta!
                        </Text>
                    )}
                </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card style={[styles.progressCard, styles.lastCard]}>
                <CardHeader>
                    <CardTitle>📊 Estatísticas</CardTitle>
                </CardHeader>
                <CardContent>
                    <View style={styles.statsRow}>
                        <View style={styles.statItem}>
                            <Text style={[styles.statValue, { color: colors.primary }]}>
                                {habits.reduce((max, h) => Math.max(max, h.streak || 0), 0)}
                            </Text>
                            <Text
                                style={[
                                    styles.statLabel,
                                    { color: colors.mutedForeground },
                                ]}
                            >
                                Maior Streak
                            </Text>
                        </View>
                        <View style={styles.statItem}>
                            <Text style={[styles.statValue, { color: colors.success }]}>
                                {completedGoals}
                            </Text>
                            <Text
                                style={[
                                    styles.statLabel,
                                    { color: colors.mutedForeground },
                                ]}
                            >
                                Metas Concluídas
                            </Text>
                        </View>
                        <View style={styles.statItem}>
                            <Text style={[styles.statValue, { color: colors.warning }]}>
                                {habits.length}
                            </Text>
                            <Text
                                style={[
                                    styles.statLabel,
                                    { color: colors.mutedForeground },
                                ]}
                            >
                                Hábitos Ativos
                            </Text>
                        </View>
                    </View>
                </CardContent>
            </Card>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        padding: 20,
        paddingTop: 16,
    },
    greeting: {
        fontSize: 14,
        marginBottom: 4,
    },
    date: {
        fontSize: 20,
        fontWeight: '600',
        textTransform: 'capitalize',
    },
    tribeBadge: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
    },
    tribeName: {
        fontSize: 12,
        fontWeight: '600',
    },
    summaryRow: {
        flexDirection: 'row',
        paddingHorizontal: 20,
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
    iconContainer: {
        width: 48,
        height: 48,
        borderRadius: 24,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 8,
    },
    summaryValue: {
        fontSize: 24,
        fontWeight: 'bold',
    },
    summaryLabel: {
        fontSize: 12,
        marginTop: 4,
    },
    progressCard: {
        marginHorizontal: 20,
        marginBottom: 16,
    },
    lastCard: {
        marginBottom: 32,
    },
    progressRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    progressLabel: {
        fontSize: 14,
        fontWeight: '500',
    },
    progressValue: {
        fontSize: 14,
        fontWeight: '600',
    },
    celebrationBanner: {
        marginTop: 12,
        padding: 12,
        borderRadius: 8,
        alignItems: 'center',
    },
    celebrationText: {
        fontSize: 14,
        fontWeight: '500',
    },
    goalItem: {
        marginBottom: 12,
    },
    goalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 6,
    },
    goalTitle: {
        fontSize: 14,
        flex: 1,
        marginRight: 8,
    },
    goalProgress: {
        fontSize: 14,
        fontWeight: '600',
    },
    emptyText: {
        textAlign: 'center',
        fontSize: 14,
    },
    statsRow: {
        flexDirection: 'row',
        justifyContent: 'space-around',
    },
    statItem: {
        alignItems: 'center',
    },
    statValue: {
        fontSize: 28,
        fontWeight: 'bold',
    },
    statLabel: {
        fontSize: 12,
        marginTop: 4,
    },
});
