import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '../../theme/ThemeContext';
import { supabase } from '../../lib/supabase';
import { useApp } from '../../context/AppContext';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';

export function OnboardingScreen() {
    const { colors } = useTheme();
    const { session, profile, reloadUserData } = useApp();
    const [tribeName, setTribeName] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleCreateTribe = async () => {
        if (!tribeName.trim()) {
            setError('Digite um nome para sua tribo');
            return;
        }

        if (!session?.user) {
            setError('Usuário não autenticado');
            return;
        }

        setLoading(true);
        setError('');

        try {
            // Ensure profile exists
            if (!profile) {
                const { error: profileError } = await supabase
                    .from('profiles')
                    .upsert({
                        id: session.user.id,
                        email: session.user.email || '',
                        full_name: session.user.user_metadata?.full_name || 'Usuário',
                    });

                if (profileError) throw profileError;
            }

            // Create tribe
            const { data: tribe, error: tribeError } = await supabase
                .from('tribes')
                .insert({
                    name: tribeName.trim(),
                    created_by: session.user.id,
                })
                .select()
                .single();

            if (tribeError) throw tribeError;

            // Add user as tribe member (owner)
            const { error: memberError } = await supabase
                .from('tribe_members')
                .insert({
                    tribe_id: tribe.id,
                    user_id: session.user.id,
                    role: 'owner',
                });

            if (memberError) throw memberError;

            // Save the tribe ID to AsyncStorage for next load
            await AsyncStorage.setItem('@monkey_last_tribe', tribe.id);

            // Reload user data to pick up the new tribe
            await reloadUserData();
        } catch (err: any) {
            console.error('Error creating tribe:', err);
            setError(err.message || 'Erro ao criar tribo');
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={[styles.container, { backgroundColor: colors.background }]}
        >
            <View style={styles.content}>
                <Text style={styles.emoji}>🏠</Text>
                <Text style={[styles.title, { color: colors.foreground }]}>
                    Bem-vindo ao MonkeyApp!
                </Text>
                <Text
                    style={[
                        styles.subtitle,
                        { color: colors.mutedForeground },
                    ]}
                >
                    Para começar, crie sua primeira tribo. Uma tribo é seu espaço
                    pessoal para metas, hábitos e finanças.
                </Text>

                <View style={styles.form}>
                    <Input
                        label="Nome da Tribo"
                        placeholder="Ex: Minha Vida, Casa, Trabalho..."
                        value={tribeName}
                        onChangeText={setTribeName}
                    />

                    {error ? (
                        <Text style={[styles.error, { color: colors.destructive }]}>
                            {error}
                        </Text>
                    ) : null}

                    <Button
                        title="Criar Tribo"
                        onPress={handleCreateTribe}
                        loading={loading}
                    />
                </View>

                <View
                    style={[
                        styles.tipContainer,
                        { backgroundColor: colors.muted },
                    ]}
                >
                    <Text style={[styles.tipTitle, { color: colors.foreground }]}>
                        💡 Dica
                    </Text>
                    <Text
                        style={[
                            styles.tipText,
                            { color: colors.mutedForeground },
                        ]}
                    >
                        Você pode criar múltiplas tribos depois e até convidar outras
                        pessoas para compartilhar metas e hábitos!
                    </Text>
                </View>
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        padding: 24,
    },
    emoji: {
        fontSize: 64,
        textAlign: 'center',
        marginBottom: 16,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 12,
    },
    subtitle: {
        fontSize: 16,
        textAlign: 'center',
        lineHeight: 24,
        marginBottom: 32,
    },
    form: {
        marginBottom: 24,
    },
    error: {
        fontSize: 14,
        marginBottom: 16,
        textAlign: 'center',
    },
    tipContainer: {
        padding: 16,
        borderRadius: 12,
    },
    tipTitle: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 4,
    },
    tipText: {
        fontSize: 14,
        lineHeight: 20,
    },
});
