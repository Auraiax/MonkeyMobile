import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Image,
    TouchableOpacity,
    Alert,
    TextInput,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import {
    User,
    Camera,
    Mail,
    LogOut,
    Palette,
    Users,
    Trash2,
    ChevronRight,
    Award,
} from 'lucide-react-native';
import { useTheme } from '../../theme/ThemeContext';
import { useApp } from '../../context/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { ThemeType } from '../../types';

const THEMES: { value: ThemeType; label: string; color: string }[] = [
    { value: 'light', label: 'Banana', color: '#f59e0b' },
    { value: 'dark', label: 'Noturno', color: '#1c1917' },
    { value: 'green', label: 'Floresta', color: '#22c55e' },
    { value: 'blue', label: 'Oceano', color: '#3b82f6' },
    { value: 'pink', label: 'Rosa', color: '#ec4899' },
    { value: 'classic', label: 'Clássico', color: '#854d0e' },
    { value: 'lavender', label: 'Lavanda', color: '#8b5cf6' },
];

const RANKS = [
    { min: 0, name: 'Filhote', emoji: '🐒' },
    { min: 7, name: 'Curioso', emoji: '🐵' },
    { min: 30, name: 'Explorador', emoji: '🦧' },
    { min: 90, name: 'Veterano', emoji: '🦍' },
    { min: 180, name: 'Lendário', emoji: '👑' },
];

