import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    TextInput,
    Switch,
} from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { useApp } from '../../context/AppContext';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { CategoryType, Goal } from '../../types';
import { Plus, X, Trash2 } from 'lucide-react-native';

interface AddGoalModalProps {
    visible: boolean;
    onClose: () => void;
    editingGoal: Goal | null;
}

const CATEGORIES: { value: CategoryType; label: string; emoji: string }[] = [
    { value: 'health', label: 'Saúde', emoji: '💪' },
    { value: 'spiritual', label: 'Espiritual', emoji: '🙏' },
    { value: 'business', label: 'Negócios', emoji: '💼' },
    { value: 'relationship', label: 'Relacionamento', emoji: '❤️' },
    { value: 'finance', label: 'Finanças', emoji: '💰' },
    { value: 'personal', label: 'Pessoal', emoji: '🌟' },
];

const DIFFICULTIES = [
    { value: 'chimp', label: 'Fácil', emoji: '🐵', color: '#22c55e' },
    { value: 'gorilla', label: 'Médio', emoji: '🦍', color: '#f59e0b' },
    { value: 'silverback', label: 'Difícil', emoji: '🦧', color: '#ef4444' },
];

export function AddGoalModal({ visible, onClose, editingGoal }: AddGoalModalProps) {
    const { colors } = useTheme();
    const { addGoal, updateGoal, profile } = useApp();

    const [title, setTitle] = useState('');
    const [category, setCategory] = useState<CategoryType>('personal');
    const [isPublic, setIsPublic] = useState(false);
    const [difficulty, setDifficulty] = useState<'chimp' | 'gorilla' | 'silverback'>('chimp');
    const [motivationWhy, setMotivationWhy] = useState('');
    const [rewardPrize, setRewardPrize] = useState('');
    const [milestones, setMilestones] = useState<{ id: string; title: string; completed: boolean }[]>([]);
    const [newMilestone, setNewMilestone] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (editingGoal) {
            setTitle(editingGoal.title);
            setCategory(editingGoal.category);
            setIsPublic(editingGoal.is_public || false);
            setDifficulty(editingGoal.difficulty || 'chimp');
            setMotivationWhy(editingGoal.motivation_why || '');
            setRewardPrize(editingGoal.reward_prize || '');
            setMilestones(editingGoal.milestones || []);
        } else {
            resetForm();
        }
    }, [editingGoal, visible]);

    const resetForm = () => {
        setTitle('');
        setCategory('personal');
        setIsPublic(false);
        setDifficulty('chimp');
        setMotivationWhy('');
        setRewardPrize('');
        setMilestones([]);
        setNewMilestone('');
    };

    const handleAddMilestone = () => {
        if (newMilestone.trim()) {
            setMilestones([
                ...milestones,
                { id: Date.now().toString(), title: newMilestone.trim(), completed: false },
            ]);
            setNewMilestone('');
        }
    };

    const handleRemoveMilestone = (id: string) => {
        setMilestones(milestones.filter(m => m.id !== id));
    };

    const handleSave = async () => {
        if (!title.trim()) return;

        setLoading(true);

        try {
            if (editingGoal) {
                await updateGoal(editingGoal.id, {
                    title: title.trim(),
                    category,
                    is_public: isPublic,
                    difficulty,
                    motivation_why: motivationWhy,
                    reward_prize: rewardPrize,
                    milestones,
                });
            } else {
                await addGoal({
                    tribe_id: '',
                    title: title.trim(),
                    category,
                    type: 'onetime',
                    responsible_id: profile?.id || null,
                    status: 'not_started',
                    progress: 0,
                    is_public: isPublic,
                    difficulty,
                    motivation_why: motivationWhy,
                    reward_prize: rewardPrize,
                    milestones,
                });
            }
            onClose();
        } catch (error) {
            console.error('Error saving goal:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            visible={visible}
            onClose={onClose}
            title={editingGoal ? 'Editar Meta' : 'Nova Meta'}
        >
            <ScrollView showsVerticalScrollIndicator={false}>
                <Input
                    label="Título da Meta"
                    placeholder="Ex: Correr uma maratona"
                    value={title}
                    onChangeText={setTitle}
                />

                {/* Category Selection */}
                <Text style={[styles.label, { color: colors.foreground }]}>
                    Categoria
                </Text>
                <View style={styles.categoryGrid}>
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
                </View>

                {/* Difficulty */}
                <Text style={[styles.label, { color: colors.foreground }]}>
                    Dificuldade
                </Text>
                <View style={styles.difficultyRow}>
                    {DIFFICULTIES.map(diff => (
                        <TouchableOpacity
                            key={diff.value}
                            style={[
                                styles.difficultyChip,
                                {
                                    backgroundColor: difficulty === diff.value
                                        ? diff.color + '20'
                                        : colors.muted,
                                    borderColor: difficulty === diff.value
                                        ? diff.color
                                        : 'transparent',
                                    borderWidth: difficulty === diff.value ? 2 : 0,
                                },
                            ]}
                            onPress={() => setDifficulty(diff.value as any)}
                        >
                            <Text style={styles.difficultyEmoji}>{diff.emoji}</Text>
                            <Text
                                style={[
                                    styles.difficultyText,
                                    { color: difficulty === diff.value ? diff.color : colors.foreground },
                                ]}
                            >
                                {diff.label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Milestones */}
                <Text style={[styles.label, { color: colors.foreground }]}>
                    Etapas (Opcional)
                </Text>
                <View style={styles.milestonesContainer}>
                    {milestones.map(milestone => (
                        <View
                            key={milestone.id}
                            style={[styles.milestoneItem, { backgroundColor: colors.muted }]}
                        >
                            <Text
                                style={[styles.milestoneText, { color: colors.foreground }]}
                                numberOfLines={1}
                            >
                                {milestone.title}
                            </Text>
                            <TouchableOpacity
                                onPress={() => handleRemoveMilestone(milestone.id)}
                            >
                                <X size={18} color={colors.mutedForeground} />
                            </TouchableOpacity>
                        </View>
                    ))}
                    <View style={styles.addMilestoneRow}>
                        <TextInput
                            style={[
                                styles.milestoneInput,
                                {
                                    backgroundColor: colors.background,
                                    borderColor: colors.border,
                                    color: colors.foreground,
                                },
                            ]}
                            placeholder="Nova etapa..."
                            placeholderTextColor={colors.mutedForeground}
                            value={newMilestone}
                            onChangeText={setNewMilestone}
                            onSubmitEditing={handleAddMilestone}
                        />
                        <TouchableOpacity
                            style={[styles.addMilestoneButton, { backgroundColor: colors.primary }]}
                            onPress={handleAddMilestone}
                        >
                            <Plus size={20} color={colors.primaryForeground} />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Motivation */}
                <Input
                    label="Por que isso é importante? (Opcional)"
                    placeholder="Minha motivação..."
                    value={motivationWhy}
                    onChangeText={setMotivationWhy}
                    multiline
                    numberOfLines={3}
                />

                {/* Reward */}
                <Input
                    label="Recompensa ao completar (Opcional)"
                    placeholder="Ex: Jantar especial"
                    value={rewardPrize}
                    onChangeText={setRewardPrize}
                />

                {/* Public Toggle */}
                <View style={styles.toggleRow}>
                    <View>
                        <Text style={[styles.toggleLabel, { color: colors.foreground }]}>
                            Meta Pública
                        </Text>
                        <Text style={[styles.toggleDescription, { color: colors.mutedForeground }]}>
                            Visível para amigos
                        </Text>
                    </View>
                    <Switch
                        value={isPublic}
                        onValueChange={setIsPublic}
                        trackColor={{ false: colors.muted, true: colors.primary + '50' }}
                        thumbColor={isPublic ? colors.primary : colors.mutedForeground}
                    />
                </View>

                <Button
                    title={editingGoal ? 'Salvar Alterações' : 'Criar Meta'}
                    onPress={handleSave}
                    loading={loading}
                    style={styles.saveButton}
                />
            </ScrollView>
        </Modal>
    );
}

const styles = StyleSheet.create({
    label: {
        fontSize: 14,
        fontWeight: '500',
        marginBottom: 8,
    },
    categoryGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 16,
    },
    categoryChip: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
    },
    categoryEmoji: {
        fontSize: 16,
        marginRight: 6,
    },
    categoryText: {
        fontSize: 14,
        fontWeight: '500',
    },
    difficultyRow: {
        flexDirection: 'row',
        gap: 8,
        marginBottom: 16,
    },
    difficultyChip: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: 12,
        borderRadius: 12,
    },
    difficultyEmoji: {
        fontSize: 24,
        marginBottom: 4,
    },
    difficultyText: {
        fontSize: 12,
        fontWeight: '500',
    },
    milestonesContainer: {
        marginBottom: 16,
    },
    milestoneItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderRadius: 8,
        marginBottom: 8,
    },
    milestoneText: {
        flex: 1,
        fontSize: 14,
        marginRight: 8,
    },
    addMilestoneRow: {
        flexDirection: 'row',
        gap: 8,
    },
    milestoneInput: {
        flex: 1,
        borderWidth: 1,
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 14,
    },
    addMilestoneButton: {
        width: 44,
        height: 44,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    toggleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 24,
    },
    toggleLabel: {
        fontSize: 14,
        fontWeight: '500',
    },
    toggleDescription: {
        fontSize: 12,
    },
    saveButton: {
        marginBottom: 24,
    },
});
