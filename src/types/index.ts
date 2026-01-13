export type CategoryType = 'health' | 'spiritual' | 'business' | 'relationship' | 'finance' | 'personal';

export type ThemeType = 'light' | 'dark' | 'green' | 'blue' | 'pink' | 'classic' | 'lavender';

export interface UserProfile {
    id: string;
    email: string;
    full_name: string;
    avatar_url?: string;
    theme?: ThemeType;
}

export interface Tribe {
    id: string;
    name: string;
    created_by: string;
    members: UserProfile[];
}

export interface Goal {
    id: string;
    tribe_id: string;
    title: string;
    category: CategoryType;
    type: 'onetime' | 'recurring';
    deadline?: string;
    responsible_id: string | null;
    status: 'not_started' | 'in_progress' | 'completed';
    progress: number;
    is_public?: boolean;
    milestones?: { id: string; title: string; completed: boolean }[];
    difficulty?: 'chimp' | 'gorilla' | 'silverback';
    motivation_why?: string;
    reward_prize?: string;
}

export interface Habit {
    id: string;
    tribe_id: string;
    title: string;
    frequency: 'daily' | 'weekly' | { type: 'specific_days'; days: number[] };
    responsible_id: string | null;
    streak: number;
    completedDates: string[];
    completedWithNotes?: Record<string, string>;
    is_public?: boolean;
}

export interface Log {
    id: string;
    date: string;
    message: string;
}

export interface Account {
    id: string;
    tribe_id: string;
    name: string;
    type: 'checking' | 'investment' | 'cash' | 'savings';
    balance: number;
}

export interface CreditCard {
    id: string;
    tribe_id: string;
    name: string;
    limit_amount: number;
    closing_day?: number;
    due_day?: number;
}

export interface Transaction {
    id: string;
    tribe_id: string;
    description: string;
    amount: number;
    date: string;
    type: 'income' | 'expense' | 'payment';
    category: string;
    account_id?: string;
    card_id?: string;
    installments_current?: number;
    installments_total?: number;
    recurring_item_id?: string;
    status?: 'paid' | 'pending' | 'cancelled';
}

export interface RecurringItem {
    id: string;
    tribe_id: string;
    title: string;
    amount: number;
    type: 'income' | 'expense';
    day_of_month: number;
    category?: string;
    payment_method?: 'account' | 'credit_card';
    target_id?: string;
    created_at?: string;
}

export interface Book {
    id: string;
    tribe_id: string;
    title: string;
    author: string;
    cover_url?: string;
    status: 'reading' | 'completed' | 'want_to_read';
    start_date?: string;
    end_date?: string;
    final_learning?: string;
    pages_total: number;
    pages_read: number;
    rating?: number;
}

export interface ReadingLog {
    id: string;
    book_id: string;
    user_id: string;
    date: string;
    notes: string;
    pages_read_session?: number;
    created_at: string;
}

export interface TribeInvite {
    id: string;
    tribe_id: string;
    email: string;
    status: 'pending' | 'accepted' | 'rejected';
    created_at: string;
}

export interface AppState {
    profile: UserProfile | null;
    currentTribe: Tribe | null;
    availableTribes: Tribe[];
    goals: Goal[];
    habits: Habit[];
    logs: Log[];
    accounts: Account[];
    creditCards: CreditCard[];
    transactions: Transaction[];
    recurringItems: RecurringItem[];
    books: Book[];
    viewingFriendId: string | null;
}
