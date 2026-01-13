import React, { useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { useApp } from '../context/AppContext';
import { LoginScreen } from '../screens/auth/LoginScreen';
import { RegisterScreen } from '../screens/auth/RegisterScreen';
import { OnboardingScreen } from '../screens/auth/OnboardingScreen';
import { MainNavigator } from './MainNavigator';
import { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
    const { colors } = useTheme();
    const { session, isLoading, currentTribe } = useApp();
    const [isLogin, setIsLogin] = useState(true);

    if (isLoading) {
        return (
            <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
                <ActivityIndicator size="large" color={colors.primary} />
            </View>
        );
    }

    return (
        <NavigationContainer
            theme={{
                dark: false,
                colors: {
                    primary: colors.primary,
                    background: colors.background,
                    card: colors.card,
                    text: colors.foreground,
                    border: colors.border,
                    notification: colors.primary,
                },
                fonts: {
                    regular: { fontFamily: 'System', fontWeight: '400' },
                    medium: { fontFamily: 'System', fontWeight: '500' },
                    bold: { fontFamily: 'System', fontWeight: '700' },
                    heavy: { fontFamily: 'System', fontWeight: '900' },
                },
            }}
        >
            <Stack.Navigator screenOptions={{ headerShown: false }}>
                {!session ? (
                    // Auth Flow
                    <Stack.Screen name="Auth">
                        {() =>
                            isLogin ? (
                                <LoginScreen onSwitchToRegister={() => setIsLogin(false)} />
                            ) : (
                                <RegisterScreen onSwitchToLogin={() => setIsLogin(true)} />
                            )
                        }
                    </Stack.Screen>
                ) : !currentTribe ? (
                    // Onboarding Flow
                    <Stack.Screen name="Onboarding" component={OnboardingScreen} />
                ) : (
                    // Main App
                    <Stack.Screen name="Main" component={MainNavigator} />
                )}
            </Stack.Navigator>
        </NavigationContainer>
    );
}

const styles = StyleSheet.create({
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
});
