import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    TouchableOpacity,
    Alert,
} from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { supabase } from '../../lib/supabase';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';

interface RegisterScreenProps {
    onSwitchToLogin: () => void;
}

export function RegisterScreen({ onSwitchToLogin }: RegisterScreenProps) {
    const { colors } = useTheme();
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    const handleRegister = async () => {
        if (!fullName || !email || !password || !confirmPassword) {
            setError('Preencha todos os campos');
            return;
        }

        if (password !== confirmPassword) {
            setError('As senhas não coincidem');
            return;
        }

        if (password.length < 6) {
            setError('A senha deve ter no mínimo 6 caracteres');
            return;
        }

        setLoading(true);
        setError('');

        const { data, error: authError } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    full_name: fullName,
                },
            },
        });

        if (authError) {
            setError(authError.message);
            setLoading(false);
            return;
        }

        // Create profile
        if (data.user) {
            const { error: profileError } = await supabase
                .from('profiles')
                .upsert({
                    id: data.user.id,
                    email: email,
                    full_name: fullName,
                });

            if (profileError) {
                console.error('Error creating profile:', profileError);
            }
        }

        setLoading(false);
        setSuccess(true);
    };

    if (success) {
        return (
            <View
                style={[
                    styles.container,
                    styles.successContainer,
                    { backgroundColor: colors.background },
                ]}
            >
                <Text style={styles.successEmoji}>✅</Text>
                <Text style={[styles.successTitle, { color: colors.foreground }]}>
                    Conta criada!
                </Text>
                <Text
                    style={[
                        styles.successMessage,
                        { color: colors.mutedForeground },
                    ]}
                >
                    Verifique seu email para confirmar sua conta.
                </Text>
                <Button
                    title="Ir para Login"
                    onPress={onSwitchToLogin}
                    style={styles.successButton}
                />
            </View>
        );
    }

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={[styles.container, { backgroundColor: colors.background }]}
        >
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
            >
                <View style={styles.headerContainer}>
                    <Text style={[styles.logoEmoji]}>🐵</Text>
                    <Text style={[styles.title, { color: colors.foreground }]}>
                        Criar Conta
                    </Text>
                    <Text
                        style={[
                            styles.subtitle,
                            { color: colors.mutedForeground },
                        ]}
                    >
                        Comece sua jornada de evolução
                    </Text>
                </View>

                <View style={styles.form}>
                    <Input
                        label="Nome completo"
                        placeholder="Seu nome"
                        value={fullName}
                        onChangeText={setFullName}
                        autoCapitalize="words"
                        autoComplete="name"
                    />

                    <Input
                        label="Email"
                        placeholder="seu@email.com"
                        value={email}
                        onChangeText={setEmail}
                        autoCapitalize="none"
                        keyboardType="email-address"
                        autoComplete="email"
                    />

                    <Input
                        label="Senha"
                        placeholder="••••••••"
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry
                        autoComplete="new-password"
                    />

                    <Input
                        label="Confirmar senha"
                        placeholder="••••••••"
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                        secureTextEntry
                        autoComplete="new-password"
                    />

                    {error ? (
                        <Text style={[styles.error, { color: colors.destructive }]}>
                            {error}
                        </Text>
                    ) : null}

                    <Button
                        title="Criar conta"
                        onPress={handleRegister}
                        loading={loading}
                        style={styles.button}
                    />

                    <TouchableOpacity
                        onPress={onSwitchToLogin}
                        style={styles.switchContainer}
                    >
                        <Text
                            style={[
                                styles.switchText,
                                { color: colors.mutedForeground },
                            ]}
                        >
                            Já tem uma conta?{' '}
                            <Text style={{ color: colors.primary, fontWeight: '600' }}>
                                Fazer login
                            </Text>
                        </Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: 24,
    },
    headerContainer: {
        alignItems: 'center',
        marginBottom: 32,
    },
    logoEmoji: {
        fontSize: 48,
        marginBottom: 12,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        textAlign: 'center',
    },
    form: {
        width: '100%',
    },
    error: {
        fontSize: 14,
        marginBottom: 16,
        textAlign: 'center',
    },
    button: {
        marginTop: 8,
    },
    switchContainer: {
        marginTop: 24,
        alignItems: 'center',
    },
    switchText: {
        fontSize: 14,
    },
    successContainer: {
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    successEmoji: {
        fontSize: 64,
        marginBottom: 16,
    },
    successTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    successMessage: {
        fontSize: 16,
        textAlign: 'center',
        marginBottom: 24,
    },
    successButton: {
        width: '100%',
    },
});
