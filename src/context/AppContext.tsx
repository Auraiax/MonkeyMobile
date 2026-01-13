import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { addMonths } from 'date-fns';
import { supabase } from '../lib/supabase';
import type { Session } from '@supabase/supabase-js';
import {
    AppState,
    UserProfile,
    Tribe,
    Goal,
    Habit,
    Log,
    Account,
    CreditCard,
    Transaction,
    Book,
    ReadingLog,
    RecurringItem,
} from '../types';

const LAST_TRIBE_KEY = '@monkey_last_tribe';

const initialState: AppState = {
    profile: null,
    currentTribe: null,
    availableTribes: [],
    goals: [],
    habits: [],
    logs: [],
    accounts: [],
    creditCards: [],
    transactions: [],
    books: [],
    recurringItems: [],
    viewingFriendId: null,
};

interface AppContextType extends AppState {
    session: Session | null;
    isLoading: boolean;
    logout: () => Promise<void>;

    // Tribe Management
    switchTribe: (tribeId: string) => void;
    setViewingFriendId: (id: string | null) => void;
    reloadUserData: () => Promise<void>;

    // Goal Actions
    addGoal: (goal: Omit<Goal, 'id'>) => Promise<void>;
    updateGoal: (goalId: string, updates: Partial<Goal>) => Promise<void>;
    updateGoalProgress: (goalId: string, progress: number) => Promise<void>;
    deleteGoal: (goalId: string) => Promise<void>;

    // Habit Actions
    addHabit: (habit: Omit<Habit, 'id' | 'streak' | 'completedDates'>) => Promise<void>;
    updateHabit: (habitId: string, updates: Partial<Habit>) => Promise<void>;
    toggleHabit: (habitId: string, date: string, note?: string) => Promise<void>;
    deleteHabit: (habitId: string) => Promise<void>;

    // Finance Actions
    addAccount: (account: Omit<Account, 'id'>) => Promise<void>;
    deleteAccount: (id: string) => Promise<void>;
    addCreditCard: (card: Omit<CreditCard, 'id'>) => Promise<void>;
    deleteCreditCard: (id: string) => Promise<void>;
    addTransaction: (transaction: Omit<Transaction, 'id'>) => Promise<void>;
    updateTransaction: (id: string, updates: Partial<Transaction>) => Promise<void>;
    addRecurringItem: (item: Omit<RecurringItem, 'id' | 'created_at'>) => Promise<void>;
    deleteRecurringItem: (id: string) => Promise<void>;
    payCreditCardBill: (cardId: string, accountId: string, amount: number) => Promise<void>;
    syncRecurringTransactions: (year: number, month: number) => Promise<void>;
    resetFinance: () => Promise<void>;

    // Library Actions
    addBook: (book: Omit<Book, 'id' | 'tribe_id'>) => Promise<void>;
    updateBook: (bookId: string, updates: Partial<Book>) => Promise<void>;
    deleteBook: (bookId: string) => Promise<void>;
    uploadBookCover: (uri: string) => Promise<string>;
    addReadingLog: (log: Omit<ReadingLog, 'id' | 'created_at'>) => Promise<void>;

    // Profile & Tribe
    addLog: (log: Omit<Log, 'id'>) => Promise<void>;
    updateProfile: (name: string, avatarUrl?: string) => Promise<void>;
    uploadAvatar: (uri: string) => Promise<void>;
    invitePartner: (email: string) => Promise<void>;
    deleteTribe: (tribeId: string) => Promise<void>;

    // UI
    showCelebration: boolean;
    triggerCelebration: () => void;
    currentUser: UserProfile | null;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
    const [state, setState] = useState<AppState>(initialState);
    const [session, setSession] = useState<Session | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [showCelebration, setShowCelebration] = useState(false);

