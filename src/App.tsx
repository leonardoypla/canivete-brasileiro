import { ArrowLeft, IconContext, Moon, Sun } from '@phosphor-icons/react';
import type { ReactElement } from 'react';
import { useCallback, useEffect, useState } from 'react';
import {
    NeoButton,
    NeoSectionHeading,
} from '@/components/neo/neo-primitives';
import { TOOL_MAP } from '@/data/tools-registry';
import { useAppearance } from '@/hooks/use-appearance';
import { HubHome } from '@/pages/hub-home';
import {
    ConversorPromptTool,
    HigienizadorPiiTool,
    TokensLlmTool,
} from '@/pages/tools/ai-tools';
import {
    CartaoLuhnTool,
    CepTelefoneTool,
    CpfCnpjTool,
    PessoaBrTool,
} from '@/pages/tools/br-tools';
import {
    CssClampTool,
    PjCltTool,
    ProporcaoRegra3Tool,
} from '@/pages/tools/calc-tools';
import {
    Base64UrlTool,
    HashChecksumTool,
    IdsSecretsTool,
    JwtDecoderTool,
} from '@/pages/tools/sec-tools';
import {
    CoresWcagTool,
    JsonDiffTool,
    LoremBrTool,
    TimestampCronTool,
} from '@/pages/tools/txt-tools';

