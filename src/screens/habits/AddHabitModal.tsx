import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Switch,
} from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { useApp } from '../../context/AppContext';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Habit } from '../../types';

interface AddHabitModalProps {
    visible: boolean;
    onClose: () => void;
    editingHabit: Habit | null;
}

const DAYS_OF_WEEK = [
    { value: 0, label: 'Dom' },
    { value: 1, label: 'Seg' },
    { value: 2, label: 'Ter' },
    { value: 3, label: 'Qua' },
    { value: 4, label: 'Qui' },
    { value: 5, label: 'Sex' },
    { value: 6, label: 'Sáb' },
];

export function AddHabitModal({ visible, onClose, editingHabit }: AddHabitModalProps) {
    const { colors } = useTheme();
    const { addHabit, updateHabit, profile } = useApp();

    const [title, setTitle] = useState('');
    const [frequency, setFrequency] = useState<'daily' | 'specific'>('daily');
    const [selectedDays, setSelectedDays] = useState<number[]>([1, 2, 3, 4, 5]);
    const [isPublic, setIsPublic] = useState(false);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (editingHabit) {
            setTitle(editingHabit.title);
            if (editingHabit.frequency === 'daily') {
                setFrequency('daily');
            } else if (typeof editingHabit.frequency === 'object') {
                setFrequency('specific');
                setSelectedDays(editingHabit.frequency.days);
            }
            setIsPublic(editingHabit.is_public || false);
        } else {
            resetForm();
        }
    }, [editingHabit, visible]);

    const resetForm = () => {
        setTitle('');
        setFrequency('daily');
        setSelectedDays([1, 2, 3, 4, 5]);
        setIsPublic(false);
    };

    const toggleDay = (day: number) => {
        if (selectedDays.includes(day)) {
            setSelectedDays(selectedDays.filter(d => d !== day));
        } else {
            setSelectedDays([...selectedDays, day].sort());
        }
    };

    const handleSave = async () => {
        if (!title.trim()) return;

        setLoading(true);

        try {
            const habitFrequency = frequency === 'daily'
                ? 'daily'
                : { type: 'specific_days' as const, days: selectedDays };

            if (editingHabit) {
                await updateHabit(editingHabit.id, {
                    title: title.trim(),
                    frequency: habitFrequency,
                    is_public: isPublic,
                });
            } else {
                await addHabit({
                    tribe_id: '',
                    title: title.trim(),
                    frequency: habitFrequency,
                    responsible_id: profile?.id || null,
                    is_public: isPublic,
                });
            }
            onClose();
        } catch (error) {
            console.error('Error saving habit:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            visible={visible}
            onClose={onClose}
            title={editingHabit ? 'Editar Hábito' : 'Novo Hábito'}
        >
            <ScrollView showsVerticalScrollIndicator={false}>
                <Input
                    label="Nome do Hábito"
                    placeholder="Ex: Meditar 10 minutos"
                    value={title}
                    onChangeText={setTitle}
                />

                {/* Frequency Selection */}
                <Text style={[styles.label, { color: colors.foreground }]}>
                    Frequência
                </Text>
                <View style={styles.frequencyRow}>
                    <TouchableOpacity
                        style={[
                            styles.frequencyOption,
                            {
                                backgroundColor: frequency === 'daily'
                                    ? colors.primary
                                    : colors.muted,
                            },
                        ]}
                        onPress={() => setFrequency('daily')}
                    >
                        <Text
                            style={[
                                styles.frequencyText,
                                {
                                    color: frequency === 'daily'
                                        ? colors.primaryForeground
                                        : colors.foreground,
                                },
                            ]}
                        >
                            Diário
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[
                            styles.frequencyOption,
                            {
                                backgroundColor: frequency === 'specific'
                                    ? colors.primary
                                    : colors.muted,
                            },
                        ]}
                        onPress={() => setFrequency('specific')}
                    >
                        <Text
                            style={[
                                styles.frequencyText,
                                {
                                    color: frequency === 'specific'
                                        ? colors.primaryForeground
                                        : colors.foreground,
                                },
                            ]}
                        >
                            Dias específicos
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* Days Selection (when specific) */}
                {frequency === 'specific' && (
                    <View style={styles.daysContainer}>
                        <Text style={[styles.sublabel, { color: colors.mutedForeground }]}>
                            Selecione os dias:
                        </Text>
                        <View style={styles.daysRow}>
                            {DAYS_OF_WEEK.map(day => (
                                <TouchableOpacity
                                    key={day.value}
                                    style={[
                                        styles.dayButton,
                                        {
                                            backgroundColor: selectedDays.includes(day.value)
                                                ? colors.primary
                                                : colors.muted,
                                        },
                                    ]}
                                    onPress={() => toggleDay(day.value)}
                                >
                                    <Text
                                        style={[
                                            styles.dayText,
                                            {
                                                color: selectedDays.includes(day.value)
                                                    ? colors.primaryForeground
                                                    : colors.foreground,
                                            },
                                        ]}
                                    >
                                        {day.label}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>
                )}

                {/* Public Toggle */}
                <View style={styles.toggleRow}>
                    <View>
                        <Text style={[styles.toggleLabel, { color: colors.foreground }]}>
                            Hábito Público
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
                    title={editingHabit ? 'Salvar Alterações' : 'Criar Hábito'}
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
    sublabel: {
        fontSize: 12,
        marginBottom: 8,
    },
    frequencyRow: {
        flexDirection: 'row',
        gap: 8,
        marginBottom: 16,
    },
    frequencyOption: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 12,
        alignItems: 'center',
    },
    frequencyText: {
        fontSize: 14,
        fontWeight: '500',
    },
    daysContainer: {
        marginBottom: 16,
    },
    daysRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    dayButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },
    dayText: {
        fontSize: 12,
        fontWeight: '500',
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
