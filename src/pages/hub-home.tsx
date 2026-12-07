import {
    ArrowUpRight,
    Check,
    CheckCircle,
    PaperPlaneTilt,
} from '@phosphor-icons/react';
import type { FormEvent } from 'react';
import { useState } from 'react';
import { NeoButton, NeoCard } from '@/components/neo/neo-primitives';
import {
    CATEGORY_MAP,
    TOOL_CATEGORIES,
    type ToolDefinition,
    TOOLS_REGISTRY,
} from '@/data/tools-registry';
import { cn } from '@/lib/utils';

// TODO: Quando cadastrar seu e-mail oficial, preencha abaixo (ex: 'contato@ypla.dev')
// ou substitua o submit pelo seu endpoint de formulário / API.
const SUGGESTION_EMAIL = '';

export function HubHome({
    onSelectTool,
}: {
    onSelectTool: (toolId: string) => void;
}) {
    const [name, setName] = useState('');
    const [anonymous, setAnonymous] = useState(false);
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [submitted, setSubmitted] = useState(false);

    const handleSuggestionSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (!email.trim() || !message.trim()) return;
        if (!anonymous && !name.trim()) return;

        const senderLabel = anonymous ? 'Anônimo' : name.trim();
        const subject = `[Canivete BR] Sugestão de ${senderLabel}`;
        const body = [
            `De: ${senderLabel}`,
            `E-mail: ${email.trim()}`,
            '',
            'Sugestão:',
            message.trim(),
        ].join('\n');

        if (SUGGESTION_EMAIL) {
            window.location.href = `mailto:${SUGGESTION_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        }

        setSubmitted(true);
        setName('');
        setAnonymous(false);
        setEmail('');
        setMessage('');
    };

    const renderToolTile = (tool: ToolDefinition) => {
        const Icon = tool.icon;
        const cat = CATEGORY_MAP[tool.category];

        return (
            <button
                key={tool.id}
                type="button"
                onClick={() => onSelectTool(tool.id)}
                className="neo-card-interactive group flex min-h-[148px] w-full cursor-pointer flex-col justify-between p-5 text-left"
            >
                <div className="flex items-start justify-between gap-3">
                    <span
                        className={cn(
                            'flex h-12 w-12 shrink-0 items-center justify-center rounded-base border-[3px] border-neo-border shadow-neo-sm transition-transform duration-150 group-hover:-translate-y-0.5',
                            cat.accentClass,
                        )}
                    >
                        <Icon className="h-6 w-6" />
                    </span>

                    <ArrowUpRight
                        className="h-5 w-5 shrink-0 text-main opacity-60 transition-all duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                        weight="bold"
                    />
                </div>

                <div className="space-y-1 pt-4">
                    <h3 className="text-base leading-snug font-bold">
                        {tool.shortName}
                    </h3>
                    <p className="text-xs leading-snug opacity-70">
                        {tool.tagline}
                    </p>
                </div>
            </button>
        );
    };

    return (
        <div className="space-y-10">
            {TOOL_CATEGORIES.map((category) => {
                const tools = TOOLS_REGISTRY.filter(
                    (t) => t.category === category.id,
                );
                return (
                    <section key={category.id} className="space-y-4">
                        <h2 className="border-b-[3px] border-neo-border pb-2 text-lg font-bold sm:text-xl">
                            <span className="text-main">&gt;</span>{' '}
                            {category.label}
                        </h2>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                            {tools.map(renderToolTile)}
                        </div>
                    </section>
                );
            })}

            {/* Seção de Sugestão de Utilitário */}
            <section className="space-y-4 pt-2">
                <h2 className="border-b-[3px] border-neo-border pb-2 text-lg font-bold sm:text-xl">
                    <span className="text-main">&gt;</span> Sente falta de algum
                    utilitário?
                </h2>

                <NeoCard className="p-5 sm:p-6">
                    {submitted ? (
                        <div className="flex flex-col items-start justify-between gap-4 rounded-base border-[3px] border-neo-border bg-[#4ade80] p-5 text-black shadow-neo-sm sm:flex-row sm:items-center">
                            <div className="flex items-start gap-3">
                                <CheckCircle className="mt-0.5 h-6 w-6 shrink-0" />
                                <div>
                                    <p className="text-sm font-bold">
                                        Sugestão recebida!
                                    </p>
                                    <p className="mt-0.5 text-xs opacity-85">
                                        {SUGGESTION_EMAIL
                                            ? 'Abrimos seu cliente de e-mail com a sugestão preenchida.'
                                            : 'Estrutura pronta — assim que o e-mail oficial for cadastrado, o envio será automático.'}
                                    </p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSubmitted(false)}
                                className="neo-btn-card h-9 shrink-0 px-3 text-xs"
                            >
                                Enviar outra
                            </button>
                        </div>
                    ) : (
                        <form
                            onSubmit={handleSuggestionSubmit}
                            className="space-y-4"
                        >
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between gap-2">
                                        <label
                                            htmlFor="sug-name"
                                            className="text-xs font-bold"
                                        >
                                            Nome ou apelido{' '}
                                            {!anonymous && (
                                                <span className="text-main">
                                                    *
                                                </span>
                                            )}
                                        </label>

                                        <button
                                            type="button"
                                            role="checkbox"
                                            aria-checked={anonymous}
                                            onClick={() =>
                                                setAnonymous((prev) => !prev)
                                            }
                                            className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-bold opacity-85 transition-opacity hover:opacity-100"
                                        >
                                            <span
                                                className={cn(
                                                    'flex h-4 w-4 items-center justify-center rounded-[3px] border-[2px] border-neo-border transition-colors',
                                                    anonymous
                                                        ? 'bg-neo-secondary text-black'
                                                        : 'bg-bg text-transparent',
                                                )}
                                            >
                                                <Check
                                                    className="h-3 w-3"
                                                    weight="bold"
                                                />
                                            </span>
                                            Enviar como anônimo
                                        </button>
                                    </div>

                                    <input
                                        id="sug-name"
                                        type="text"
                                        required={!anonymous}
                                        disabled={anonymous}
                                        value={anonymous ? '' : name}
                                        onChange={(e) =>
                                            setName(e.target.value)
                                        }
                                        placeholder={
                                            anonymous
                                                ? 'Anônimo'
                                                : 'Seu nome ou apelido'
                                        }
                                        className={cn(
                                            'neo-input font-bold',
                                            anonymous &&
                                                'cursor-not-allowed opacity-50',
                                        )}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label
                                        htmlFor="sug-email"
                                        className="block text-xs font-bold"
                                    >
                                        Seu e-mail{' '}
                                        <span className="text-main">*</span>
                                    </label>
                                    <input
                                        id="sug-email"
                                        type="email"
                                        required
                                        value={email}
                                        onChange={(e) =>
                                            setEmail(e.target.value)
                                        }
                                        placeholder="voce@exemplo.com"
                                        className="neo-input font-bold"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label
                                    htmlFor="sug-message"
                                    className="block text-xs font-bold"
                                >
                                    Qual ferramenta você gostaria?{' '}
                                    <span className="text-main">*</span>
                                </label>
                                <textarea
                                    id="sug-message"
                                    rows={3}
                                    required
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                    placeholder="Conte qual utilitário está faltando e como ele te ajudaria no dia a dia..."
                                    className="neo-textarea"
                                />
                            </div>

                            <div className="flex justify-end">
                                <NeoButton
                                    type="submit"
                                    className="h-10 px-5 text-xs sm:text-sm"
                                >
                                    <PaperPlaneTilt className="h-4 w-4" />
                                    Enviar sugestão
                                </NeoButton>
                            </div>
                        </form>
                    )}
                </NeoCard>
            </section>
        </div>
    );
}
