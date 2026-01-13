import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Book as BookIcon, Star, Trash2, Plus } from 'lucide-react-native';
import { useTheme } from '../../theme/ThemeContext';
import { useApp } from '../../context/AppContext';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { Book } from '../../types';

interface BookDetailModalProps {
    visible: boolean;
    book: Book | null;
    onClose: () => void;
}

export function BookDetailModal({ visible, book, onClose }: BookDetailModalProps) {
    const { colors } = useTheme();
    const { updateBook, deleteBook, addReadingLog, triggerCelebration, session } = useApp();

    const [pagesRead, setPagesRead] = useState('');
    const [notes, setNotes] = useState('');
    const [rating, setRating] = useState(0);
    const [finalLearning, setFinalLearning] = useState('');
    const [showCompleteForm, setShowCompleteForm] = useState(false);
    const [loading, setLoading] = useState(false);

    if (!book) return null;

    const progress = book.pages_total > 0
        ? Math.round((book.pages_read / book.pages_total) * 100)
        : 0;

    const handleUpdateProgress = async () => {
        const newPagesRead = parseInt(pagesRead);
        if (isNaN(newPagesRead) || newPagesRead < 0) return;

        setLoading(true);
        try {
            const totalPagesRead = Math.min(book.pages_read + newPagesRead, book.pages_total);

            await updateBook(book.id, {
                pages_read: totalPagesRead,
                status: totalPagesRead >= book.pages_total ? 'completed' : 'reading',
            });

            if (notes.trim() && session?.user) {
                await addReadingLog({
                    book_id: book.id,
                    user_id: session.user.id,
                    date: new Date().toISOString().split('T')[0],
                    notes: notes.trim(),
                    pages_read_session: newPagesRead,
                });
            }

            if (totalPagesRead >= book.pages_total) {
                setShowCompleteForm(true);
            }

            setPagesRead('');
            setNotes('');
        } catch (error) {
            console.error('Error updating progress:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleComplete = async () => {
        setLoading(true);
        try {
            await updateBook(book.id, {
                status: 'completed',
                pages_read: book.pages_total,
                end_date: new Date().toISOString().split('T')[0],
                rating,
                final_learning: finalLearning.trim(),
            });
            triggerCelebration();
            setShowCompleteForm(false);
            onClose();
        } catch (error) {
            console.error('Error completing book:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        await deleteBook(book.id);
        onClose();
    };

    return (
        <Modal visible={visible} onClose={onClose} title={book.title}>
            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Book Info */}
                <View style={styles.bookHeader}>
                    {book.cover_url ? (
                        <Image
                            source={{ uri: book.cover_url }}
                            style={styles.cover}
                            resizeMode="cover"
                        />
                    ) : (
                        <View style={[styles.coverPlaceholder, { backgroundColor: colors.muted }]}>
                            <BookIcon size={40} color={colors.mutedForeground} />
                        </View>
                    )}
                    <View style={styles.bookInfo}>
                        <Text style={[styles.author, { color: colors.mutedForeground }]}>
                            {book.author}
                        </Text>
                        <Text style={[styles.pages, { color: colors.foreground }]}>
                            {book.pages_read} / {book.pages_total} páginas
                        </Text>
                        <ProgressBar value={progress} style={styles.progress} />
                        <Text style={[styles.progressText, { color: colors.primary }]}>
                            {progress}% concluído
                        </Text>

                        {book.status === 'completed' && book.rating && (
                            <View style={styles.ratingRow}>
                                {Array.from({ length: 5 }).map((_, i) => (
                                    <Star
                                        key={i}
                                        size={16}
                                        color={colors.warning}
                                        fill={i < book.rating! ? colors.warning : 'transparent'}
                                    />
                                ))}
                            </View>
                        )}
                    </View>
                </View>

                {/* Final Learning */}
                {book.final_learning && (
                    <View style={[styles.learningBox, { backgroundColor: colors.muted }]}>
                        <Text style={[styles.learningTitle, { color: colors.foreground }]}>
                            💡 Aprendizado Final
                        </Text>
                        <Text style={[styles.learningText, { color: colors.mutedForeground }]}>
                            {book.final_learning}
                        </Text>
                    </View>
                )}

                {/* Update Progress (for reading books) */}
                {book.status === 'reading' && !showCompleteForm && (
                    <View style={[styles.updateSection, { backgroundColor: colors.muted }]}>
                        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                            📖 Registrar Leitura
                        </Text>
                        <View style={styles.inputRow}>
                            <TextInput
                                style={[
                                    styles.pagesInput,
                                    {
                                        backgroundColor: colors.background,
                                        borderColor: colors.border,
                                        color: colors.foreground,
                                    },
                                ]}
                                placeholder="Páginas lidas"
                                placeholderTextColor={colors.mutedForeground}
                                value={pagesRead}
                                onChangeText={setPagesRead}
                                keyboardType="number-pad"
                            />
                            <Button
                                title="Adicionar"
                                onPress={handleUpdateProgress}
                                loading={loading}
                                size="sm"
                            />
                        </View>
                        <TextInput
                            style={[
                                styles.notesInput,
                                {
                                    backgroundColor: colors.background,
                                    borderColor: colors.border,
                                    color: colors.foreground,
                                },
                            ]}
                            placeholder="Notas sobre a leitura (opcional)"
                            placeholderTextColor={colors.mutedForeground}
                            value={notes}
                            onChangeText={setNotes}
                            multiline
                            numberOfLines={3}
                        />

                        <TouchableOpacity
                            style={styles.completeLink}
                            onPress={() => setShowCompleteForm(true)}
                        >
                            <Text style={[styles.completeLinkText, { color: colors.primary }]}>
                                Marcar como concluído
                            </Text>
                        </TouchableOpacity>
                    </View>
                )}

                {/* Complete Book Form */}
                {showCompleteForm && (
                    <View style={[styles.completeSection, { backgroundColor: colors.success + '10' }]}>
                        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                            🎉 Concluir Livro
                        </Text>

                        <Text style={[styles.label, { color: colors.foreground }]}>
                            Avaliação
                        </Text>
                        <View style={styles.ratingSelector}>
                            {Array.from({ length: 5 }).map((_, i) => (
                                <TouchableOpacity key={i} onPress={() => setRating(i + 1)}>
                                    <Star
                                        size={32}
                                        color={colors.warning}
                                        fill={i < rating ? colors.warning : 'transparent'}
                                    />
                                </TouchableOpacity>
                            ))}
                        </View>

                        <TextInput
                            style={[
                                styles.learningInput,
                                {
                                    backgroundColor: colors.background,
                                    borderColor: colors.border,
                                    color: colors.foreground,
                                },
                            ]}
                            placeholder="O que você aprendeu com este livro?"
                            placeholderTextColor={colors.mutedForeground}
                            value={finalLearning}
                            onChangeText={setFinalLearning}
                            multiline
                            numberOfLines={4}
                        />

                        <Button
                            title="Concluir Leitura"
                            onPress={handleComplete}
                            loading={loading}
                        />
                    </View>
                )}

                {/* Delete Button */}
                <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={handleDelete}
                >
                    <Trash2 size={18} color={colors.destructive} />
                    <Text style={[styles.deleteText, { color: colors.destructive }]}>
                        Remover Livro
                    </Text>
                </TouchableOpacity>
            </ScrollView>
        </Modal>
    );
}

const styles = StyleSheet.create({
    bookHeader: {
        flexDirection: 'row',
        marginBottom: 16,
    },
    cover: {
        width: 100,
        height: 150,
        borderRadius: 8,
    },
    coverPlaceholder: {
        width: 100,
        height: 150,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    bookInfo: {
        flex: 1,
        marginLeft: 16,
    },
    author: {
        fontSize: 14,
        marginBottom: 8,
    },
    pages: {
        fontSize: 14,
        fontWeight: '500',
        marginBottom: 8,
    },
    progress: {
        marginBottom: 4,
    },
    progressText: {
        fontSize: 12,
        fontWeight: '600',
    },
    ratingRow: {
        flexDirection: 'row',
        marginTop: 8,
    },
    learningBox: {
        padding: 16,
        borderRadius: 12,
        marginBottom: 16,
    },
    learningTitle: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 8,
    },
    learningText: {
        fontSize: 14,
        lineHeight: 20,
    },
    updateSection: {
        padding: 16,
        borderRadius: 12,
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 12,
    },
    inputRow: {
        flexDirection: 'row',
        gap: 8,
        marginBottom: 12,
    },
    pagesInput: {
        flex: 1,
        borderWidth: 1,
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 14,
    },
    notesInput: {
        borderWidth: 1,
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 14,
        minHeight: 80,
        textAlignVertical: 'top',
    },
    completeLink: {
        marginTop: 12,
        alignItems: 'center',
    },
    completeLinkText: {
        fontSize: 14,
        fontWeight: '500',
    },
    completeSection: {
        padding: 16,
        borderRadius: 12,
        marginBottom: 16,
    },
    label: {
        fontSize: 14,
        fontWeight: '500',
        marginBottom: 8,
    },
    ratingSelector: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 8,
        marginBottom: 16,
    },
    learningInput: {
        borderWidth: 1,
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 14,
        minHeight: 100,
        textAlignVertical: 'top',
        marginBottom: 16,
    },
    deleteButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 16,
        marginBottom: 24,
    },
    deleteText: {
        fontSize: 14,
        fontWeight: '500',
        marginLeft: 8,
    },
});
