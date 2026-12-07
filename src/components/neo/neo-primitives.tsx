import { Check, Copy } from '@phosphor-icons/react';
import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from 'react';
import { useClipboard } from '@/hooks/use-clipboard';
import { cn } from '@/lib/utils';

type NeoButtonVariant = 'main' | 'secondary' | 'cyber' | 'card';

interface NeoButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: NeoButtonVariant;
}

const variantClasses: Record<NeoButtonVariant, string> = {
    main: 'neo-btn',
    secondary: 'neo-btn-secondary',
    cyber: 'neo-btn-cyber',
    card: 'neo-btn-card',
};

export function NeoButton({
    variant = 'main',
    className,
    children,
    ...props
}: NeoButtonProps) {
    return (
        <button className={cn(variantClasses[variant], className)} {...props}>
            {children}
        </button>
    );
}

interface NeoCardProps extends HTMLAttributes<HTMLDivElement> {
    interactive?: boolean;
    dashed?: boolean;
}

export function NeoCard({
    interactive = false,
    dashed = false,
    className,
    children,
    ...props
}: NeoCardProps) {
    return (
        <div
            className={cn(
                interactive ? 'neo-card-interactive' : 'neo-card',
                dashed && 'border-dashed opacity-90',
                className,
            )}
            {...props}
        >
            {children}
        </div>
    );
}

export type NeoBadgeTone = 'secondary' | 'main' | 'card' | 'cyan' | 'green' | 'red';

interface NeoBadgeProps extends HTMLAttributes<HTMLSpanElement> {
    tone?: NeoBadgeTone;
}

const badgeToneClasses: Record<NeoBadgeTone, string> = {
    secondary: 'bg-neo-secondary text-black',
    main: 'bg-main text-white',
    card: 'bg-neo-card text-neo-text',
    cyan: 'bg-cyber-cyan text-black',
    green: 'bg-[#4ade80] text-black',
    red: 'bg-red-600 text-white',
};

export function NeoBadge({
    tone = 'secondary',
    className,
    children,
    ...props
}: NeoBadgeProps) {
    return (
        <span
            className={cn(
                'inline-flex items-center gap-1.5 rounded-base border-[2px] border-neo-border px-2.5 py-0.5 text-xs font-bold shadow-neo-sm',
                badgeToneClasses[tone],
                className,
            )}
            {...props}
        >
            {children}
        </span>
    );
}

export function NeoSectionHeading({
    title,
    subtitle,
    index,
    rightSlot,
}: {
    title: string;
    subtitle?: string;
    index?: string;
    rightSlot?: ReactNode;
}) {
    return (
        <div className="mb-6 flex flex-col gap-3 border-b-[3px] border-neo-border pb-4 sm:mb-7 sm:flex-row sm:items-end sm:justify-between">
            <div>
                {index && (
                    <span className="mb-1.5 inline-block text-[11px] font-bold tracking-widest text-cyber-cyan uppercase">
                        [{index}]
                    </span>
                )}
                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                    <span className="text-main">&gt;</span> {title}
                </h1>
                {subtitle && (
                    <p className="mt-1 text-sm opacity-80 sm:text-base">
                        {subtitle}
                    </p>
                )}
            </div>
            {rightSlot && <div className="flex flex-wrap items-center gap-2">{rightSlot}</div>}
        </div>
    );
}

export function CopyButton({
    text,
    label = 'Copiar',
    copiedLabel = 'Copiado!',
    variant = 'card',
    className,
}: {
    text: string;
    label?: string;
    copiedLabel?: string;
    variant?: NeoButtonVariant;
    className?: string;
}) {
    const { copiedKey, copy } = useClipboard();
    const isCopied = copiedKey === 'btn';

    return (
        <NeoButton
            type="button"
            variant={isCopied ? 'cyber' : variant}
            onClick={() => void copy(text, 'btn')}
            disabled={!text}
            className={cn('h-9 px-3 text-xs', className)}
        >
            {isCopied ? (
                <>
                    <Check className="h-3.5 w-3.5" weight="bold" />
                    {copiedLabel}
                </>
            ) : (
                <>
                    <Copy className="h-3.5 w-3.5" />
                    {label}
                </>
            )}
        </NeoButton>
    );
}

export function NeoToggle({
    checked,
    onChange,
    label,
}: {
    checked: boolean;
    onChange: (next: boolean) => void;
    label: string;
}) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={checked}
            onClick={() => onChange(!checked)}
            className={cn(
                'inline-flex cursor-pointer items-center gap-2 rounded-base border-[2px] border-neo-border px-3 py-1.5 text-xs font-bold transition-colors',
                checked
                    ? 'bg-cyber-cyan text-black shadow-neo-sm'
                    : 'bg-bg text-neo-text opacity-85 hover:opacity-100',
            )}
        >
            <span
                className={cn(
                    'flex h-4 w-4 items-center justify-center rounded-[3px] border-[2px] border-neo-border',
                    checked ? 'bg-black text-cyber-cyan' : 'bg-neo-card text-transparent',
                )}
            >
                <Check className="h-3 w-3" weight="bold" />
            </span>
            {label}
        </button>
    );
}
