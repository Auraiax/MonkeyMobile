import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    FlatList,
} from 'react-native';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, subDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Plus, Calendar, Flame, Check } from 'lucide-react-native';
import { useTheme } from '../../theme/ThemeContext';
import { useApp } from '../../context/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { AddHabitModal } from './AddHabitModal';
import { Habit } from '../../types';

export function HabitsScreen() {
    const { colors } = useTheme();
    const { habits, toggleHabit, deleteHabit, triggerCelebration } = useApp();
    const [showAddModal, setShowAddModal] = useState(false);
    const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
    const [selectedDate, setSelectedDate] = useState(new Date());

    const todayStr = format(new Date(), 'yyyy-MM-dd');

    // Get habits for today
    const todayHabits = habits.filter(h => {
        if (h.frequency === 'daily') return true;
        if (typeof h.frequency === 'object' && h.frequency.type === 'specific_days') {
            const dayOfWeek = new Date().getDay();
            return h.frequency.days.includes(dayOfWeek);
        }
        return false;
    });

    const completedToday = todayHabits.filter(h => h.completedDates.includes(todayStr)).length;

    // Get last 7 days for mini calendar
    const last7Days = Array.from({ length: 7 }, (_, i) => {
        const date = subDays(new Date(), 6 - i);
        return {
            date,
            dateStr: format(date, 'yyyy-MM-dd'),
            dayName: format(date, 'EEE', { locale: ptBR }),
            dayNum: format(date, 'd'),
            isToday: isSameDay(date, new Date()),
        };
    });

    const handleToggle = async (habitId: string) => {
        const habit = habits.find(h => h.id === habitId);
        const wasCompleted = habit?.completedDates.includes(todayStr);

        await toggleHabit(habitId, todayStr);

        // Check if all habits are now complete
        if (!wasCompleted) {
            const newCompletedCount = completedToday + 1;
            if (newCompletedCount === todayHabits.length && todayHabits.length > 0) {
                triggerCelebration();
            }
        }
    };

    const handleEdit = (habit: Habit) => {
        setEditingHabit(habit);
        setShowAddModal(true);
    };

    const handleDelete = async (habitId: string) => {
        await deleteHabit(habitId);
    };

    const getStreakDays = (habit: Habit): number => {
        let streak = 0;
        let currentDate = new Date();

        while (true) {
            const dateStr = format(currentDate, 'yyyy-MM-dd');
            if (habit.completedDates.includes(dateStr)) {
                streak++;
                currentDate = subDays(currentDate, 1);
            } else if (isSameDay(currentDate, new Date())) {
                // Today not completed yet is okay
                currentDate = subDays(currentDate, 1);
            } else {
                break;
            }
        }

        return streak;
    };

    const renderHabitItem = ({ item: habit }: { item: Habit }) => {
        const isCompletedToday = habit.completedDates.includes(todayStr);
        const streak = getStreakDays(habit);

        return (
            <Card style={styles.habitCard}>
                <CardContent style={styles.habitContent}>
                    <TouchableOpacity
                        style={[
                            styles.checkbox,
                            {
                                backgroundColor: isCompletedToday ? colors.success : 'transparent',
                                borderColor: isCompletedToday ? colors.success : colors.border,
                            },
                        ]}
                        onPress={() => handleToggle(habit.id)}
                    >
                        {isCompletedToday && <Check size={16} color="white" />}
                    </TouchableOpacity>

                    <View style={styles.habitInfo}>
                        <Text
                            style={[
                                styles.habitTitle,
                                {
                                    color: colors.foreground,
                                    textDecorationLine: isCompletedToday ? 'line-through' : 'none',
                                    opacity: isCompletedToday ? 0.7 : 1,
                                },
                            ]}
                        >
                            {habit.title}
                        </Text>

                        <View style={styles.habitMeta}>
                            {streak > 0 && (
                                <View style={styles.streakBadge}>
                                    <Flame size={12} color={colors.warning} />
                                    <Text style={[styles.streakText, { color: colors.warning }]}>
                                        {streak} dias
                                    </Text>
                                </View>
                            )}

                            <Text style={[styles.frequencyText, { color: colors.mutedForeground }]}>
                                {habit.frequency === 'daily'
                                    ? 'Diário'
                                    : habit.frequency === 'weekly'
                                        ? 'Semanal'
                                        : 'Personalizado'}
                            </Text>
                        </View>
                    </View>

                    {/* Mini Week View */}
                    <View style={styles.miniWeek}>
                        {last7Days.slice(-5).map(day => {
                            const isCompleted = habit.completedDates.includes(day.dateStr);
                            return (
                                <View
                                    key={day.dateStr}
                                    style={[
                                        styles.miniDay,
                                        {
                                            backgroundColor: isCompleted
                                                ? colors.success
                                                : colors.muted,
                                        },
                                    ]}
                                />
                            );
                        })}
                    </View>
                </CardContent>
            </Card>
        );
    };

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            {/* Header Summary */}
            <View style={styles.header}>
                <View style={styles.summaryCard}>
                    <Text style={[styles.summaryValue, { color: colors.foreground }]}>
                        {completedToday}/{todayHabits.length}
                    </Text>
                    <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>
                        hábitos hoje
                    </Text>
                </View>

                {/* Week Progress */}
                <View style={styles.weekProgress}>
                    {last7Days.map(day => (
                        <View key={day.dateStr} style={styles.dayColumn}>
                            <Text
                                style={[
                                    styles.dayName,
                                    {
                                        color: day.isToday ? colors.primary : colors.mutedForeground,
                                    },
                                ]}
                            >
                                {day.dayName}
                            </Text>
                            <View
                                style={[
                                    styles.dayCircle,
                                    {
                                        backgroundColor: day.isToday ? colors.primary : colors.muted,
                                    },
                                ]}
                            >
                                <Text
                                    style={[
                                        styles.dayNum,
                                        {
                                            color: day.isToday ? colors.primaryForeground : colors.foreground,
                                        },
                                    ]}
                                >
                                    {day.dayNum}
                                </Text>
                            </View>
                        </View>
                    ))}
                </View>
            </View>

            {/* Habits List */}
            {habits.length === 0 ? (
                <EmptyState
                    icon={<Calendar size={40} color={colors.mutedForeground} />}
                    title="Nenhum hábito criado"
                    description="Crie seu primeiro hábito para começar a construir sua rotina!"
                    actionLabel="Criar Hábito"
                    onAction={() => setShowAddModal(true)}
                />
            ) : (
                <FlatList
                    data={habits}
                    renderItem={renderHabitItem}
                    keyExtractor={item => item.id}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                />
            )}

            {/* FAB */}
            <TouchableOpacity
                style={[styles.fab, { backgroundColor: colors.primary }]}
                onPress={() => {
                    setEditingHabit(null);
                    setShowAddModal(true);
                }}
            >
                <Plus size={24} color={colors.primaryForeground} />
            </TouchableOpacity>

            {/* Add/Edit Modal */}
            <AddHabitModal
                visible={showAddModal}
                onClose={() => {
                    setShowAddModal(false);
                    setEditingHabit(null);
                }}
                editingHabit={editingHabit}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        padding: 16,
    },
    summaryCard: {
        alignItems: 'center',
        marginBottom: 16,
    },
    summaryValue: {
        fontSize: 36,
        fontWeight: 'bold',
    },
    summaryLabel: {
        fontSize: 14,
    },
    weekProgress: {
        flexDirection: 'row',
        justifyContent: 'space-around',
    },
    dayColumn: {
        alignItems: 'center',
    },
    dayName: {
        fontSize: 12,
        marginBottom: 4,
        textTransform: 'capitalize',
    },
    dayCircle: {
        width: 36,
        height: 36,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
    },
    dayNum: {
        fontSize: 14,
        fontWeight: '600',
    },
    listContent: {
        padding: 16,
        paddingBottom: 100,
    },
    habitCard: {
        marginBottom: 12,
    },
    habitContent: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
    },
    checkbox: {
        width: 28,
        height: 28,
        borderRadius: 14,
        borderWidth: 2,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    habitInfo: {
        flex: 1,
    },
    habitTitle: {
        fontSize: 16,
        fontWeight: '500',
        marginBottom: 4,
    },
    habitMeta: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    streakBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 2,
    },
    streakText: {
        fontSize: 12,
        fontWeight: '500',
    },
    frequencyText: {
        fontSize: 12,
    },
    miniWeek: {
        flexDirection: 'row',
        gap: 4,
    },
    miniDay: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    fab: {
        position: 'absolute',
        right: 20,
        bottom: 20,
        width: 56,
        height: 56,
        borderRadius: 28,
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
    },
});
