import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';

interface ProgressBarProps {
    value: number;
    max?: number;
    height?: number;
    color?: string;
    backgroundColor?: string;
    style?: ViewStyle;
}

export function ProgressBar({
    value,
    max = 100,
    height = 8,
    color,
    backgroundColor,
    style,
}: ProgressBarProps) {
    const { colors } = useTheme();
    const percentage = Math.min(Math.max((value / max) * 100, 0), 100);

    return (
        <View
            style={[
                styles.container,
                {
                    height,
                    backgroundColor: backgroundColor || colors.muted,
                },
                style,
            ]}
        >
            <View
                style={[
                    styles.progress,
                    {
                        width: `${percentage}%`,
                        backgroundColor: color || colors.primary,
                    },
                ]}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        borderRadius: 999,
        overflow: 'hidden',
    },
    progress: {
        height: '100%',
        borderRadius: 999,
    },
});