    // Auth Listener
    useEffect(() => {
        setIsLoading(true);
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session);
            if (!session) setIsLoading(false);
        });

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setSession(session);
            if (!session) {
                setState(initialState);
                setIsLoading(false);
            }
        });

        return () => subscription.unsubscribe();
    }, []);

    // Function to load/reload user data
    const reloadUserData = async () => {
        if (!session?.user) return;
        
        try {
            const { data: profile, error: profileError } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', session.user.id)
                .single();

            // If profile doesn't exist, it might be a new user - don't throw, just set loading false
            if (profileError) {
                console.log('Profile not found or error:', profileError);
                setIsLoading(false);
                return;
            }

            const { data: memberships, error: memberError } = await supabase
                .from('tribe_members')
                .select('*, tribes(*)')
                .eq('user_id', session.user.id);

            if (memberError) {
                console.log('Memberships error:', memberError);
                setIsLoading(false);
                return;
            }

            const tribes = memberships?.map((m: any) => m.tribes) || [];

            const preferredTribeId = await AsyncStorage.getItem(LAST_TRIBE_KEY);
            const defaultTribe = tribes.find((t: any) => t.id === preferredTribeId) || tribes[0] || null;

            setState(prev => ({
                ...prev,
                profile,
                availableTribes: tribes,
                currentTribe: defaultTribe,
            }));

            // If no tribe, stop loading (user needs to go through onboarding)
            if (!defaultTribe) {
                setIsLoading(false);
            }
        } catch (error) {
            console.error('Error loading user data:', error);
            setIsLoading(false);
        }
    };

    // Load User Profile & Tribes
    useEffect(() => {
        if (!session?.user) return;
        if (state.profile && state.profile.id === session.user.id) return;

        reloadUserData();
    }, [session, state.profile]);

    // Load Tribe Data
    useEffect(() => {
        if (!state.currentTribe) {
            if (session) setIsLoading(false);
            return;
        }

        const loadTribeData = async () => {
            setIsLoading(true);
            const tribeId = state.currentTribe!.id;

            try {
                const [
                    { data: goals },
                    { data: habits },
                    { data: accounts },
                    { data: cards },
                    { data: txs },
                    { data: books },
                    { data: tribeLogs },
                    { data: recurringItems },
                ] = await Promise.all([
                    supabase.from('goals').select('*').eq('tribe_id', tribeId),
                    supabase.from('habits').select('*').eq('tribe_id', tribeId),
                    supabase.from('accounts').select('*').eq('tribe_id', tribeId),
                    supabase.from('credit_cards').select('*').eq('tribe_id', tribeId),
                    supabase.from('transactions').select('*').eq('tribe_id', tribeId).order('date', { ascending: false }),
                    supabase.from('books').select('*').eq('tribe_id', tribeId).order('created_at', { ascending: false }),
                    supabase.from('tribe_logs').select('*').eq('tribe_id', tribeId).order('date', { ascending: false }),
                    supabase.from('recurring_items').select('*').eq('tribe_id', tribeId).order('day_of_month', { ascending: true }),
                ]);

                const { data: allHabitLogs } = await supabase
                    .from('habit_logs')
                    .select('*')
                    .in('habit_id', (habits || []).map((h: any) => h.id));

                const processedHabits = (habits || []).map((h: any) => {
                    const thisHabitLogs = (allHabitLogs || []).filter((l: any) => l.habit_id === h.id);
                    const completedDates = thisHabitLogs.map((l: any) => l.completed_at);
                    const notesMap: Record<string, string> = {};
                    thisHabitLogs.forEach((l: any) => {
                        if (l.notes) notesMap[l.completed_at] = l.notes;
                    });

                    return {
                        ...h,
                        completedDates,
                        completedWithNotes: notesMap,
                    };
                });

                setState(prev => ({
                    ...prev,
                    goals: goals || [],
                    habits: processedHabits,
                    accounts: (accounts || []).map((a: any) => ({ ...a, balance: Number(a.balance) })),
                    creditCards: (cards || []).map((c: any) => ({ ...c, limit_amount: Number(c.limit_amount) })),
                    transactions: (txs || []).map((t: any) => ({ ...t, amount: Number(t.amount) })),
                    books: books || [],
                    logs: tribeLogs || [],
                    recurringItems: (recurringItems || []).map((r: any) => ({ ...r, amount: Number(r.amount) })),
                }));
            } catch (error) {
                console.error('Error loading tribe data:', error);
            } finally {
                setIsLoading(false);
            }
        };

        loadTribeData();
    }, [state.currentTribe]);

    const switchTribe = async (tribeId: string) => {
        const tribe = state.availableTribes.find(t => t.id === tribeId);
        if (tribe) {
            setState(prev => ({ ...prev, currentTribe: tribe }));
            await AsyncStorage.setItem(LAST_TRIBE_KEY, tribeId);
        }
    };

    const setViewingFriendId = (id: string | null) => {
        setState(prev => ({ ...prev, viewingFriendId: id }));
    };

    const logout = async () => {
        await supabase.auth.signOut();
    };

    const triggerCelebration = () => {
        setShowCelebration(true);
        setTimeout(() => setShowCelebration(false), 3500);
    };

    // --- Goal Actions ---
    const addGoal = async (goal: Omit<Goal, 'id'>) => {
        if (!state.currentTribe) throw new Error('Nenhuma tribo selecionada!');

        const { data, error } = await supabase.from('goals').insert({
            ...goal,
            tribe_id: state.currentTribe.id,
        }).select().single();

        if (error) throw error;
        if (data) {
            setState(prev => ({ ...prev, goals: [...prev.goals, data] }));
        }
    };

    const updateGoal = async (goalId: string, updates: Partial<Goal>) => {
        const { error } = await supabase.from('goals').update(updates).eq('id', goalId);
        if (error) throw error;

        setState(prev => ({
            ...prev,
            goals: prev.goals.map(g => g.id === goalId ? { ...g, ...updates } : g),
        }));
    };

    const updateGoalProgress = async (goalId: string, progress: number) => {
        const status = progress === 100 ? 'completed' : progress > 0 ? 'in_progress' : 'not_started';
        const { error } = await supabase.from('goals').update({ progress, status }).eq('id', goalId);

        if (!error) {
            setState(prev => ({
                ...prev,
                goals: prev.goals.map(g => g.id === goalId ? { ...g, progress, status } : g),
            }));
        }
    };

    const deleteGoal = async (goalId: string) => {
        const { error } = await supabase.from('goals').delete().eq('id', goalId);
        if (error) throw error;

        setState(prev => ({
            ...prev,
            goals: prev.goals.filter(g => g.id !== goalId),
        }));
    };

    // --- Habit Actions ---
    const addHabit = async (habit: Omit<Habit, 'id' | 'streak' | 'completedDates'>) => {
        if (!state.currentTribe) throw new Error('No tribe selected');

        const { data, error } = await supabase.from('habits').insert({
            ...habit,
            tribe_id: state.currentTribe.id,
            streak: 0,
            completeddates: [],
        }).select().single();

        if (error) throw error;
        if (data) {
            const newHabit = {
                ...data,
                completedDates: data.completeddates || [],
                completedWithNotes: {},
            };
            setState(prev => ({ ...prev, habits: [...prev.habits, newHabit] }));
        }
    };

    const updateHabit = async (habitId: string, updates: Partial<Habit>) => {
        const { error } = await supabase.from('habits').update(updates).eq('id', habitId);
        if (error) throw error;

        setState(prev => ({
            ...prev,
            habits: prev.habits.map(h => h.id === habitId ? { ...h, ...updates } : h),
        }));
    };

    const toggleHabit = async (habitId: string, date: string, note?: string) => {
        if (!session?.user) return;

        const previousHabits = [...state.habits];
        const currentHabit = state.habits.find(h => h.id === habitId);
        if (!currentHabit) return;

        const wasCompleted = currentHabit.completedDates.includes(date);

        setState(prev => ({
            ...prev,
            habits: prev.habits.map(h => h.id === habitId ? {
                ...h,
                completedDates: wasCompleted
                    ? h.completedDates.filter(d => d !== date)
                    : [...h.completedDates, date],
                completedWithNotes: note ? { ...h.completedWithNotes, [date]: note } : h.completedWithNotes,
            } : h),
        }));

        try {
            if (wasCompleted && !note) {
                const { error } = await supabase.from('habit_logs')
                    .delete()
                    .eq('habit_id', habitId)
                    .eq('completed_at', date)
                    .eq('user_id', session.user.id);
                if (error) throw error;
            } else {
                const { error } = await supabase.from('habit_logs').upsert({
                    habit_id: habitId,
                    user_id: session.user.id,
                    completed_at: date,
                    notes: note || '',
                }, { onConflict: 'habit_id, completed_at, user_id' });
                if (error) throw error;
            }
        } catch (error) {
            console.error('Error toggling habit:', error);
            setState(prev => ({ ...prev, habits: previousHabits }));
        }
    };

    const deleteHabit = async (habitId: string) => {
        const { error } = await supabase.from('habits').delete().eq('id', habitId);
        if (error) throw error;

        setState(prev => ({
            ...prev,
            habits: prev.habits.filter(h => h.id !== habitId),
        }));
    };

    // --- Finance Actions ---
    const addAccount = async (account: Omit<Account, 'id'>) => {
        if (!state.currentTribe) return;
        const { data } = await supabase.from('accounts').insert({ ...account, tribe_id: state.currentTribe.id }).select().single();
        if (data) setState(prev => ({ ...prev, accounts: [...prev.accounts, { ...data, balance: Number(data.balance) }] }));
    };

    const deleteAccount = async (id: string) => {
        await supabase.from('accounts').delete().eq('id', id);
        setState(prev => ({ ...prev, accounts: prev.accounts.filter(a => a.id !== id) }));
    };

    const addCreditCard = async (card: Omit<CreditCard, 'id'>) => {
        if (!state.currentTribe) return;
        const { data } = await supabase.from('credit_cards').insert({ ...card, tribe_id: state.currentTribe.id }).select().single();
        if (data) setState(prev => ({ ...prev, creditCards: [...prev.creditCards, { ...data, limit_amount: Number(data.limit_amount) }] }));
    };

    const deleteCreditCard = async (id: string) => {
        await supabase.from('credit_cards').delete().eq('id', id);
        setState(prev => ({ ...prev, creditCards: prev.creditCards.filter(c => c.id !== id) }));
    };

    const addTransaction = async (tx: Omit<Transaction, 'id'>) => {
        if (!state.currentTribe) throw new Error('Nenhuma tribo selecionada!');

        let createdTransactions: Transaction[] = [];

        if (tx.card_id && tx.installments_total && tx.installments_total > 1) {
            const installmentAmount = tx.amount / tx.installments_total;
            const baseDate = new Date(tx.date);

            const installmentTransactions = Array.from({ length: tx.installments_total }).map((_, index) => {
                const date = addMonths(baseDate, index).toISOString().split('T')[0];
                return {
                    ...tx,
                    tribe_id: state.currentTribe!.id,
                    amount: installmentAmount,
                    date: date,
                    description: `${tx.description} (${index + 1}/${tx.installments_total})`,
                    installments_current: index + 1,
                    installments_total: tx.installments_total,
                };
            });

            const { data, error } = await supabase.from('transactions').insert(installmentTransactions).select();
            if (error) throw error;
            if (data) createdTransactions = data.map(t => ({ ...t, amount: Number(t.amount) }));
        } else {
            const { data: newTx, error: txError } = await supabase.from('transactions')
                .insert({ ...tx, tribe_id: state.currentTribe.id })
                .select()
                .single();
            if (txError) throw txError;
            if (newTx) createdTransactions = [{ ...newTx, amount: Number(newTx.amount) }];
        }

        let updatedAccounts = [...state.accounts];

        if (!tx.card_id && createdTransactions.length === 1) {
            const newTx = createdTransactions[0];
            if (newTx.account_id && (!newTx.status || newTx.status !== 'cancelled')) {
                const account = state.accounts.find(a => a.id === newTx.account_id);
                if (account) {
                    let newBalance = Number(account.balance);
                    if (newTx.type === 'income') newBalance += newTx.amount;
                    else if (newTx.type === 'expense' || newTx.type === 'payment') newBalance -= newTx.amount;

                    const { error: accError } = await supabase
                        .from('accounts')
                        .update({ balance: newBalance })
                        .eq('id', newTx.account_id);

                    if (!accError) {
                        updatedAccounts = updatedAccounts.map(a =>
                            a.id === newTx.account_id ? { ...a, balance: newBalance } : a
                        );
                    }
                }
            }
        }

        if (createdTransactions.length > 0) {
            setState(prev => ({
                ...prev,
                transactions: [...createdTransactions, ...prev.transactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
                accounts: updatedAccounts,
            }));
        }
    };

    const updateTransaction = async (id: string, updates: Partial<Transaction>) => {
        const { error } = await supabase.from('transactions').update(updates).eq('id', id);
        if (error) throw error;

        const originalTx = state.transactions.find(t => t.id === id);
        let updatedAccounts = state.accounts;

        if (originalTx && updates.status && originalTx.status !== updates.status && originalTx.account_id) {
            const account = state.accounts.find(a => a.id === originalTx.account_id);
            if (account) {
                let newBalance = Number(account.balance);
                const amount = Number(originalTx.amount);

                if (updates.status === 'cancelled') {
                    if (originalTx.type === 'expense') newBalance += amount;
                    else if (originalTx.type === 'income') newBalance -= amount;
                } else if (updates.status === 'paid') {
                    if (originalTx.type === 'expense') newBalance -= amount;
                    else if (originalTx.type === 'income') newBalance += amount;
                }

                const { error: accError } = await supabase
                    .from('accounts')
                    .update({ balance: newBalance })
                    .eq('id', account.id);

                if (!accError) {
                    updatedAccounts = updatedAccounts.map(a =>
                        a.id === account.id ? { ...a, balance: newBalance } : a
                    );
                }
            }
        }

        setState(prev => ({
            ...prev,
            transactions: prev.transactions.map(t => t.id === id ? { ...t, ...updates } : t),
            accounts: updatedAccounts,
        }));
    };

    const addRecurringItem = async (item: Omit<RecurringItem, 'id' | 'created_at'>) => {
        if (!state.currentTribe) return;

        const { data, error } = await supabase.from('recurring_items').insert({
            ...item,
            tribe_id: state.currentTribe.id,
        }).select().single();

        if (error) throw error;
        if (data) {
            setState(prev => ({
                ...prev,
                recurringItems: [...prev.recurringItems, { ...data, amount: Number(data.amount) }].sort((a, b) => a.day_of_month - b.day_of_month),
            }));
        }
    };

    const deleteRecurringItem = async (id: string) => {
        const { error } = await supabase.from('recurring_items').delete().eq('id', id);
        if (error) throw error;
        setState(prev => ({ ...prev, recurringItems: prev.recurringItems.filter(i => i.id !== id) }));
    };

    const payCreditCardBill = async (cardId: string, accountId: string, amount: number) => {
        if (!state.currentTribe) throw new Error('No tribe selected');

        const description = `Pagamento Fatura ${state.creditCards.find(c => c.id === cardId)?.name || 'Cartão'}`;
        await addTransaction({
            tribe_id: state.currentTribe.id,
            description,
            amount,
            date: new Date().toISOString(),
            type: 'expense',
            category: 'Finance',
            account_id: accountId,
        });

        const { data: cardTx, error: cardTxError } = await supabase.from('transactions')
            .insert({
                tribe_id: state.currentTribe.id,
                description: 'Pagamento Recebido',
                amount,
                date: new Date().toISOString(),
                type: 'payment',
                category: 'Finance',
                card_id: cardId,
            })
            .select()
            .single();

        if (cardTxError) throw cardTxError;
        if (cardTx) {
            setState(prev => ({
                ...prev,
                transactions: [{ ...cardTx, amount: Number(cardTx.amount) }, ...prev.transactions],
            }));
        }
    };

    const syncRecurringTransactions = async (year: number, month: number) => {
        if (!state.currentTribe) return;

        const now = new Date();
        const currentDay = now.getDate();

        const existingRecurringIds = new Set(
            state.transactions
                .filter(t => {
                    const d = new Date(t.date);
                    return d.getFullYear() === year && d.getMonth() === month && t.recurring_item_id;
                })
                .map(t => t.recurring_item_id)
        );

        const newTransactions: any[] = [];

        for (const item of state.recurringItems) {
            if (existingRecurringIds.has(item.id)) continue;

            let shouldCreate = false;

            if (year < now.getFullYear()) {
                shouldCreate = true;
            } else if (year === now.getFullYear()) {
                if (month < now.getMonth()) {
                    shouldCreate = true;
                } else if (month === now.getMonth()) {
                    if (item.day_of_month <= currentDay) {
                        shouldCreate = true;
                    }
                }
            }

            if (shouldCreate) {
                const daysInMonth = new Date(year, month + 1, 0).getDate();
                const realDay = Math.min(item.day_of_month, daysInMonth);
                const dueDate = new Date(year, month, realDay);
                const dateStr = dueDate.toISOString().split('T')[0];

                newTransactions.push({
                    tribe_id: state.currentTribe.id,
                    description: item.title,
                    amount: item.amount,
                    type: item.type,
                    date: dateStr,
                    category: item.category || 'Fixed',
                    account_id: item.payment_method === 'account' ? item.target_id : undefined,
                    card_id: item.payment_method === 'credit_card' ? item.target_id : undefined,
                    recurring_item_id: item.id,
                    status: 'paid',
                });
            }
        }

        if (newTransactions.length > 0) {
            const { data, error } = await supabase.from('transactions').insert(newTransactions).select();
            if (!error && data) {
                setState(prev => {
                    let updatedAccounts = [...prev.accounts];

                    data.forEach((tx: any) => {
                        if (tx.account_id) {
                            updatedAccounts = updatedAccounts.map(acc => {
                                if (acc.id === tx.account_id) {
                                    const amount = Number(tx.amount);
                                    let newBalance = Number(acc.balance);
                                    if (tx.type === 'income') newBalance += amount;
                                    else newBalance -= amount;
                                    return { ...acc, balance: newBalance };
                                }
                                return acc;
                            });
                        }
                    });

                    return {
                        ...prev,
                        transactions: [...data.map((t: any) => ({ ...t, amount: Number(t.amount) })), ...prev.transactions],
                        accounts: updatedAccounts,
                    };
                });
            }
        }
    };

    const resetFinance = async () => {
        if (!state.currentTribe || !session?.user) return;
        const tribeId = state.currentTribe.id;

        try {
            setIsLoading(true);

            await supabase.from('transactions').delete().eq('tribe_id', tribeId);
            await supabase.from('recurring_items').delete().eq('tribe_id', tribeId);
            await supabase.from('goals').delete().eq('tribe_id', tribeId);
            await supabase.from('credit_cards').delete().eq('tribe_id', tribeId);
            await supabase.from('accounts').delete().eq('tribe_id', tribeId);

            setState(prev => ({
                ...prev,
                transactions: [],
                recurringItems: [],
                goals: [],
                creditCards: [],
                accounts: [],
            }));
        } catch (error) {
            console.error('Error resetting finance:', error);
            throw error;
        } finally {
            setIsLoading(false);
        }
    };

    // --- Library Actions ---
    const addBook = async (book: Omit<Book, 'id' | 'tribe_id'>) => {
        if (!state.currentTribe) throw new Error('No tribe selected');

        const { data, error } = await supabase.from('books').insert({
            ...book,
            tribe_id: state.currentTribe.id,
        }).select().single();

        if (error) throw error;
        if (data) {
            setState(prev => ({ ...prev, books: [data, ...prev.books] }));
        }
    };

    const updateBook = async (bookId: string, updates: Partial<Book>) => {
        const { error } = await supabase.from('books').update(updates).eq('id', bookId);
        if (error) throw error;

        setState(prev => ({
            ...prev,
            books: prev.books.map(b => b.id === bookId ? { ...b, ...updates } : b),
        }));
    };

    const deleteBook = async (bookId: string) => {
        const { error } = await supabase.from('books').delete().eq('id', bookId);
        if (error) throw error;

        setState(prev => ({
            ...prev,
            books: prev.books.filter(b => b.id !== bookId),
        }));
    };

    const uploadBookCover = async (uri: string): Promise<string> => {
        if (!session?.user) throw new Error('User not authenticated');

        const fileExt = uri.split('.').pop()?.toLowerCase() || 'jpg';
        const fileName = `book-covers/${Date.now()}-${Math.random().toString(36).slice(2)}.${fileExt}`;
        const contentType = `image/${fileExt === 'jpg' ? 'jpeg' : fileExt}`;

        try {
            // Import FileSystem and base64 decoder
            const FileSystem = require('expo-file-system');
            const { decode } = require('base64-arraybuffer');
            
            // Read file as base64 (using string 'base64' instead of EncodingType)
            const base64 = await FileSystem.readAsStringAsync(uri, {
                encoding: 'base64',
            });

            // Decode base64 to ArrayBuffer
            const arrayBuffer = decode(base64);

            const { error: uploadError } = await supabase.storage
                .from('avatars')
                .upload(fileName, arrayBuffer, {
                    contentType,
                    upsert: true,
                });

            if (uploadError) throw uploadError;

            const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(fileName);
            return publicUrl;
        } catch (error) {
            console.error('Upload error:', error);
            throw error;
        }
    };

    const addReadingLog = async (log: Omit<ReadingLog, 'id' | 'created_at'>) => {
        const { error } = await supabase.from('reading_logs').insert(log);
        if (error) throw error;
    };

    // --- Profile & Tribe Actions ---
    const addLog = async (log: Omit<Log, 'id'>) => {
        if (!state.currentTribe || !session?.user) throw new Error('No tribe or user');

        const { data, error } = await supabase.from('tribe_logs').insert({
            ...log,
            tribe_id: state.currentTribe.id,
            user_id: session.user.id,
        }).select().single();

        if (error) throw error;
        if (data) {
            setState(prev => ({ ...prev, logs: [data, ...prev.logs] }));
        }
    };

    const updateProfile = async (name: string, avatarUrl?: string) => {
        if (!session?.user) return;

        const updates: any = { full_name: name };
        if (avatarUrl) updates.avatar_url = avatarUrl;

        const { error } = await supabase.from('profiles').update(updates).eq('id', session.user.id);
        if (error) throw error;

        setState(prev => ({
            ...prev,
            profile: prev.profile ? { ...prev.profile, full_name: name, ...(avatarUrl ? { avatar_url: avatarUrl } : {}) } : null,
        }));
    };

    const uploadAvatar = async (uri: string) => {
        if (!session?.user) return;

        const fileExt = uri.split('.').pop()?.toLowerCase() || 'jpg';
        const fileName = `${session.user.id}-${Date.now()}.${fileExt}`;
        const contentType = `image/${fileExt === 'jpg' ? 'jpeg' : fileExt}`;

        try {
            // Import FileSystem and base64 decoder
            const FileSystem = require('expo-file-system');
            const { decode } = require('base64-arraybuffer');
            
            // Read file as base64
            const base64 = await FileSystem.readAsStringAsync(uri, {
                encoding: 'base64',
            });

            // Decode base64 to ArrayBuffer
            const arrayBuffer = decode(base64);

            const { error: uploadError } = await supabase.storage
                .from('avatars')
                .upload(fileName, arrayBuffer, {
                    contentType,
                    upsert: true,
                });

            if (uploadError) throw uploadError;

            const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(fileName);
            await updateProfile(state.profile?.full_name || '', publicUrl);
        } catch (error) {
            console.error('Avatar upload error:', error);
            throw error;
        }
    };

    const invitePartner = async (email: string) => {
        if (!state.currentTribe) throw new Error('No tribe selected');

        const { error } = await supabase.from('tribe_invites').insert({
            tribe_id: state.currentTribe.id,
            email,
            status: 'pending',
        });

        if (error) throw error;
    };

    const deleteTribe = async (tribeId: string) => {
        const { error } = await supabase.from('tribes').delete().eq('id', tribeId);
        if (error) throw error;

        setState(prev => {
            const newTribes = prev.availableTribes.filter(t => t.id !== tribeId);
            const newCurrent = prev.currentTribe?.id === tribeId ? (newTribes[0] || null) : prev.currentTribe;
            return {
                ...prev,
                availableTribes: newTribes,
                currentTribe: newCurrent,
            };
        });
    };

    return (
        <AppContext.Provider value={{
            ...state,
            currentUser: state.profile,
            session,
            isLoading,
            logout,
            switchTribe,
            setViewingFriendId,
            reloadUserData,
            addGoal,
            updateGoal,
            updateGoalProgress,
            deleteGoal,
            addHabit,
            updateHabit,
            toggleHabit,
            deleteHabit,
            addAccount,
            deleteAccount,
            addCreditCard,
            deleteCreditCard,
            addTransaction,
            updateTransaction,
            addRecurringItem,
            deleteRecurringItem,
            payCreditCardBill,
            syncRecurringTransactions,
            resetFinance,
            addBook,
            updateBook,
            deleteBook,
            uploadBookCover,
            addReadingLog,
            addLog,
            updateProfile,
            uploadAvatar,
            invitePartner,
            deleteTribe,
            showCelebration,
            triggerCelebration,
        }}>
            {children}
        </AppContext.Provider>
    );
}

export function useApp() {
    const context = useContext(AppContext);
    if (context === undefined) {
        throw new Error('useApp must be used within an AppProvider');
    }
    return context;
}
