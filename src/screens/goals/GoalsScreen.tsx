import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    FlatList,
} from 'react-native';
import { Plus, Filter, Target, Trophy, Flame } from 'lucide-react-native';
import { useTheme } from '../../theme/ThemeContext';
import { useApp } from '../../context/AppContext';
import { Card, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { EmptyState } from '../../components/ui/EmptyState';
import { AddGoalModal } from './AddGoalModal';
import { CategoryType, Goal } from '../../types';

const CATEGORIES: { value: CategoryType | 'all'; label: string; emoji: string }[] = [
    { value: 'all', label: 'Todas', emoji: '📋' },
    { value: 'health', label: 'Saúde', emoji: '💪' },
    { value: 'spiritual', label: 'Espiritual', emoji: '🙏' },
    { value: 'business', label: 'Negócios', emoji: '💼' },
    { value: 'relationship', label: 'Relacionamento', emoji: '❤️' },
    { value: 'finance', label: 'Finanças', emoji: '💰' },
    { value: 'personal', label: 'Pessoal', emoji: '🌟' },
];

const DIFFICULTY_COLORS = {
    chimp: '#22c55e',
    gorilla: '#f59e0b',
    silverback: '#ef4444',
};

export function GoalsScreen() {
    const { colors } = useTheme();
    const { goals, updateGoalProgress, deleteGoal, triggerCelebration } = useApp();
    const [selectedCategory, setSelectedCategory] = useState<CategoryType | 'all'>('all');
    const [showAddModal, setShowAddModal] = useState(false);
    const [editingGoal, setEditingGoal] = useState<Goal | null>(null);

    const filteredGoals = selectedCategory === 'all'
        ? goals
        : goals.filter(g => g.category === selectedCategory);

    const handleProgressUpdate = async (goalId: string, newProgress: number) => {
        const goal = goals.find(g => g.id === goalId);
        const wasIncomplete = goal && goal.progress < 100;

        await updateGoalProgress(goalId, newProgress);

        if (wasIncomplete && newProgress === 100) {
            triggerCelebration();
        }
    };

    const handleEdit = (goal: Goal) => {
        setEditingGoal(goal);
        setShowAddModal(true);
    };

    const handleDelete = async (goalId: string) => {
        await deleteGoal(goalId);
    };

    const getCategoryEmoji = (category: CategoryType) => {
        return CATEGORIES.find(c => c.value === category)?.emoji || '📋';
    };

    const renderGoalCard = ({ item: goal }: { item: Goal }) => (
        <Card style={styles.goalCard}>
            <CardContent>
                <View style={styles.goalHeader}>
                    <View style={styles.goalTitleRow}>
                        <Text style={styles.categoryEmoji}>
                            {getCategoryEmoji(goal.category)}
                        </Text>
                        <Text
                            style={[styles.goalTitle, { color: colors.foreground }]}
                            numberOfLines={2}
                        >
                            {goal.title}
                        </Text>
                    </View>
                    {goal.difficulty && (
                        <View
                            style={[
                                styles.difficultyBadge,
                                { backgroundColor: DIFFICULTY_COLORS[goal.difficulty] + '20' },
                            ]}
                        >
                            <Flame size={12} color={DIFFICULTY_COLORS[goal.difficulty]} />
                            <Text
                                style={[
                                    styles.difficultyText,
                                    { color: DIFFICULTY_COLORS[goal.difficulty] },
                                ]}
                            >
                                {goal.difficulty === 'chimp' ? 'Fácil' :
                                    goal.difficulty === 'gorilla' ? 'Médio' : 'Difícil'}
                            </Text>
                        </View>
                    )}
                </View>

                <View style={styles.progressSection}>
                    <View style={styles.progressHeader}>
                        <Text style={[styles.progressLabel, { color: colors.mutedForeground }]}>
                            Progresso
                        </Text>
                        <Text style={[styles.progressValue, { color: colors.primary }]}>
                            {goal.progress}%
                        </Text>
                    </View>
                    <ProgressBar value={goal.progress} />
                </View>

                {/* Quick Progress Buttons */}
                <View style={styles.progressButtons}>
                    {[0, 25, 50, 75, 100].map(value => (
                        <TouchableOpacity
                            key={value}
                            style={[
                                styles.progressButton,
                                {
                                    backgroundColor: goal.progress >= value
                                        ? colors.primary
                                        : colors.muted,
                                },
                            ]}
                            onPress={() => handleProgressUpdate(goal.id, value)}
                        >
                            <Text
                                style={[
                                    styles.progressButtonText,
                                    {
                                        color: goal.progress >= value
                                            ? colors.primaryForeground
                                            : colors.mutedForeground,
                                    },
                                ]}
                            >
                                {value}%
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Milestones */}
                {goal.milestones && goal.milestones.length > 0 && (
                    <View style={styles.milestonesSection}>
                        <Text style={[styles.milestonesTitle, { color: colors.foreground }]}>
                            Etapas
                        </Text>
                        {goal.milestones.slice(0, 3).map((milestone, index) => (
                            <View key={milestone.id} style={styles.milestoneItem}>
                                <View
                                    style={[
                                        styles.milestoneCheck,
                                        {
                                            backgroundColor: milestone.completed
                                                ? colors.success
                                                : colors.muted,
                                        },
                                    ]}
                                >
                                    {milestone.completed && (
                                        <Text style={styles.checkMark}>✓</Text>
                                    )}
                                </View>
                                <Text
                                    style={[
                                        styles.milestoneText,
                                        {
                                            color: milestone.completed
                                                ? colors.mutedForeground
                                                : colors.foreground,
                                            textDecorationLine: milestone.completed
                                                ? 'line-through'
                                                : 'none',
                                        },
                                    ]}
                                    numberOfLines={1}
                                >
                                    {milestone.title}
                                </Text>
                            </View>
                        ))}
                    </View>
                )}

                {/* Actions */}
                <View style={styles.actions}>
                    <TouchableOpacity
                        style={[styles.actionButton, { borderColor: colors.border }]}
                        onPress={() => handleEdit(goal)}
                    >
                        <Text style={[styles.actionButtonText, { color: colors.foreground }]}>
                            Editar
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.actionButton, { borderColor: colors.destructive }]}
                        onPress={() => handleDelete(goal.id)}
                    >
                        <Text style={[styles.actionButtonText, { color: colors.destructive }]}>
                            Excluir
                        </Text>
                    </TouchableOpacity>
                </View>
            </CardContent>
        </Card>
    );

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            {/* Category Filter */}
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.filterContainer}
                contentContainerStyle={styles.filterContent}
            >
                {CATEGORIES.map(cat => (
                    <TouchableOpacity
                        key={cat.value}
                        style={[
                            styles.filterChip,
                            {
                                backgroundColor: selectedCategory === cat.value
                                    ? colors.primary
                                    : colors.card,
                                borderColor: colors.border,
                            },
                        ]}
                        onPress={() => setSelectedCategory(cat.value)}
                    >
                        <Text style={styles.filterEmoji}>{cat.emoji}</Text>
                        <Text
                            style={[
                                styles.filterText,
                                {
                                    color: selectedCategory === cat.value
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

            {/* Goals List */}
            {filteredGoals.length === 0 ? (
                <EmptyState
                    icon={<Target size={40} color={colors.mutedForeground} />}
                    title="Nenhuma meta encontrada"
                    description="Crie sua primeira meta para começar a acompanhar seu progresso!"
                    actionLabel="Criar Meta"
                    onAction={() => setShowAddModal(true)}
                />
            ) : (
                <FlatList
                    data={filteredGoals}
                    renderItem={renderGoalCard}
                    keyExtractor={item => item.id}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                />
            )}

            {/* FAB */}
            <TouchableOpacity
                style={[styles.fab, { backgroundColor: colors.primary }]}
                onPress={() => {
                    setEditingGoal(null);
                    setShowAddModal(true);
                }}
            >
                <Plus size={24} color={colors.primaryForeground} />
            </TouchableOpacity>

            {/* Add/Edit Modal */}
            <AddGoalModal
                visible={showAddModal}
                onClose={() => {
                    setShowAddModal(false);
                    setEditingGoal(null);
                }}
                editingGoal={editingGoal}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    filterContainer: {
        maxHeight: 56,
    },
    filterContent: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        gap: 8,
    },
    filterChip: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        marginRight: 8,
    },
    filterEmoji: {
        fontSize: 14,
        marginRight: 4,
    },
    filterText: {
        fontSize: 14,
        fontWeight: '500',
    },
    listContent: {
        padding: 16,
        paddingBottom: 100,
    },
    goalCard: {
        marginBottom: 16,
    },
    goalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 12,
    },
    goalTitleRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        flex: 1,
    },
    categoryEmoji: {
        fontSize: 20,
        marginRight: 8,
    },
    goalTitle: {
        fontSize: 16,
        fontWeight: '600',
        flex: 1,
    },
    difficultyBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
        marginLeft: 8,
    },
    difficultyText: {
        fontSize: 12,
        fontWeight: '500',
        marginLeft: 4,
    },
    progressSection: {
        marginBottom: 12,
    },
    progressHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 6,
    },
    progressLabel: {
        fontSize: 14,
    },
    progressValue: {
        fontSize: 14,
        fontWeight: '600',
    },
    progressButtons: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    progressButton: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
    },
    progressButtonText: {
        fontSize: 12,
        fontWeight: '500',
    },
    milestonesSection: {
        marginBottom: 12,
    },
    milestonesTitle: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 8,
    },
    milestoneItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 6,
    },
    milestoneCheck: {
        width: 20,
        height: 20,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 8,
    },
    checkMark: {
        color: 'white',
        fontSize: 12,
        fontWeight: 'bold',
    },
    milestoneText: {
        fontSize: 14,
        flex: 1,
    },
    actions: {
        flexDirection: 'row',
        gap: 8,
    },
    actionButton: {
        flex: 1,
        paddingVertical: 8,
        borderRadius: 8,
        borderWidth: 1,
        alignItems: 'center',
    },
    actionButtonText: {
        fontSize: 14,
        fontWeight: '500',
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
