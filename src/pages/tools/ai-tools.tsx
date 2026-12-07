import { ArrowRight, ShieldCheck, Trash } from '@phosphor-icons/react';
import { useMemo, useState } from 'react';
import {
    CopyButton,
    NeoBadge,
    NeoButton,
    NeoCard,
    NeoToggle,
} from '@/components/neo/neo-primitives';
import {
    convertStructuredData,
    estimateTokens,
    LLM_MODELS,
    type PiiRuleConfig,
    restorePii,
    sanitizePii,
    type StructuredFormat,
} from '@/lib/tools/ai';
import { cn } from '@/lib/utils';

// 5. Contador de Tokens & Custo LLM
export function TokensLlmTool() {
    const [text, setText] = useState(
        'Você é um arquiteto de software sênior. Analise os requisitos abaixo e sugira uma estrutura modular, acessível e de baixa latência para um aplicativo web moderno.',
    );
    const [expectedOutputTokens, setExpectedOutputTokens] = useState(800);
    const [usdRate, setUsdRate] = useState(5.8);

    const stats = useMemo(() => estimateTokens(text), [text]);

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                    ['Tokens (est.)', stats.tokens.toLocaleString('pt-BR'), 'bg-cyber-cyan text-black'],
                    ['Palavras', stats.words.toLocaleString('pt-BR'), 'bg-neo-secondary text-black'],
                    ['Caracteres', stats.chars.toLocaleString('pt-BR'), 'bg-neo-card text-neo-text'],
                    ['Linhas', stats.lines.toLocaleString('pt-BR'), 'bg-main text-white'],
                ].map(([label, value, cls]) => (
                    <NeoCard key={label} className={cn('p-4', cls)}>
                        <p className="text-[11px] font-bold uppercase opacity-80">
                            {label}
                        </p>
                        <p className="mt-1 text-2xl font-bold">{value}</p>
                    </NeoCard>
                ))}
            </div>

            <NeoCard className="space-y-4 p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-base font-bold">Texto / Prompt de Entrada</h2>
                    <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
                        <label className="flex items-center gap-1.5">
                            Output est.:
                            <input
                                type="number"
                                min={0}
                                step={100}
                                value={expectedOutputTokens}
                                onChange={(e) =>
                                    setExpectedOutputTokens(
                                        Math.max(0, Number(e.target.value) || 0),
                                    )
                                }
                                className="neo-input w-24 py-1 text-center"
                            />
                        </label>
                        <label className="flex items-center gap-1.5">
                            USD/BRL:
                            <input
                                type="number"
                                min={1}
                                step={0.1}
                                value={usdRate}
                                onChange={(e) =>
                                    setUsdRate(
                                        Math.max(0.1, Number(e.target.value) || 5.8),
                                    )
                                }
                                className="neo-input w-20 py-1 text-center"
                            />
                        </label>
                    </div>
                </div>

                <textarea
                    rows={7}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Cole seu prompt, código ou documento aqui..."
                    className="neo-textarea"
                />
            </NeoCard>

            <NeoCard className="overflow-x-auto p-5 sm:p-6">
                <h2 className="mb-4 text-base font-bold">
                    Ocupação de Contexto & Custo Estimado por Chamada
                </h2>
                <table className="w-full min-w-[620px] text-left text-xs">
                    <thead>
                        <tr className="border-b-[3px] border-neo-border text-[11px] uppercase">
                            <th className="py-2 pr-3">Modelo</th>
                            <th className="py-2 pr-3">Contexto</th>
                            <th className="py-2 pr-3">Uso da Janela</th>
                            <th className="py-2 pr-3">Custo (USD)</th>
                            <th className="py-2">Custo (R$)</th>
                        </tr>
                    </thead>
                    <tbody>
                        {LLM_MODELS.map((m) => {
                            const pct = Math.min(
                                100,
                                ((stats.tokens + expectedOutputTokens) /
                                    m.contextWindow) *
                                    100,
                            );
                            const usd =
                                (stats.tokens / 1_000_000) * m.inputPer1M +
                                (expectedOutputTokens / 1_000_000) *
                                    m.outputPer1M;
                            const brl = usd * usdRate;
                            return (
                                <tr
                                    key={m.id}
                                    className="border-b border-neo-border/25 last:border-0"
                                >
                                    <td className="py-2.5 pr-3 font-bold">
                                        {m.name}{' '}
                                        <span className="text-[10px] opacity-65">
                                            ({m.provider})
                                        </span>
                                    </td>
                                    <td className="py-2.5 pr-3">
                                        {(m.contextWindow / 1000).toLocaleString(
                                            'pt-BR',
                                        )}
                                        k
                                    </td>
                                    <td className="py-2.5 pr-3">
                                        <div className="flex items-center gap-2">
                                            <div className="h-2 w-24 overflow-hidden rounded-full border border-neo-border bg-bg">
                                                <div
                                                    className="h-full bg-cyber-cyan"
                                                    style={{
                                                        width: `${Math.max(1, pct)}%`,
                                                    }}
                                                />
                                            </div>
                                            <span>{pct.toFixed(2)}%</span>
                                        </div>
                                    </td>
                                    <td className="py-2.5 pr-3 font-bold">
                                        ${usd.toFixed(5)}
                                    </td>
                                    <td className="py-2.5 font-bold text-main">
                                        R$ {brl.toFixed(4)}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </NeoCard>
        </div>
    );
}

// 6. Higienizador de Prompt & Redator de PII Reversível
export function HigienizadorPiiTool() {
    const [tab, setTab] = useState<'sanitize' | 'restore'>('sanitize');
    const [input, setInput] = useState(
        'Erro no checkout do cliente João (CPF 123.456.789-01, e-mail joao.silva@empresa.com.br, tel (11) 98765-4321).\nEmpresa: 12.345.678/0001-99 | IP: 187.45.120.8\nChave usada: sk-proj-98a7sd98a7sd98a7sd98a7sd',
    );
    const [aiResponse, setAiResponse] = useState('');
    const [rules, setRules] = useState<PiiRuleConfig>({
        cpf: true,
        cnpj: true,
        email: true,
        phone: true,
        apiKey: true,
        jwt: true,
        ip: true,
    });

    const { sanitized, mappings } = useMemo(
        () => sanitizePii(input, rules),
        [input, rules],
    );

    const restored = useMemo(
        () => restorePii(aiResponse, mappings),
        [aiResponse, mappings],
    );

    const toggleRule = (key: keyof PiiRuleConfig) =>
        setRules((prev) => ({ ...prev, [key]: !prev[key] }));

    return (
        <div className="space-y-6">
            <NeoCard className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="flex flex-wrap gap-2">
                    <button
                        type="button"
                        onClick={() => setTab('sanitize')}
                        className={cn(
                            'cursor-pointer rounded-base border-[2px] border-neo-border px-3 py-1.5 text-xs font-bold',
                            tab === 'sanitize'
                                ? 'bg-main text-white shadow-neo-sm'
                                : 'bg-bg text-neo-text',
                        )}
                    >
                        1. Mascarar antes da IA
                    </button>
                    <button
                        type="button"
                        onClick={() => setTab('restore')}
                        className={cn(
                            'cursor-pointer rounded-base border-[2px] border-neo-border px-3 py-1.5 text-xs font-bold',
                            tab === 'restore'
                                ? 'bg-cyber-cyan text-black shadow-neo-sm'
                                : 'bg-bg text-neo-text',
                        )}
                    >
                        2. Restaurar resposta da IA ({mappings.length})
                    </button>
                </div>

                <NeoBadge tone="green">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {mappings.length} dado(s) protegido(s) localmente
                </NeoBadge>
            </NeoCard>

            {tab === 'sanitize' ? (
                <>
                    <div className="flex flex-wrap gap-2">
                        {(
                            [
                                ['cpf', 'CPF'],
                                ['cnpj', 'CNPJ'],
                                ['email', 'E-mail'],
                                ['phone', 'Telefone BR'],
                                ['apiKey', 'API Keys / Bearer'],
                                ['jwt', 'JWT'],
                                ['ip', 'IPv4'],
                            ] as const
                        ).map(([k, label]) => (
                            <NeoToggle
                                key={k}
                                checked={rules[k]}
                                onChange={() => toggleRule(k)}
                                label={label}
                            />
                        ))}
                    </div>

                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                        <NeoCard className="space-y-3 p-5">
                            <div className="flex items-center justify-between">
                                <h2 className="text-sm font-bold">
                                    Texto / Log Original
                                </h2>
                                <NeoButton
                                    type="button"
                                    variant="card"
                                    onClick={() => setInput('')}
                                    className="h-8 px-2.5 text-xs"
                                >
                                    <Trash className="h-3.5 w-3.5" />
                                    Limpar
                                </NeoButton>
                            </div>
                            <textarea
                                rows={9}
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                className="neo-textarea"
                            />
                        </NeoCard>

                        <NeoCard className="space-y-3 p-5">
                            <div className="flex items-center justify-between">
                                <h2 className="text-sm font-bold">
                                    Seguro para Colar na IA
                                </h2>
                                <CopyButton
                                    text={sanitized}
                                    label="Copiar Prompt Limpo"
                                    variant="secondary"
                                />
                            </div>
                            <textarea
                                rows={9}
                                readOnly
                                value={sanitized}
                                className="neo-textarea bg-neo-card"
                            />
                        </NeoCard>
                    </div>

                    {mappings.length > 0 && (
                        <NeoCard className="p-5">
                            <h3 className="mb-3 text-xs font-bold uppercase opacity-75">
                                Mapa Reversível (guardado apenas na sua aba)
                            </h3>
                            <div className="flex flex-wrap gap-2">
                                {mappings.map((m) => (
                                    <span
                                        key={m.placeholder}
                                        className="inline-flex items-center gap-1.5 rounded-base border-[2px] border-neo-border bg-bg px-2.5 py-1 text-xs"
                                    >
                                        <strong className="text-main">
                                            {m.placeholder}
                                        </strong>
                                        <ArrowRight className="h-3 w-3 opacity-60" />
                                        <code className="max-w-[180px] truncate opacity-80">
                                            {m.original}
                                        </code>
                                    </span>
                                ))}
                            </div>
                        </NeoCard>
                    )}
                </>
            ) : (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    <NeoCard className="space-y-3 p-5">
                        <h2 className="text-sm font-bold">
                            Cole a resposta da IA (com [CPF_1], [EMAIL_1]...)
                        </h2>
                        <textarea
                            rows={9}
                            value={aiResponse}
                            onChange={(e) => setAiResponse(e.target.value)}
                            placeholder="Ex: O cliente [CPF_1] ([EMAIL_1]) deve atualizar a chave [SECRET_1]..."
                            className="neo-textarea"
                        />
                    </NeoCard>
                    <NeoCard className="space-y-3 p-5">
                        <div className="flex items-center justify-between">
                            <h2 className="text-sm font-bold">
                                Texto Restaurado Localmente
                            </h2>
                            <CopyButton
                                text={restored}
                                label="Copiar Restaurado"
                                variant="cyber"
                            />
                        </div>
                        <textarea
                            rows={9}
                            readOnly
                            value={restored}
                            className="neo-textarea bg-neo-card"
                        />
                    </NeoCard>
                </div>
            )}
        </div>
    );
}

// 7. Conversor Estruturado para Prompt (JSON / YAML / CSV / Markdown)
const SAMPLE_JSON = JSON.stringify(
    [
        { nome: 'Canivete BR', categoria: 'Utilitários', status: 'Online', custo: 0 },
        { nome: 'y Plá Dev', categoria: 'Ecossistema', status: 'Online', custo: 0 },
    ],
    null,
    2,
);

export function ConversorPromptTool() {
    const [from, setFrom] = useState<'json' | 'yaml' | 'csv'>('json');
    const [to, setTo] = useState<StructuredFormat>('markdown');
    const [minifyJson, setMinifyJson] = useState(false);
    const [input, setInput] = useState(SAMPLE_JSON);

    const { output, error } = useMemo(() => {
        if (!input.trim()) return { output: '', error: null };
        try {
            return {
                output: convertStructuredData(input, from, to, minifyJson),
                error: null,
            };
        } catch (err) {
            return {
                output: '',
                error:
                    err instanceof Error
                        ? err.message
                        : 'Erro ao converter os dados.',
            };
        }
    }, [input, from, to, minifyJson]);

    const inTokens = estimateTokens(input).tokens;
    const outTokens = estimateTokens(output).tokens;

    return (
        <div className="space-y-5">
            <NeoCard className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
                    <label className="flex items-center gap-2">
                        Entrada:
                        <select
                            value={from}
                            onChange={(e) =>
                                setFrom(e.target.value as 'json' | 'yaml' | 'csv')
                            }
                            className="neo-select py-1.5 text-xs uppercase"
                        >
                            <option value="json">JSON</option>
                            <option value="yaml">YAML</option>
                            <option value="csv">CSV</option>
                        </select>
                    </label>
                    <ArrowRight className="h-4 w-4 text-main" />
                    <label className="flex items-center gap-2">
                        Saída:
                        <select
                            value={to}
                            onChange={(e) =>
                                setTo(e.target.value as StructuredFormat)
                            }
                            className="neo-select py-1.5 text-xs uppercase"
                        >
                            <option value="markdown">Tabela Markdown</option>
                            <option value="json">JSON</option>
                            <option value="yaml">YAML</option>
                            <option value="csv">CSV</option>
                        </select>
                    </label>
                    {to === 'json' && (
                        <NeoToggle
                            checked={minifyJson}
                            onChange={setMinifyJson}
                            label="Minificar (menos tokens)"
                        />
                    )}
                </div>

                <NeoBadge tone="cyan">
                    {inTokens} → {outTokens} tokens est.
                </NeoBadge>
            </NeoCard>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <NeoCard className="space-y-3 p-5">
                    <h2 className="text-sm font-bold uppercase">
                        Entrada ({from})
                    </h2>
                    <textarea
                        rows={11}
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        className="neo-textarea"
                    />
                </NeoCard>

                <NeoCard className="space-y-3 p-5">
                    <div className="flex items-center justify-between">
                        <h2 className="text-sm font-bold uppercase">
                            Saída ({to})
                        </h2>
                        <CopyButton
                            text={output}
                            label="Copiar Saída"
                            variant="secondary"
                        />
                    </div>
                    {error ? (
                        <div className="rounded-base border-[2px] border-neo-border bg-red-600 p-4 text-xs font-bold text-white">
                            {error}
                        </div>
                    ) : (
                        <textarea
                            rows={11}
                            readOnly
                            value={output}
                            className="neo-textarea bg-neo-card"
                        />
                    )}
                </NeoCard>
            </div>
        </div>
    );
}
