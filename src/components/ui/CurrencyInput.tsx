import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, StyleSheet, TextInputProps } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';

interface CurrencyInputProps extends Omit<TextInputProps, 'value' | 'onChangeText'> {
    label?: string;
    value: number;
    onChangeValue: (value: number) => void;
    error?: string;
}

// Formata centavos para string de exibição (ex: 123456 -> "1.234,56")
function formatCentsToDisplay(cents: number): string {
    const reais = cents / 100;
    return reais.toLocaleString('pt-BR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
}

// Extrai apenas dígitos e converte para centavos
function parseInputToCents(text: string): number {
    const digits = text.replace(/\D/g, '');
    return parseInt(digits, 10) || 0;
}

export function CurrencyInput({
    label,
    value,
    onChangeValue,
    error,
    ...props
}: CurrencyInputProps) {
    const { colors } = useTheme();
    const [displayValue, setDisplayValue] = useState('');

    // Atualiza o display quando o valor externo muda
    useEffect(() => {
        const cents = Math.round(value * 100);
        if (cents === 0) {
            setDisplayValue('');
        } else {
            setDisplayValue(formatCentsToDisplay(cents));
        }
    }, [value]);

    const handleChangeText = (text: string) => {
        // Extrai dígitos
        const cents = parseInputToCents(text);
        
        // Atualiza display formatado
        if (cents === 0) {
            setDisplayValue('');
            onChangeValue(0);
        } else {
            setDisplayValue(formatCentsToDisplay(cents));
            onChangeValue(cents / 100);
        }
    };

    return (
        <View style={styles.container}>
            {label && (
                <Text style={[styles.label, { color: colors.foreground }]}>
                    {label}
                </Text>
            )}
            <View style={[
                styles.inputContainer,
                {
                    backgroundColor: colors.muted,
                    borderColor: error ? colors.destructive : colors.border,
                },
            ]}>
                <Text style={[styles.prefix, { color: colors.mutedForeground }]}>
                    R$
                </Text>
                <TextInput
                    style={[styles.input, { color: colors.foreground }]}
                    placeholderTextColor={colors.mutedForeground}
                    placeholder="0,00"
                    value={displayValue}
                    onChangeText={handleChangeText}
                    keyboardType="number-pad"
                    {...props}
                />
            </View>
            {error && (
                <Text style={[styles.error, { color: colors.destructive }]}>
                    {error}
                </Text>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginBottom: 16,
    },
    label: {
        fontSize: 14,
        fontWeight: '500',
        marginBottom: 8,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 12,
        borderWidth: 1,
        paddingHorizontal: 16,
    },
    prefix: {
        fontSize: 16,
        fontWeight: '600',
        marginRight: 8,
    },
    input: {
        flex: 1,
        fontSize: 16,
        paddingVertical: 14,
    },
    error: {
        fontSize: 12,
        marginTop: 4,
    },
});
