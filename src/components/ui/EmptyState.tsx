import React, { ReactNode } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { Button } from './Button';

interface EmptyStateProps {
    icon?: ReactNode;
    title: string;
    description?: string;
    actionLabel?: string;
    onAction?: () => void;
}

export function EmptyState({
    icon,
    title,
    description,
    actionLabel,
    onAction,
}: EmptyStateProps) {
    const { colors } = useTheme();

    return (
        <View style={styles.container}>
            {icon && (
                <View
                    style={[
                        styles.iconContainer,
                        { backgroundColor: colors.muted },
                    ]}
                >
                    {icon}
                </View>
            )}
            <Text style={[styles.title, { color: colors.foreground }]}>
                {title}
            </Text>
            {description && (
                <Text
                    style={[
                        styles.description,
                        { color: colors.mutedForeground },
                    ]}
                >
                    {description}
                </Text>
            )}
            {actionLabel && onAction && (
                <Button
                    title={actionLabel}
                    onPress={onAction}
                    style={styles.button}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        justifyContent: 'center',
        padding: 32,
    },
    iconContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
    },
    title: {
        fontSize: 18,
        fontWeight: '600',
        textAlign: 'center',
        marginBottom: 8,
    },
    description: {
        fontSize: 14,
        textAlign: 'center',
        lineHeight: 20,
    },
    button: {
        marginTop: 16,
    },
});
