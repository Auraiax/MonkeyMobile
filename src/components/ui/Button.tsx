import React from 'react';
import {
    TouchableOpacity,
    Text,
    StyleSheet,
    ActivityIndicator,
    ViewStyle,
    TextStyle,
} from 'react-native';
import { useTheme } from '../../theme/ThemeContext';

interface ButtonProps {
    title: string;
    onPress: () => void;
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive';
    size?: 'sm' | 'md' | 'lg';
    disabled?: boolean;
    loading?: boolean;
    style?: ViewStyle;
    textStyle?: TextStyle;
    icon?: React.ReactNode;
}

export function Button({
    title,
    onPress,
    variant = 'primary',
    size = 'md',
    disabled = false,
    loading = false,
    style,
    textStyle,
    icon,
}: ButtonProps) {
    const { colors } = useTheme();

    const getButtonStyle = (): ViewStyle => {
        const baseStyle: ViewStyle = {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 12,
            gap: 8,
        };

        // Size
        switch (size) {
            case 'sm':
                baseStyle.paddingVertical = 8;
                baseStyle.paddingHorizontal = 12;
                break;
            case 'lg':
                baseStyle.paddingVertical = 16;
                baseStyle.paddingHorizontal = 24;
                break;
            default:
                baseStyle.paddingVertical = 12;
                baseStyle.paddingHorizontal = 16;
        }

        // Variant
        switch (variant) {
            case 'primary':
                baseStyle.backgroundColor = colors.primary;
                break;
            case 'secondary':
                baseStyle.backgroundColor = colors.secondary;
                break;
            case 'outline':
                baseStyle.backgroundColor = 'transparent';
                baseStyle.borderWidth = 1;
                baseStyle.borderColor = colors.border;
                break;
            case 'ghost':
                baseStyle.backgroundColor = 'transparent';
                break;
            case 'destructive':
                baseStyle.backgroundColor = colors.destructive;
                break;
        }

        if (disabled) {
            baseStyle.opacity = 0.5;
        }

        return baseStyle;
    };

    const getTextStyle = (): TextStyle => {
        const baseStyle: TextStyle = {
            fontWeight: '600',
        };

        // Size
        switch (size) {
            case 'sm':
                baseStyle.fontSize = 14;
                break;
            case 'lg':
                baseStyle.fontSize = 18;
                break;
            default:
                baseStyle.fontSize = 16;
        }

        // Variant
        switch (variant) {
            case 'primary':
                baseStyle.color = colors.primaryForeground;
                break;
            case 'secondary':
                baseStyle.color = colors.secondaryForeground;
                break;
            case 'outline':
            case 'ghost':
                baseStyle.color = colors.foreground;
                break;
            case 'destructive':
                baseStyle.color = colors.destructiveForeground;
                break;
        }

        return baseStyle;
    };

    return (
        <TouchableOpacity
            style={[getButtonStyle(), style]}
            onPress={onPress}
            disabled={disabled || loading}
            activeOpacity={0.7}
        >
            {loading ? (
                <ActivityIndicator
                    size="small"
                    color={variant === 'primary' ? colors.primaryForeground : colors.foreground}
                />
            ) : (
                <>
                    {icon}
                    <Text style={[getTextStyle(), textStyle]}>{title}</Text>
                </>
            )}
        </TouchableOpacity>
    );
}
