import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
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

interface LoginScreenProps {
    onSwitchToRegister: () => void;
}

export function LoginScreen({ onSwitchToRegister }: LoginScreenProps) {
    const { colors } = useTheme();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleLogin = async () => {
        if (!email || !password) {
            setError('Preencha todos os campos');
            return;
        }

        setLoading(true);
        setError('');

        const { error: authError } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        setLoading(false);

        if (authError) {
            setError(authError.message);
        }
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={[styles.container, { backgroundColor: colors.background }]}
        >
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
            >
                <View style={styles.logoContainer}>
                    <Text style={[styles.logoEmoji]}>🐵</Text>
                    <Text style={[styles.title, { color: colors.foreground }]}>
                        MonkeyApp
                    </Text>
                    <Text
                        style={[
                            styles.subtitle,
                            { color: colors.mutedForeground },
                        ]}
                    >
                        Seu companheiro de evolução pessoal
                    </Text>
                </View>

                <View style={styles.form}>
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
                        autoComplete="password"
                    />

                    {error ? (
                        <Text style={[styles.error, { color: colors.destructive }]}>
                            {error}
                        </Text>
                    ) : null}

                    <Button
                        title="Entrar"
                        onPress={handleLogin}
                        loading={loading}
                        style={styles.button}
                    />

                    <TouchableOpacity
                        onPress={onSwitchToRegister}
                        style={styles.switchContainer}
                    >
                        <Text
                            style={[
                                styles.switchText,
                                { color: colors.mutedForeground },
                            ]}
                        >
                            Não tem uma conta?{' '}
                            <Text style={{ color: colors.primary, fontWeight: '600' }}>
                                Criar conta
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
    logoContainer: {
        alignItems: 'center',
        marginBottom: 48,
    },
    logoEmoji: {
        fontSize: 64,
        marginBottom: 16,
    },
    title: {
        fontSize: 32,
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
});
