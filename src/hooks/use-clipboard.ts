import { useCallback, useState } from 'react';

export function useClipboard(timeout = 1800) {
    const [copiedKey, setCopiedKey] = useState<string | null>(null);

    const copy = useCallback(
        async (text: string, key = 'default') => {
            try {
                await navigator.clipboard.writeText(text);
                setCopiedKey(key);
                window.setTimeout(() => {
                    setCopiedKey((current) =>
                        current === key ? null : current,
                    );
                }, timeout);
                return true;
            } catch {
                return false;
            }
        },
        [timeout],
    );

    return { copiedKey, copy } as const;
}
