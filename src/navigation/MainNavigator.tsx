import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
    LayoutDashboard,
    Target,
    Calendar,
    Wallet,
    BookOpen,
    User,
} from 'lucide-react-native';
import { useTheme } from '../theme/ThemeContext';
import { DashboardScreen } from '../screens/dashboard/DashboardScreen';
import { GoalsScreen } from '../screens/goals/GoalsScreen';
import { HabitsScreen } from '../screens/habits/HabitsScreen';
import { FinanceScreen } from '../screens/finance/FinanceScreen';
import { LibraryScreen } from '../screens/library/LibraryScreen';
import { ProfileScreen } from '../screens/profile/ProfileScreen';
import { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

export function MainNavigator() {
    const { colors } = useTheme();
    const insets = useSafeAreaInsets();

    return (
        <Tab.Navigator
            screenOptions={{
                headerStyle: {
                    backgroundColor: colors.card,
                    elevation: 0,
                    shadowOpacity: 0,
                    borderBottomWidth: 1,
                    borderBottomColor: colors.border,
                },
                headerTitleStyle: {
                    color: colors.foreground,
                    fontWeight: '600',
                },
                tabBarStyle: {
                    backgroundColor: colors.card,
                    borderTopColor: colors.border,
                    borderTopWidth: 1,
                    paddingTop: 8,
                    paddingBottom: Math.max(insets.bottom, 10),
                    height: 60 + Math.max(insets.bottom, 10),
                },
                tabBarActiveTintColor: colors.primary,
                tabBarInactiveTintColor: colors.mutedForeground,
                tabBarLabelStyle: {
                    fontSize: 10,
                    fontWeight: '500',
                    marginTop: 2,
                },
                tabBarIconStyle: {
                    marginTop: 4,
                },
            }}
        >
            <Tab.Screen
                name="Dashboard"
                component={DashboardScreen}
                options={{
                    title: 'Início',
                    tabBarIcon: ({ color }) => (
                        <LayoutDashboard size={22} color={color} strokeWidth={1.8} />
                    ),
                }}
            />
            <Tab.Screen
                name="Goals"
                component={GoalsScreen}
                options={{
                    title: 'Metas',
                    tabBarIcon: ({ color }) => (
                        <Target size={22} color={color} strokeWidth={1.8} />
                    ),
                }}
            />
            <Tab.Screen
                name="Habits"
                component={HabitsScreen}
                options={{
                    title: 'Hábitos',
                    tabBarIcon: ({ color }) => (
                        <Calendar size={22} color={color} strokeWidth={1.8} />
                    ),
                }}
            />
            <Tab.Screen
                name="Finance"
                component={FinanceScreen}
                options={{
                    title: 'Finanças',
                    tabBarIcon: ({ color }) => (
                        <Wallet size={22} color={color} strokeWidth={1.8} />
                    ),
                }}
            />
            <Tab.Screen
                name="Library"
                component={LibraryScreen}
                options={{
                    title: 'Biblioteca',
                    tabBarIcon: ({ color }) => (
                        <BookOpen size={22} color={color} strokeWidth={1.8} />
                    ),
                }}
            />
            <Tab.Screen
                name="Profile"
                component={ProfileScreen}
                options={{
                    title: 'Perfil',
                    tabBarIcon: ({ color }) => (
                        <User size={22} color={color} strokeWidth={1.8} />
                    ),
                }}
            />
        </Tab.Navigator>
    );
}
