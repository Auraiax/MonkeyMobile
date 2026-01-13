import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Image,
    FlatList,
    TextInput,
} from 'react-native';
import { Plus, Book, Search, Star, BookOpen } from 'lucide-react-native';
import { useTheme } from '../../theme/ThemeContext';
import { useApp } from '../../context/AppContext';
import { Card, CardContent } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { AddBookModal } from './AddBookModal';
import { BookDetailModal } from './BookDetailModal';
import { Book as BookType } from '../../types';

type FilterType = 'all' | 'reading' | 'completed' | 'want_to_read';

const FILTERS: { value: FilterType; label: string }[] = [
    { value: 'all', label: 'Todos' },
    { value: 'reading', label: 'Lendo' },
    { value: 'completed', label: 'Lidos' },
    { value: 'want_to_read', label: 'Quero Ler' },
];

export function LibraryScreen() {
    const { colors } = useTheme();
    const { books, triggerCelebration } = useApp();

    const [filter, setFilter] = useState<FilterType>('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [showAddModal, setShowAddModal] = useState(false);
    const [selectedBook, setSelectedBook] = useState<BookType | null>(null);

    const filteredBooks = books.filter(book => {
        const matchesFilter = filter === 'all' || book.status === filter;
        const matchesSearch = book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            book.author.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesFilter && matchesSearch;
    });

    const readingBooks = books.filter(b => b.status === 'reading');
    const completedCount = books.filter(b => b.status === 'completed').length;

    const renderBookCard = ({ item: book }: { item: BookType }) => {
        const progress = book.pages_total > 0
            ? Math.round((book.pages_read / book.pages_total) * 100)
            : 0;

        return (
            <TouchableOpacity
                style={[styles.bookCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                onPress={() => setSelectedBook(book)}
            >
                {book.cover_url ? (
                    <Image
                        source={{ uri: book.cover_url }}
                        style={styles.bookCover}
                        resizeMode="cover"
                    />
                ) : (
                    <View style={[styles.bookCoverPlaceholder, { backgroundColor: colors.muted }]}>
                        <Book size={32} color={colors.mutedForeground} />
                    </View>
                )}
                <View style={styles.bookInfo}>
                    <Text
                        style={[styles.bookTitle, { color: colors.foreground }]}
                        numberOfLines={2}
                    >
                        {book.title}
                    </Text>
                    <Text
                        style={[styles.bookAuthor, { color: colors.mutedForeground }]}
                        numberOfLines={1}
                    >
                        {book.author}
                    </Text>
                    {book.status === 'reading' && (
                        <View style={styles.progressContainer}>
                            <ProgressBar value={progress} height={4} />
                            <Text style={[styles.progressText, { color: colors.mutedForeground }]}>
                                {book.pages_read}/{book.pages_total} páginas
                            </Text>
                        </View>
                    )}
                    {book.status === 'completed' && book.rating && (
                        <View style={styles.ratingContainer}>
                            {Array.from({ length: 5 }).map((_, i) => (
                                <Star
                                    key={i}
                                    size={12}
                                    color={colors.warning}
                                    fill={i < book.rating! ? colors.warning : 'transparent'}
                                />
                            ))}
                        </View>
                    )}
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            {/* Hero Section - Currently Reading */}
            {readingBooks.length > 0 && (
                <View style={[styles.heroSection, { backgroundColor: colors.primary + '10' }]}>
                    <Text style={[styles.heroTitle, { color: colors.foreground }]}>
                        📚 Lendo Agora
                    </Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                        {readingBooks.map(book => (
                            <TouchableOpacity
                                key={book.id}
                                style={[styles.heroBook, { backgroundColor: colors.card }]}
                                onPress={() => setSelectedBook(book)}
                            >
                                {book.cover_url ? (
                                    <Image
                                        source={{ uri: book.cover_url }}
                                        style={styles.heroCover}
                                        resizeMode="cover"
                                    />
                                ) : (
                                    <View style={[styles.heroCoverPlaceholder, { backgroundColor: colors.muted }]}>
                                        <BookOpen size={24} color={colors.mutedForeground} />
                                    </View>
                                )}
                                <Text
                                    style={[styles.heroBookTitle, { color: colors.foreground }]}
                                    numberOfLines={1}
                                >
                                    {book.title}
                                </Text>
                                <ProgressBar
                                    value={(book.pages_read / book.pages_total) * 100}
                                    height={3}
                                    style={styles.heroProgress}
                                />
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>
            )}

            {/* Search Bar */}
            <View style={styles.searchContainer}>
                <View style={[styles.searchBar, { backgroundColor: colors.card, borderColor: colors.border }]}>
                    <Search size={20} color={colors.mutedForeground} />
                    <TextInput
                        style={[styles.searchInput, { color: colors.foreground }]}
                        placeholder="Buscar livros..."
                        placeholderTextColor={colors.mutedForeground}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                </View>
            </View>

            {/* Filters */}
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.filterContainer}
                contentContainerStyle={styles.filterContent}
            >
                {FILTERS.map(f => (
                    <TouchableOpacity
                        key={f.value}
                        style={[
                            styles.filterChip,
                            {
                                backgroundColor: filter === f.value
                                    ? colors.primary
                                    : colors.card,
                                borderColor: colors.border,
                            },
                        ]}
                        onPress={() => setFilter(f.value)}
                    >
                        <Text
                            style={[
                                styles.filterText,
                                {
                                    color: filter === f.value
                                        ? colors.primaryForeground
                                        : colors.foreground,
                                },
                            ]}
                        >
                            {f.label}
                        </Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>

            {/* Stats */}
            <View style={styles.statsRow}>
                <Text style={[styles.statsText, { color: colors.mutedForeground }]}>
                    {filteredBooks.length} livros • {completedCount} lidos
                </Text>
            </View>

            {/* Books Grid */}
            {filteredBooks.length === 0 ? (
                <EmptyState
                    icon={<Book size={40} color={colors.mutedForeground} />}
                    title="Nenhum livro encontrado"
                    description="Adicione livros à sua biblioteca para acompanhar suas leituras!"
                    actionLabel="Adicionar Livro"
                    onAction={() => setShowAddModal(true)}
                />
            ) : (
                <FlatList
                    data={filteredBooks}
                    renderItem={renderBookCard}
                    keyExtractor={item => item.id}
                    numColumns={2}
                    contentContainerStyle={styles.listContent}
                    columnWrapperStyle={styles.columnWrapper}
                    showsVerticalScrollIndicator={false}
                />
            )}

            {/* FAB */}
            <TouchableOpacity
                style={[styles.fab, { backgroundColor: colors.primary }]}
                onPress={() => setShowAddModal(true)}
            >
                <Plus size={24} color={colors.primaryForeground} />
            </TouchableOpacity>

            {/* Modals */}
            <AddBookModal
                visible={showAddModal}
                onClose={() => setShowAddModal(false)}
            />
            <BookDetailModal
                visible={!!selectedBook}
                book={selectedBook}
                onClose={() => setSelectedBook(null)}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    heroSection: {
        padding: 16,
    },
    heroTitle: {
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 12,
    },
    heroBook: {
        width: 120,
        marginRight: 12,
        borderRadius: 12,
        overflow: 'hidden',
    },
    heroCover: {
        width: 120,
        height: 160,
    },
    heroCoverPlaceholder: {
        width: 120,
        height: 160,
        alignItems: 'center',
        justifyContent: 'center',
    },
    heroBookTitle: {
        fontSize: 12,
        fontWeight: '500',
        padding: 8,
        paddingBottom: 4,
    },
    heroProgress: {
        marginHorizontal: 8,
        marginBottom: 8,
    },
    searchContainer: {
        paddingHorizontal: 16,
        paddingVertical: 8,
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderRadius: 12,
        borderWidth: 1,
    },
    searchInput: {
        flex: 1,
        marginLeft: 8,
        fontSize: 16,
    },
    filterContainer: {
        maxHeight: 48,
    },
    filterContent: {
        paddingHorizontal: 16,
        gap: 8,
    },
    filterChip: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        marginRight: 8,
    },
    filterText: {
        fontSize: 14,
        fontWeight: '500',
    },
    statsRow: {
        paddingHorizontal: 16,
        paddingVertical: 8,
    },
    statsText: {
        fontSize: 12,
    },
    listContent: {
        padding: 16,
        paddingBottom: 100,
    },
    columnWrapper: {
        justifyContent: 'space-between',
    },
    bookCard: {
        width: '48%',
        borderRadius: 12,
        borderWidth: 1,
        marginBottom: 16,
        overflow: 'hidden',
    },
    bookCover: {
        width: '100%',
        height: 180,
    },
    bookCoverPlaceholder: {
        width: '100%',
        height: 180,
        alignItems: 'center',
        justifyContent: 'center',
    },
    bookInfo: {
        padding: 12,
    },
    bookTitle: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 4,
    },
    bookAuthor: {
        fontSize: 12,
        marginBottom: 8,
    },
    progressContainer: {
        marginTop: 4,
    },
    progressText: {
        fontSize: 10,
        marginTop: 4,
    },
    ratingContainer: {
        flexDirection: 'row',
        marginTop: 4,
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
