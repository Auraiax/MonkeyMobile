import { ThemeType } from '../types';

export interface ThemeColors {
    primary: string;
    primaryForeground: string;
    secondary: string;
    secondaryForeground: string;
    background: string;
    foreground: string;
    card: string;
    cardForeground: string;
    muted: string;
    mutedForeground: string;
    accent: string;
    accentForeground: string;
    destructive: string;
    destructiveForeground: string;
    border: string;
    success: string;
    warning: string;
}

export const themes: Record<ThemeType, ThemeColors> = {
    light: {
        primary: '#f59e0b',
        primaryForeground: '#ffffff',
        secondary: '#fef3c7',
        secondaryForeground: '#78350f',
        background: '#fffbeb',
        foreground: '#451a03',
        card: '#ffffff',
        cardForeground: '#451a03',
        muted: '#fef3c7',
        mutedForeground: '#92400e',
        accent: '#fde68a',
        accentForeground: '#78350f',
        destructive: '#ef4444',
        destructiveForeground: '#ffffff',
        border: '#fcd34d',
        success: '#22c55e',
        warning: '#f59e0b',
    },
    dark: {
        primary: '#f59e0b',
        primaryForeground: '#451a03',
        secondary: '#292524',
        secondaryForeground: '#fafaf9',
        background: '#1c1917',
        foreground: '#fafaf9',
        card: '#292524',
        cardForeground: '#fafaf9',
        muted: '#44403c',
        mutedForeground: '#a8a29e',
        accent: '#78350f',
        accentForeground: '#fef3c7',
        destructive: '#dc2626',
        destructiveForeground: '#fafaf9',
        border: '#44403c',
        success: '#22c55e',
        warning: '#f59e0b',
    },
    green: {
        primary: '#22c55e',
        primaryForeground: '#ffffff',
        secondary: '#dcfce7',
        secondaryForeground: '#14532d',
        background: '#f0fdf4',
        foreground: '#052e16',
        card: '#ffffff',
        cardForeground: '#052e16',
        muted: '#dcfce7',
        mutedForeground: '#166534',
        accent: '#86efac',
        accentForeground: '#14532d',
        destructive: '#ef4444',
        destructiveForeground: '#ffffff',
        border: '#86efac',
        success: '#22c55e',
        warning: '#f59e0b',
    },
    blue: {
        primary: '#3b82f6',
        primaryForeground: '#ffffff',
        secondary: '#dbeafe',
        secondaryForeground: '#1e3a8a',
        background: '#eff6ff',
        foreground: '#172554',
        card: '#ffffff',
        cardForeground: '#172554',
        muted: '#dbeafe',
        mutedForeground: '#1d4ed8',
        accent: '#93c5fd',
        accentForeground: '#1e3a8a',
        destructive: '#ef4444',
        destructiveForeground: '#ffffff',
        border: '#93c5fd',
        success: '#22c55e',
        warning: '#f59e0b',
    },
    pink: {
        primary: '#ec4899',
        primaryForeground: '#ffffff',
        secondary: '#fce7f3',
        secondaryForeground: '#831843',
        background: '#fdf2f8',
        foreground: '#500724',
        card: '#ffffff',
        cardForeground: '#500724',
        muted: '#fce7f3',
        mutedForeground: '#be185d',
        accent: '#f9a8d4',
        accentForeground: '#831843',
        destructive: '#ef4444',
        destructiveForeground: '#ffffff',
        border: '#f9a8d4',
        success: '#22c55e',
        warning: '#f59e0b',
    },
    classic: {
        primary: '#854d0e',
        primaryForeground: '#ffffff',
        secondary: '#fef9c3',
        secondaryForeground: '#713f12',
        background: '#fefce8',
        foreground: '#422006',
        card: '#ffffff',
        cardForeground: '#422006',
        muted: '#fef9c3',
        mutedForeground: '#a16207',
        accent: '#fde047',
        accentForeground: '#713f12',
        destructive: '#ef4444',
        destructiveForeground: '#ffffff',
        border: '#fde047',
        success: '#22c55e',
        warning: '#f59e0b',
    },
    lavender: {
        primary: '#8b5cf6',
        primaryForeground: '#ffffff',
        secondary: '#ede9fe',
        secondaryForeground: '#4c1d95',
        background: '#f5f3ff',
        foreground: '#2e1065',
        card: '#ffffff',
        cardForeground: '#2e1065',
        muted: '#ede9fe',
        mutedForeground: '#6d28d9',
        accent: '#c4b5fd',
        accentForeground: '#4c1d95',
        destructive: '#ef4444',
        destructiveForeground: '#ffffff',
        border: '#c4b5fd',
        success: '#22c55e',
        warning: '#f59e0b',
    },
};

export const getTheme = (themeName: ThemeType): ThemeColors => {
    return themes[themeName] || themes.light;
};
