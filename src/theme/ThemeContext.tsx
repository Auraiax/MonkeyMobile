import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeType } from '../types';
import { ThemeColors, getTheme } from './colors';

interface ThemeContextType {
    theme: ThemeType;
    colors: ThemeColors;
    setTheme: (theme: ThemeType) => void;
    isDark: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const THEME_STORAGE_KEY = '@monkey_theme';

export function ThemeProvider({ children }: { children: ReactNode }) {
    const [theme, setThemeState] = useState<ThemeType>('light');

    useEffect(() => {
        loadTheme();
    }, []);

    const loadTheme = async () => {
        try {
            const savedTheme = await AsyncStorage.getItem(THEME_STORAGE_KEY);
            if (savedTheme && isValidTheme(savedTheme)) {
                setThemeState(savedTheme as ThemeType);
            }
        } catch (error) {
            console.error('Error loading theme:', error);
        }
    };

    const isValidTheme = (value: string): value is ThemeType => {
        return ['light', 'dark', 'green', 'blue', 'pink', 'classic', 'lavender'].includes(value);
    };

    const setTheme = async (newTheme: ThemeType) => {
        try {
            await AsyncStorage.setItem(THEME_STORAGE_KEY, newTheme);
            setThemeState(newTheme);
        } catch (error) {
            console.error('Error saving theme:', error);
        }
    };

    const colors = getTheme(theme);
    const isDark = theme === 'dark';

    return (
        <ThemeContext.Provider value={{ theme, colors, setTheme, isDark }}>
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    const context = useContext(ThemeContext);
    if (context === undefined) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
}