function readToolFromUrl(): string | null {
    if (typeof window === 'undefined') return null;
    const hash = window.location.hash.replace(/^#\/?/, '').trim();
    if (hash && TOOL_MAP[hash]) return hash;
    return null;
}

function renderToolComponent(toolId: string): ReactElement | null {
    switch (toolId) {
        case 'cpf-cnpj':
            return <CpfCnpjTool />;
        case 'pessoa-br':
            return <PessoaBrTool />;
        case 'cartao-luhn':
            return <CartaoLuhnTool />;
        case 'cep-telefone':
            return <CepTelefoneTool />;
        case 'tokens-llm':
            return <TokensLlmTool />;
        case 'higienizador-pii':
            return <HigienizadorPiiTool />;
        case 'conversor-prompt':
            return <ConversorPromptTool />;
        case 'jwt-decoder':
            return <JwtDecoderTool />;
        case 'ids-secrets':
            return <IdsSecretsTool />;
        case 'base64-url':
            return <Base64UrlTool />;
        case 'hash-checksum':
            return <HashChecksumTool />;
        case 'json-diff':
            return <JsonDiffTool />;
        case 'lorem-br':
            return <LoremBrTool />;
        case 'timestamp-cron':
            return <TimestampCronTool />;
        case 'cores-wcag':
            return <CoresWcagTool />;
        case 'pj-clt':
            return <PjCltTool />;
        case 'proporcao-regra3':
            return <ProporcaoRegra3Tool />;
        case 'css-clamp':
            return <CssClampTool />;
        default:
            return null;
    }
}

export default function App() {
    const [activeToolId, setActiveToolId] = useState<string | null>(() =>
        readToolFromUrl(),
    );
    const { toggleAppearance } = useAppearance();

    const selectTool = useCallback((toolId: string | null) => {
        setActiveToolId(toolId);
        const nextHash = toolId ? `#${toolId}` : '';
        if (window.location.hash !== nextHash) {
            window.history.pushState(
                null,
                '',
                nextHash || window.location.pathname,
            );
        }
        window.scrollTo({ top: 0, behavior: 'instant' });
    }, []);

    useEffect(() => {
        const onHashChange = () => setActiveToolId(readToolFromUrl());
        window.addEventListener('hashchange', onHashChange);
        window.addEventListener('popstate', onHashChange);
        return () => {
            window.removeEventListener('hashchange', onHashChange);
            window.removeEventListener('popstate', onHashChange);
        };
    }, []);

    const activeTool = activeToolId ? TOOL_MAP[activeToolId] : null;
    const currentYear = new Date().getFullYear();

    useEffect(() => {
        document.title = activeTool
            ? `${activeTool.shortName} | Canivete Brasileiro`
            : 'Canivete Brasileiro | Utilitários Dev';
    }, [activeTool]);

    return (
        <IconContext.Provider value={{ weight: 'fill' }}>
            <div className="cyber-grid flex min-h-screen flex-col text-neo-text transition-colors duration-200">
                {/* Cabeçalho sticky com presença */}
                <header className="sticky top-0 z-40 border-b-[3px] border-neo-border bg-bg/95 backdrop-blur-xs">
                    <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6 sm:py-5">
                        <button
                            type="button"
                            onClick={() => selectTool(null)}
                            className="group inline-flex cursor-pointer items-center gap-3.5 text-left"
                        >
                            <img
                                src="/logo.svg"
                                alt="Canivete Brasileiro"
                                className="h-12 w-12 shrink-0 object-contain transition-transform duration-150 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 sm:h-14 sm:w-14"
                            />
                            <div>
                                <p className="text-xl leading-tight font-bold tracking-tight sm:text-2xl">
                                    Canivete Brasileiro
                                </p>
                                <p className="text-xs opacity-75 sm:text-sm">
                                    Pequenos utilitários para devs na era da IA
                                </p>
                            </div>
                        </button>

                        <div className="flex items-center gap-3">
                            {activeTool && (
                                <NeoButton
                                    type="button"
                                    variant="secondary"
                                    onClick={() => selectTool(null)}
                                    className="h-11 px-4 text-xs sm:text-sm"
                                >
                                    <ArrowLeft
                                        className="h-4 w-4"
                                        weight="bold"
                                    />
                                    <span className="hidden sm:inline">
                                        Voltar
                                    </span>
                                </NeoButton>
                            )}
                            <button
                                type="button"
                                onClick={toggleAppearance}
                                className="neo-btn-card h-11 w-11 p-0"
                                aria-label="Alternar tema claro e escuro"
                                title="Alternar tema claro e escuro"
                            >
                                <Sun
                                    className="hidden h-5 w-5 dark:block"
                                    weight="fill"
                                />
                                <Moon
                                    className="h-5 w-5 dark:hidden"
                                    weight="fill"
                                />
                            </button>
                        </div>
                    </div>
                </header>

                {/* Conteúdo Principal */}
                <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
                    {activeTool ? (
                        <div>
                            <NeoSectionHeading
                                title={activeTool.name}
                                subtitle={activeTool.tagline}
                            />
                            {renderToolComponent(activeTool.id)}
                        </div>
                    ) : (
                        <HubHome onSelectTool={selectTool} />
                    )}
                </main>

                {/* Rodapé padrão y Plá Dev */}
                <footer className="border-t-[3px] border-neo-border bg-neo-card py-6 text-xs sm:text-sm">
                    <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6">
                        <div className="flex flex-wrap items-center justify-center gap-3 sm:justify-start">
                            <span className="font-bold">
                                Canivete Brasileiro
                            </span>
                            <span
                                aria-hidden="true"
                                className="h-5 w-[3px] rounded-full bg-neo-border/40"
                            />
                            <a
                                href="https://ypla.dev"
                                target="_blank"
                                rel="noreferrer"
                                className="group inline-flex items-center gap-2 font-bold transition-colors hover:text-main"
                            >
                                <span className="font-normal opacity-75">
                                    por
                                </span>
                                <img
                                    src="/media/logo-day.png"
                                    alt="y Plá Dev"
                                    className="h-7 w-7 object-contain transition-transform duration-150 group-hover:-translate-y-0.5 dark:hidden"
                                />
                                <img
                                    src="/media/logo-night.png"
                                    alt="y Plá Dev"
                                    className="hidden h-7 w-7 object-contain transition-transform duration-150 group-hover:-translate-y-0.5 dark:block"
                                />
                                <span className="underline decoration-2 underline-offset-4">
                                    y Plá Dev™
                                </span>
                            </a>
                        </div>
                        <span className="opacity-80">
                            © {currentYear} Todos os direitos reservados
                        </span>
                    </div>
                </footer>
            </div>
        </IconContext.Provider>
    );
}