export function ProfileScreen() {
    const { colors, theme, setTheme } = useTheme();
    const {
        profile,
        currentTribe,
        availableTribes,
        habits,
        goals,
        logout,
        updateProfile,
        uploadAvatar,
        invitePartner,
        deleteTribe,
        switchTribe,
    } = useApp();

    const [showThemeModal, setShowThemeModal] = useState(false);
    const [showInviteModal, setShowInviteModal] = useState(false);
    const [showEditName, setShowEditName] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
    const [newName, setNewName] = useState(profile?.full_name || '');
    const [inviteEmail, setInviteEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [deleteLoading, setDeleteLoading] = useState(false);

    // Calculate "bananas" (total streak days)
    const totalBananas = habits.reduce((sum, h) => sum + (h.streak || 0), 0);
    const completedGoals = goals.filter(g => g.status === 'completed').length;

    const getRank = () => {
        for (let i = RANKS.length - 1; i >= 0; i--) {
            if (totalBananas >= RANKS[i].min) {
                return RANKS[i];
            }
        }
        return RANKS[0];
    };

    const rank = getRank();

    const handlePickAvatar = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
        });

        if (!result.canceled && result.assets[0]) {
            try {
                await uploadAvatar(result.assets[0].uri);
            } catch (error) {
                console.error('Error uploading avatar:', error);
                Alert.alert('Erro', 'Não foi possível atualizar a foto');
            }
        }
    };

    const handleUpdateName = async () => {
        if (!newName.trim()) return;
        setLoading(true);
        try {
            await updateProfile(newName.trim());
            setShowEditName(false);
        } catch (error) {
            console.error('Error updating name:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleInvite = async () => {
        if (!inviteEmail.trim()) return;
        setLoading(true);
        try {
            await invitePartner(inviteEmail.trim());
            Alert.alert('Sucesso', 'Convite enviado!');
            setInviteEmail('');
            setShowInviteModal(false);
        } catch (error) {
            console.error('Error inviting:', error);
            Alert.alert('Erro', 'Não foi possível enviar o convite');
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteTribe = () => {
        if (!currentTribe) return;
        setShowDeleteConfirm(true);
    };

    const confirmDeleteTribe = async () => {
        if (!currentTribe) return;
        setDeleteLoading(true);
        try {
            await deleteTribe(currentTribe.id);
            setShowDeleteConfirm(false);
        } catch (error) {
            console.error('Error deleting tribe:', error);
            Alert.alert('Erro', 'Não foi possível excluir a tribo');
        } finally {
            setDeleteLoading(false);
        }
    };

    const handleLogout = () => {
        setShowLogoutConfirm(true);
    };

    const confirmLogout = () => {
        setShowLogoutConfirm(false);
        logout();
    };

    return (
        <ScrollView
            style={[styles.container, { backgroundColor: colors.background }]}
            showsVerticalScrollIndicator={false}
        >
            {/* Profile Header */}
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.avatarContainer}
                    onPress={handlePickAvatar}
                >
                    {profile?.avatar_url ? (
                        <Image
                            source={{ uri: profile.avatar_url }}
                            style={styles.avatar}
                        />
                    ) : (
                        <View style={[styles.avatarPlaceholder, { backgroundColor: colors.muted }]}>
                            <User size={40} color={colors.mutedForeground} />
                        </View>
                    )}
                    <View style={[styles.cameraIcon, { backgroundColor: colors.primary }]}>
                        <Camera size={14} color={colors.primaryForeground} />
                    </View>
                </TouchableOpacity>

                <TouchableOpacity onPress={() => setShowEditName(true)}>
                    <Text style={[styles.name, { color: colors.foreground }]}>
                        {profile?.full_name || 'Usuário'}
                    </Text>
                </TouchableOpacity>
                <Text style={[styles.email, { color: colors.mutedForeground }]}>
                    {profile?.email}
                </Text>

                {/* Rank Badge */}
                <View style={[styles.rankBadge, { backgroundColor: colors.primary + '20' }]}>
                    <Text style={styles.rankEmoji}>{rank.emoji}</Text>
                    <Text style={[styles.rankName, { color: colors.primary }]}>
                        {rank.name}
                    </Text>
                </View>
            </View>

            {/* Stats */}
            <View style={styles.statsRow}>
                <Card style={styles.statCard}>
                    <CardContent style={styles.statContent}>
                        <Text style={[styles.statValue, { color: colors.warning }]}>
                            🍌 {totalBananas}
                        </Text>
                        <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
                            Bananas
                        </Text>
                    </CardContent>
                </Card>
                <Card style={styles.statCard}>
                    <CardContent style={styles.statContent}>
                        <Text style={[styles.statValue, { color: colors.success }]}>
                            🏆 {completedGoals}
                        </Text>
                        <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
                            Metas Concluídas
                        </Text>
                    </CardContent>
                </Card>
            </View>

            {/* Current Tribe */}
            <Card style={styles.sectionCard}>
                <CardHeader>
                    <CardTitle>🏠 Minha Tribo</CardTitle>
                </CardHeader>
                <CardContent>
                    <Text style={[styles.tribeName, { color: colors.foreground }]}>
                        {currentTribe?.name || 'Sem tribo'}
                    </Text>

                    {availableTribes.length > 1 && (
                        <View style={styles.tribeSelector}>
                            <Text style={[styles.tribeLabel, { color: colors.mutedForeground }]}>
                                Trocar tribo:
                            </Text>
                            <View style={styles.tribeChips}>
                                {availableTribes.map(tribe => (
                                    <TouchableOpacity
                                        key={tribe.id}
                                        style={[
                                            styles.tribeChip,
                                            {
                                                backgroundColor: tribe.id === currentTribe?.id
                                                    ? colors.primary
                                                    : colors.muted,
                                            },
                                        ]}
                                        onPress={() => switchTribe(tribe.id)}
                                    >
                                        <Text
                                            style={{
                                                color: tribe.id === currentTribe?.id
                                                    ? colors.primaryForeground
                                                    : colors.foreground,
                                                fontSize: 12,
                                                fontWeight: '500',
                                            }}
                                        >
                                            {tribe.name}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>
                    )}
                </CardContent>
            </Card>

            {/* Settings */}
            <Card style={styles.sectionCard}>
                <CardContent style={{ padding: 0 }}>
                    <TouchableOpacity
                        style={[styles.settingItem, { borderColor: colors.border }]}
                        onPress={() => setShowThemeModal(true)}
                    >
                        <View style={styles.settingLeft}>
                            <Palette size={20} color={colors.primary} />
                            <Text style={[styles.settingText, { color: colors.foreground }]}>
                                Tema
                            </Text>
                        </View>
                        <View style={styles.settingRight}>
                            <View
                                style={[
                                    styles.themePreview,
                                    { backgroundColor: THEMES.find(t => t.value === theme)?.color },
                                ]}
                            />
                            <ChevronRight size={20} color={colors.mutedForeground} />
                        </View>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.settingItem, { borderColor: colors.border }]}
                        onPress={() => setShowInviteModal(true)}
                    >
                        <View style={styles.settingLeft}>
                            <Users size={20} color={colors.success} />
                            <Text style={[styles.settingText, { color: colors.foreground }]}>
                                Convidar Parceiro
                            </Text>
                        </View>
                        <ChevronRight size={20} color={colors.mutedForeground} />
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.settingItem, { borderColor: colors.border }]}
                        onPress={handleDeleteTribe}
                    >
                        <View style={styles.settingLeft}>
                            <Trash2 size={20} color={colors.destructive} />
                            <Text style={[styles.settingText, { color: colors.destructive }]}>
                                Excluir Tribo
                            </Text>
                        </View>
                        <ChevronRight size={20} color={colors.mutedForeground} />
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.settingItem, { borderBottomWidth: 0 }]}
                        onPress={handleLogout}
                    >
                        <View style={styles.settingLeft}>
                            <LogOut size={20} color={colors.destructive} />
                            <Text style={[styles.settingText, { color: colors.destructive }]}>
                                Sair
                            </Text>
                        </View>
                        <ChevronRight size={20} color={colors.mutedForeground} />
                    </TouchableOpacity>
                </CardContent>
            </Card>

            <View style={{ height: 100 }} />

            {/* Theme Modal */}
            <Modal
                visible={showThemeModal}
                onClose={() => setShowThemeModal(false)}
                title="Escolher Tema"
            >
                <View style={styles.themeGrid}>
                    {THEMES.map(t => (
                        <TouchableOpacity
                            key={t.value}
                            style={[
                                styles.themeOption,
                                {
                                    backgroundColor: t.color,
                                    borderColor: theme === t.value ? colors.foreground : 'transparent',
                                    borderWidth: theme === t.value ? 3 : 0,
                                },
                            ]}
                            onPress={() => {
                                setTheme(t.value);
                                setShowThemeModal(false);
                            }}
                        >
                            <Text style={styles.themeLabel}>{t.label}</Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </Modal>

            {/* Invite Modal */}
            <Modal
                visible={showInviteModal}
                onClose={() => setShowInviteModal(false)}
                title="Convidar Parceiro"
            >
                <Input
                    label="Email do parceiro"
                    placeholder="parceiro@email.com"
                    value={inviteEmail}
                    onChangeText={setInviteEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                />
                <Button
                    title="Enviar Convite"
                    onPress={handleInvite}
                    loading={loading}
                    style={{ marginBottom: 24 }}
                />
            </Modal>

            {/* Edit Name Modal */}
            <Modal
                visible={showEditName}
                onClose={() => setShowEditName(false)}
                title="Editar Nome"
            >
                <Input
                    label="Nome"
                    placeholder="Seu nome"
                    value={newName}
                    onChangeText={setNewName}
                />
                <Button
                    title="Salvar"
                    onPress={handleUpdateName}
                    loading={loading}
                    style={{ marginBottom: 24 }}
                />
            </Modal>

            {/* Delete Tribe Confirm Modal */}
            <ConfirmModal
                visible={showDeleteConfirm}
                onClose={() => setShowDeleteConfirm(false)}
                onConfirm={confirmDeleteTribe}
                title="Excluir Tribo"
                message={`Tem certeza que deseja excluir "${currentTribe?.name}"? Todos os dados associados serão perdidos. Esta ação não pode ser desfeita.`}
                confirmText="Excluir"
                cancelText="Cancelar"
                variant="danger"
                loading={deleteLoading}
            />

            {/* Logout Confirm Modal */}
            <ConfirmModal
                visible={showLogoutConfirm}
                onClose={() => setShowLogoutConfirm(false)}
                onConfirm={confirmLogout}
                title="Sair da Conta"
                message="Tem certeza que deseja sair? Você precisará fazer login novamente."
                confirmText="Sair"
                cancelText="Cancelar"
                variant="warning"
            />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        alignItems: 'center',
        padding: 24,
    },
    avatarContainer: {
        position: 'relative',
        marginBottom: 16,
    },
    avatar: {
        width: 100,
        height: 100,
        borderRadius: 50,
    },
    avatarPlaceholder: {
        width: 100,
        height: 100,
        borderRadius: 50,
        alignItems: 'center',
        justifyContent: 'center',
    },
    cameraIcon: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        width: 32,
        height: 32,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    name: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    email: {
        fontSize: 14,
        marginBottom: 12,
    },
    rankBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
    },
    rankEmoji: {
        fontSize: 20,
        marginRight: 8,
    },
    rankName: {
        fontSize: 14,
        fontWeight: '600',
    },
    statsRow: {
        flexDirection: 'row',
        paddingHorizontal: 16,
        gap: 12,
        marginBottom: 16,
    },
    statCard: {
        flex: 1,
    },
    statContent: {
        alignItems: 'center',
        paddingVertical: 16,
    },
    statValue: {
        fontSize: 24,
        fontWeight: 'bold',
    },
    statLabel: {
        fontSize: 12,
        marginTop: 4,
    },
    sectionCard: {
        marginHorizontal: 16,
        marginBottom: 16,
    },
    tribeName: {
        fontSize: 18,
        fontWeight: '600',
    },
    tribeSelector: {
        marginTop: 12,
    },
    tribeLabel: {
        fontSize: 12,
        marginBottom: 8,
    },
    tribeChips: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    tribeChip: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
    },
    settingItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 16,
        paddingHorizontal: 16,
        borderBottomWidth: 1,
    },
    settingLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    settingText: {
        fontSize: 16,
        marginLeft: 12,
    },
    settingRight: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    themePreview: {
        width: 24,
        height: 24,
        borderRadius: 12,
        marginRight: 8,
    },
    themeGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
        marginBottom: 24,
    },
    themeOption: {
        width: '30%',
        aspectRatio: 1,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    themeLabel: {
        color: 'white',
        fontWeight: '600',
        fontSize: 12,
        textShadowColor: 'rgba(0,0,0,0.5)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 2,
    },
});
