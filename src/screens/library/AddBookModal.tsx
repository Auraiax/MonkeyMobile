import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Camera, Book } from 'lucide-react-native';
import { useTheme } from '../../theme/ThemeContext';
import { useApp } from '../../context/AppContext';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';

interface AddBookModalProps {
    visible: boolean;
    onClose: () => void;
}

const STATUS_OPTIONS = [
    { value: 'want_to_read', label: 'Quero Ler', emoji: '📋' },
    { value: 'reading', label: 'Lendo', emoji: '📖' },
    { value: 'completed', label: 'Concluído', emoji: '✅' },
];

export function AddBookModal({ visible, onClose }: AddBookModalProps) {
    const { colors } = useTheme();
    const { addBook, uploadBookCover } = useApp();

    const [title, setTitle] = useState('');
    const [author, setAuthor] = useState('');
    const [pages, setPages] = useState('');
    const [status, setStatus] = useState<'want_to_read' | 'reading' | 'completed'>('want_to_read');
    const [coverUri, setCoverUri] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const handlePickImage = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [2, 3],
            quality: 0.8,
        });

        if (!result.canceled && result.assets[0]) {
            setCoverUri(result.assets[0].uri);
        }
    };

    const handleSave = async () => {
        if (!title.trim() || !author.trim()) return;

        setLoading(true);
        try {
            let coverUrl: string | undefined;

            if (coverUri) {
                coverUrl = await uploadBookCover(coverUri);
            }

            await addBook({
                title: title.trim(),
                author: author.trim(),
                pages_total: parseInt(pages) || 0,
                pages_read: 0,
                status,
                cover_url: coverUrl,
            });

            // Reset form
            setTitle('');
            setAuthor('');
            setPages('');
            setStatus('want_to_read');
            setCoverUri(null);
            onClose();
        } catch (error) {
            console.error('Error adding book:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal visible={visible} onClose={onClose} title="Adicionar Livro">
            {/* Cover Image */}
            <TouchableOpacity
                style={[styles.coverPicker, { backgroundColor: colors.muted, borderColor: colors.border }]}
                onPress={handlePickImage}
            >
                {coverUri ? (
                    <Image source={{ uri: coverUri }} style={styles.coverPreview} />
                ) : (
                    <View style={styles.coverPlaceholder}>
                        <Camera size={32} color={colors.mutedForeground} />
                        <Text style={[styles.coverText, { color: colors.mutedForeground }]}>
                            Adicionar Capa
                        </Text>
                    </View>
                )}
            </TouchableOpacity>

            <Input
                label="Título"
                placeholder="Ex: O Poder do Hábito"
                value={title}
                onChangeText={setTitle}
            />

            <Input
                label="Autor"
                placeholder="Ex: Charles Duhigg"
                value={author}
                onChangeText={setAuthor}
            />

            <Input
                label="Total de Páginas"
                placeholder="320"
                value={pages}
                onChangeText={setPages}
                keyboardType="number-pad"
            />

            {/* Status */}
            <Text style={[styles.label, { color: colors.foreground }]}>
                Status
            </Text>
            <View style={styles.statusRow}>
                {STATUS_OPTIONS.map(opt => (
                    <TouchableOpacity
                        key={opt.value}
                        style={[
                            styles.statusOption,
                            {
                                backgroundColor: status === opt.value
                                    ? colors.primary
                                    : colors.muted,
                            },
                        ]}
                        onPress={() => setStatus(opt.value as any)}
                    >
                        <Text style={styles.statusEmoji}>{opt.emoji}</Text>
                        <Text
                            style={[
                                styles.statusText,
                                {
                                    color: status === opt.value
                                        ? colors.primaryForeground
                                        : colors.foreground,
                                },
                            ]}
                        >
                            {opt.label}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            <Button
                title="Adicionar Livro"
                onPress={handleSave}
                loading={loading}
                style={styles.saveButton}
            />
        </Modal>
    );
}

const styles = StyleSheet.create({
    coverPicker: {
        width: 120,
        height: 180,
        borderRadius: 12,
        borderWidth: 2,
        borderStyle: 'dashed',
        alignSelf: 'center',
        marginBottom: 24,
        overflow: 'hidden',
    },
    coverPreview: {
        width: '100%',
        height: '100%',
    },
    coverPlaceholder: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    coverText: {
        fontSize: 12,
        marginTop: 8,
    },
    label: {
        fontSize: 14,
        fontWeight: '500',
        marginBottom: 8,
    },
    statusRow: {
        flexDirection: 'row',
        gap: 8,
        marginBottom: 24,
    },
    statusOption: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: 12,
        borderRadius: 12,
    },
    statusEmoji: {
        fontSize: 20,
        marginBottom: 4,
    },
    statusText: {
        fontSize: 12,
        fontWeight: '500',
    },
    saveButton: {
        marginBottom: 24,
    },
});
