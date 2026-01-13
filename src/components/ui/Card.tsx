import React, { ReactNode } from 'react';
import { View, Text, StyleSheet, ViewStyle, TextStyle, StyleProp } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';

interface CardProps {
    children: ReactNode;
    style?: StyleProp<ViewStyle>;
}

export function Card({ children, style }: CardProps) {
    const { colors } = useTheme();

    return (
        <View
            style={[
                styles.card,
                {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                },
                style,
            ]}
        >
            {children}
        </View>
    );
}

interface CardHeaderProps {
    children: ReactNode;
    style?: StyleProp<ViewStyle>;
}

export function CardHeader({ children, style }: CardHeaderProps) {
    return <View style={[styles.header, style]}>{children}</View>;
}

interface CardTitleProps {
    children: ReactNode;
    style?: TextStyle;
}

export function CardTitle({ children, style }: CardTitleProps) {
    const { colors } = useTheme();

    return (
        <Text
            style={[
                styles.title,
                { color: colors.cardForeground },
                style,
            ]}
        >
            {children}
        </Text>
    );
}

interface CardContentProps {
    children: ReactNode;
    style?: StyleProp<ViewStyle>;
}

export function CardContent({ children, style }: CardContentProps) {
    return <View style={[styles.content, style]}>{children}</View>;
}

const styles = StyleSheet.create({
    card: {
        borderRadius: 16,
        borderWidth: 1,
        overflow: 'hidden',
    },
    header: {
        padding: 16,
        paddingBottom: 8,
    },
    title: {
        fontSize: 18,
        fontWeight: '600',
    },
    content: {
        padding: 16,
        paddingTop: 8,
    },
});
