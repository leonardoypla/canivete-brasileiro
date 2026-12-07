import { useSyncExternalStore } from 'react';

export type ResolvedAppearance = 'light' | 'dark';
export type Appearance = ResolvedAppearance | 'system';

const listeners = new Set<() => void>();
let currentAppearance: Appearance = 'system';

const prefersDark = (): boolean => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
};

const getStoredAppearance = (): Appearance => {
    if (typeof window === 'undefined') return 'system';
    return (localStorage.getItem('appearance') as Appearance) || 'system';
};

const isDarkMode = (appearance: Appearance): boolean =>
    appearance === 'dark' || (appearance === 'system' && prefersDark());

const applyTheme = (appearance: Appearance): void => {
    if (typeof document === 'undefined') return;
    const isDark = isDarkMode(appearance);
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
};

const subscribe = (callback: () => void) => {
    listeners.add(callback);
    return () => listeners.delete(callback);
};

const notify = () => listeners.forEach((l) => l());

export function initializeTheme(): void {
    if (typeof window === 'undefined') return;
    if (!localStorage.getItem('appearance')) {
        localStorage.setItem('appearance', 'system');
    }
    currentAppearance = getStoredAppearance();
    applyTheme(currentAppearance);

    window
        .matchMedia('(prefers-color-scheme: dark)')
        .addEventListener('change', () => {
            applyTheme(currentAppearance);
            notify();
        });
}

export function useAppearance() {
    const appearance = useSyncExternalStore(
        subscribe,
        () => currentAppearance,
        () => 'system' as Appearance,
    );

    const resolvedAppearance: ResolvedAppearance = isDarkMode(appearance)
        ? 'dark'
        : 'light';

    const updateAppearance = (mode: Appearance) => {
        currentAppearance = mode;
        localStorage.setItem('appearance', mode);
        applyTheme(mode);
        notify();
    };

    const toggleAppearance = () => {
        updateAppearance(resolvedAppearance === 'dark' ? 'light' : 'dark');
    };

    return {
        appearance,
        resolvedAppearance,
        updateAppearance,
        toggleAppearance,
    } as const;
}
