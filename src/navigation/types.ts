import { NavigatorScreenParams } from '@react-navigation/native';

export type RootStackParamList = {
    Auth: undefined;
    Onboarding: undefined;
    Main: NavigatorScreenParams<MainTabParamList>;
};

export type MainTabParamList = {
    Dashboard: undefined;
    Goals: undefined;
    Habits: undefined;
    Finance: undefined;
    Library: undefined;
    Profile: undefined;
};

export type AuthStackParamList = {
    Login: undefined;
    Register: undefined;
};

export type GoalStackParamList = {
    GoalList: undefined;
    AddGoal: { goalId?: string };
    GoalDetail: { goalId: string };
};

export type HabitStackParamList = {
    HabitList: undefined;
    AddHabit: { habitId?: string };
    DailyChecklist: { date: string };
};

export type FinanceStackParamList = {
    FinanceHome: undefined;
    AddAccount: undefined;
    AddCard: undefined;
    AddTransaction: undefined;
    FixedCosts: undefined;
    PayCard: { cardId: string };
};

export type LibraryStackParamList = {
    LibraryHome: undefined;
    AddBook: { bookId?: string };
    BookDetail: { bookId: string };
};

export type ProfileStackParamList = {
    ProfileHome: undefined;
    FriendProfile: { friendId: string };
    ThemeSelector: undefined;
};
