import { ArrowsLeftRight, CheckCircle, Clock, XCircle } from '@phosphor-icons/react';
import { useEffect, useMemo, useState } from 'react';
import {
    CopyButton,
    NeoBadge,
    NeoButton,
    NeoCard,
} from '@/components/neo/neo-primitives';
import {
    computeLineDiff,
    contrastRatio,
    convertColor,
    describeAndSimulateCron,
    formatDateTimeBR,
    generateIpsum,
    type IpsumMode,
    sortObjectKeys,
} from '@/lib/tools/text';
import { cn } from '@/lib/utils';

// 12. JSON Formatter, Validador & Diff Visual
export function JsonDiffTool() {
    const [tab, setTab] = useState<'format' | 'diff'>('format');
    const [rawJson, setRawJson] = useState(
        '{"projeto":"Canivete Brasileiro","versao":1,"tags":["neobrutalismo","cyberpunk","br"],"online":true}',
    );
    const [indent, setIndent] = useState(2);
    const [sorted, setSorted] = useState(false);

    const [leftDiff, setLeftDiff] = useState(
        '{\n  "nome": "Canivete",\n  "tema": "claro",\n  "ferramentas": 12\n}',
    );
    const [rightDiff, setRightDiff] = useState(
        '{\n  "nome": "Canivete Brasileiro",\n  "tema": "cyberpunk",\n  "ferramentas": 18,\n  "ia": true\n}',
    );

    const formatted = useMemo(() => {
        if (!rawJson.trim()) return { ok: true, output: '', error: null };
        try {
            const parsed = JSON.parse(rawJson);
            const data = sorted ? sortObjectKeys(parsed) : parsed;
            return {
                ok: true,
                output:
                    indent === 0
                        ? JSON.stringify(data)
                        : JSON.stringify(data, null, indent),
                error: null,
            };
        } catch (err) {
            return {
                ok: false,
                output: '',
                error: err instanceof Error ? err.message : 'JSON inválido.',
            };
        }
    }, [rawJson, indent, sorted]);

    const diffLines = useMemo(
        () => computeLineDiff(leftDiff, rightDiff),
        [leftDiff, rightDiff],
    );

    return (
        <div className="space-y-5">
            <NeoCard className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="flex gap-2">
                    <button
                        type="button"
                        onClick={() => setTab('format')}
                        className={cn(
                            'cursor-pointer rounded-base border-[2px] border-neo-border px-3 py-1.5 text-xs font-bold',
                            tab === 'format'
                                ? 'bg-main text-white shadow-neo-sm'
                                : 'bg-bg text-neo-text',
                        )}
                    >
                        Formatter & Validador
                    </button>
                    <button
                        type="button"
                        onClick={() => setTab('diff')}
                        className={cn(
                            'cursor-pointer rounded-base border-[2px] border-neo-border px-3 py-1.5 text-xs font-bold',
                            tab === 'diff'
                                ? 'bg-cyber-cyan text-black shadow-neo-sm'
                                : 'bg-bg text-neo-text',
                        )}
                    >
                        Diff Visual (Comparar)
                    </button>
                </div>

                {tab === 'format' && (
                    <div className="flex flex-wrap items-center gap-2">
                        {[
                            [2, '2 espaços'],
                            [4, '4 espaços'],
                            [0, 'Minificar'],
                        ].map(([sp, label]) => (
                            <button
                                key={String(sp)}
                                type="button"
                                onClick={() => setIndent(Number(sp))}
                                className={cn(
                                    'cursor-pointer rounded-base border-[2px] border-neo-border px-2.5 py-1 text-xs font-bold',
                                    indent === sp
                                        ? 'bg-neo-secondary text-black'
                                        : 'bg-bg text-neo-text',
                                )}
                            >
                                {label}
                            </button>
                        ))}
                        <button
                            type="button"
                            onClick={() => setSorted((s) => !s)}
                            className={cn(
                                'cursor-pointer rounded-base border-[2px] border-neo-border px-2.5 py-1 text-xs font-bold',
                                sorted
                                    ? 'bg-cyber-cyan text-black'
                                    : 'bg-bg text-neo-text',
                            )}
                        >
                            Ordenar Chaves A–Z
                        </button>
                    </div>
                )}
            </NeoCard>

            {tab === 'format' ? (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    <NeoCard className="space-y-3 p-5">
                        <div className="flex items-center justify-between">
                            <h2 className="text-sm font-bold">JSON de Entrada</h2>
                            <NeoBadge tone={formatted.ok ? 'green' : 'red'}>
                                {formatted.ok ? 'JSON Válido' : 'Erro de Sintaxe'}
                            </NeoBadge>
                        </div>
                        <textarea
                            rows={12}
                            value={rawJson}
                            onChange={(e) => setRawJson(e.target.value)}
                            className="neo-textarea"
                        />
                    </NeoCard>

                    <NeoCard className="space-y-3 p-5">
                        <div className="flex items-center justify-between">
                            <h2 className="text-sm font-bold">Saída Formatada</h2>
                            <CopyButton
                                text={formatted.output}
                                variant="secondary"
                            />
                        </div>
                        {formatted.error ? (
                            <div className="rounded-base border-[2px] border-neo-border bg-red-600 p-4 text-xs font-bold text-white">
                                {formatted.error}
                            </div>
                        ) : (
                            <pre className="max-h-80 overflow-auto rounded-base border-[2px] border-neo-border bg-bg p-3 text-xs leading-relaxed">
                                {formatted.output}
                            </pre>
                        )}
                    </NeoCard>
                </div>
            ) : (
                <div className="space-y-5">
                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                        <NeoCard className="space-y-2 p-4">
                            <h2 className="text-xs font-bold uppercase opacity-75">
                                Original (A)
                            </h2>
                            <textarea
                                rows={7}
                                value={leftDiff}
                                onChange={(e) => setLeftDiff(e.target.value)}
                                className="neo-textarea text-xs"
                            />
                        </NeoCard>
                        <NeoCard className="space-y-2 p-4">
                            <h2 className="text-xs font-bold uppercase opacity-75">
                                Alterado (B)
                            </h2>
                            <textarea
                                rows={7}
                                value={rightDiff}
                                onChange={(e) => setRightDiff(e.target.value)}
                                className="neo-textarea text-xs"
                            />
                        </NeoCard>
                    </div>

                    <NeoCard className="space-y-2 p-5">
                        <h2 className="text-sm font-bold">Resultado do Diff</h2>
                        <div className="max-h-80 overflow-auto rounded-base border-[2px] border-neo-border bg-bg p-2 text-xs">
                            {diffLines.map((line, idx) => (
                                <div
                                    key={idx}
                                    className={cn(
                                        'whitespace-pre-wrap px-2 py-0.5 font-bold',
                                        line.type === 'add' &&
                                            'bg-[#4ade80]/30 text-neo-text',
                                        line.type === 'remove' &&
                                            'bg-red-500/25 text-neo-text line-through',
                                    )}
                                >
                                    <span className="mr-2 inline-block w-3 opacity-70">
                                        {line.type === 'add'
                                            ? '+'
                                            : line.type === 'remove'
                                              ? '-'
                                              : ' '}
                                    </span>
                                    {line.text || ' '}
                                </div>
                            ))}
                        </div>
                    </NeoCard>
                </div>
            )}
        </div>
    );
}

// 13. Lorem Ipsum & Brasil Ipsum
export function LoremBrTool() {
    const [mode, setMode] = useState<IpsumMode>('brasil');
    const [unit, setUnit] = useState<'paragraphs' | 'sentences' | 'words'>('paragraphs');
    const [format, setFormat] = useState<'plain' | 'html' | 'markdown'>('plain');
    const [count, setCount] = useState(3);

    const output = useMemo(
        () => generateIpsum(mode, count, unit, format),
        [mode, count, unit, format],
    );

    return (
        <div className="space-y-5">
            <NeoCard className="flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5">
                <div className="flex flex-wrap gap-2">
                    {(
                        [
                            ['brasil', 'Brasil Ipsum'],
                            ['tech-br', 'Tech / Produto BR'],
                            ['lorem', 'Lorem Clássico'],
                        ] as const
                    ).map(([k, label]) => (
                        <button
                            key={k}
                            type="button"
                            onClick={() => setMode(k)}
                            className={cn(
                                'cursor-pointer rounded-base border-[2px] border-neo-border px-3 py-1.5 text-xs font-bold',
                                mode === k
                                    ? 'bg-main text-white shadow-neo-sm'
                                    : 'bg-bg text-neo-text',
                            )}
                        >
                            {label}
                        </button>
                    ))}
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                    <input
                        type="number"
                        min={1}
                        max={30}
                        value={count}
                        onChange={(e) => setCount(Number(e.target.value) || 1)}
                        className="neo-input w-18 py-1 text-center"
                    />
                    <select
                        value={unit}
                        onChange={(e) =>
                            setUnit(
                                e.target.value as
                                    | 'paragraphs'
                                    | 'sentences'
                                    | 'words',
                            )
                        }
                        className="neo-select py-1.5 text-xs"
                    >
                        <option value="paragraphs">Parágrafos</option>
                        <option value="sentences">Frases</option>
                        <option value="words">Palavras</option>
                    </select>
                    <select
                        value={format}
                        onChange={(e) =>
                            setFormat(
                                e.target.value as 'plain' | 'html' | 'markdown',
                            )
                        }
                        className="neo-select py-1.5 text-xs"
                    >
                        <option value="plain">Texto puro</option>
                        <option value="html">HTML (&lt;p&gt;)</option>
                        <option value="markdown">Markdown</option>
                    </select>
                </div>
            </NeoCard>

            <NeoCard className="space-y-3 p-5 sm:p-6">
                <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold">Texto Gerado</h2>
                    <CopyButton
                        text={output}
                        label="Copiar Texto"
                        variant="secondary"
                    />
                </div>
                <textarea
                    rows={10}
                    readOnly
                    value={output}
                    className="neo-textarea bg-bg"
                />
            </NeoCard>
        </div>
    );
}

// 14. Timestamp, ISO 8601 & Expressão Cron BR
export function TimestampCronTool() {
    const [now, setNow] = useState(() => new Date());
    const [tsInput, setTsInput] = useState(() =>
        String(Math.floor(Date.now() / 1000)),
    );
    const [cronExpr, setCronExpr] = useState('0 9 * * 1-5');

    useEffect(() => {
        const id = window.setInterval(() => setNow(new Date()), 1000);
        return () => window.clearInterval(id);
    }, []);

    const nowFormatted = useMemo(() => formatDateTimeBR(now), [now]);

    const converted = useMemo(() => {
        const raw = tsInput.trim();
        if (!raw) return null;
        let date: Date;
        if (/^-?\d+$/.test(raw)) {
            const num = Number(raw);
            date = new Date(Math.abs(num) < 1e12 ? num * 1000 : num);
        } else {
            date = new Date(raw);
        }
        if (Number.isNaN(date.getTime())) return null;
        return formatDateTimeBR(date);
    }, [tsInput]);

    const cronInfo = useMemo(() => describeAndSimulateCron(cronExpr), [cronExpr]);

    return (
        <div className="space-y-6">
            <NeoCard className="flex flex-wrap items-center justify-between gap-4 bg-[#0a1711] p-5 text-white">
                <div className="space-y-1">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-widest text-cyber-cyan uppercase">
                        <Clock className="h-3.5 w-3.5" />
                        AGORA // AMERICA/SAO_PAULO
                    </span>
                    <p className="text-base font-bold sm:text-lg">
                        {nowFormatted.brFull}
                    </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <NeoBadge tone="cyan">Unix: {nowFormatted.unixSec}</NeoBadge>
                    <CopyButton
                        text={String(nowFormatted.unixSec)}
                        label="Copiar Unix"
                        variant="secondary"
                    />
                </div>
            </NeoCard>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <NeoCard className="space-y-4 p-5 sm:p-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-base font-bold">
                            Conversor Timestamp / ISO
                        </h2>
                        <NeoButton
                            type="button"
                            variant="card"
                            onClick={() =>
                                setTsInput(String(Math.floor(Date.now() / 1000)))
                            }
                            className="h-8 px-2.5 text-xs"
                        >
                            Usar Agora
                        </NeoButton>
                    </div>
                    <input
                        type="text"
                        value={tsInput}
                        onChange={(e) => setTsInput(e.target.value)}
                        placeholder="Unix (seg/ms) ou ISO 8601..."
                        className="neo-input font-bold"
                    />
                    {converted ? (
                        <div className="space-y-2 text-xs">
                            {(
                                [
                                    ['Brasília (BRT)', converted.brFull],
                                    ['ISO 8601 (UTC)', converted.utcIso],
                                    ['Unix (segundos)', String(converted.unixSec)],
                                    ['Unix (ms)', String(converted.unixMs)],
                                ] as const
                            ).map(([label, val]) => (
                                <div
                                    key={label}
                                    className="flex items-center justify-between gap-2 rounded-base border-[2px] border-neo-border bg-bg px-3 py-2"
                                >
                                    <div className="min-w-0">
                                        <p className="text-[10px] font-bold uppercase opacity-65">
                                            {label}
                                        </p>
                                        <p className="truncate font-bold">
                                            {val}
                                        </p>
                                    </div>
                                    <CopyButton
                                        text={val}
                                        label=""
                                        copiedLabel=""
                                        className="h-7 w-7 shrink-0 p-0"
                                    />
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-xs font-bold text-red-500">
                            Data ou timestamp inválido.
                        </p>
                    )}
                </NeoCard>

                <NeoCard className="space-y-4 p-5 sm:p-6">
                    <h2 className="text-base font-bold">
                        Tradutor de Expressão Cron (PT-BR)
                    </h2>
                    <input
                        type="text"
                        value={cronExpr}
                        onChange={(e) => setCronExpr(e.target.value)}
                        placeholder="0 9 * * 1-5"
                        className="neo-input text-center text-base font-bold tracking-widest"
                    />
                    <div className="flex flex-wrap gap-1.5">
                        {[
                            ['*/5 * * * *', 'A cada 5 min'],
                            ['0 9 * * 1-5', '09h Seg–Sex'],
                            ['0 0 * * 0', 'Dom 00h'],
                            ['30 18 1 * *', 'Dia 1 às 18h30'],
                        ].map(([expr, lbl]) => (
                            <button
                                key={expr}
                                type="button"
                                onClick={() => setCronExpr(expr)}
                                className="cursor-pointer rounded-base border-[2px] border-neo-border bg-bg px-2 py-1 text-[11px] font-bold hover:bg-cyber-cyan hover:text-black"
                            >
                                {lbl}
                            </button>
                        ))}
                    </div>

                    <div
                        className={cn(
                            'rounded-base border-[2px] border-neo-border p-3 text-xs font-bold',
                            cronInfo.valid
                                ? 'bg-neo-secondary text-black'
                                : 'bg-red-600 text-white',
                        )}
                    >
                        {cronInfo.description}
                    </div>

                    {cronInfo.nextRuns.length > 0 && (
                        <div className="space-y-1.5">
                            <p className="text-[11px] font-bold uppercase opacity-75">
                                Próximas 5 execuções:
                            </p>
                            {cronInfo.nextRuns.map((run, i) => (
                                <div
                                    key={i}
                                    className="rounded-base border-[2px] border-neo-border bg-bg px-3 py-1.5 text-xs font-bold"
                                >
                                    #{i + 1} - {run}
                                </div>
                            ))}
                        </div>
                    )}
                </NeoCard>
            </div>
        </div>
    );
}

// 15. Estúdio de Cores (HEX/RGB/HSL/OKLCH) & Contraste WCAG
export function CoresWcagTool() {
    const [fg, setFg] = useState('#0f1a14');
    const [bg, setBg] = useState('#ffdf00');

    const fgFormats = useMemo(() => convertColor(fg), [fg]);
    const bgFormats = useMemo(() => convertColor(bg), [bg]);
    const ratio = useMemo(() => contrastRatio(fg, bg), [fg, bg]);

    const swapColors = () => {
        setFg(bg);
        setBg(fg);
    };

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <NeoCard className="space-y-4 p-5 sm:p-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-base font-bold">
                            Cores & Conversão OKLCH
                        </h2>
                        <NeoButton
                            type="button"
                            variant="card"
                            onClick={swapColors}
                            className="h-8 px-3 text-xs"
                        >
                            <ArrowsLeftRight className="h-3.5 w-3.5" />
                            Inverter
                        </NeoButton>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {[
                            { label: 'Texto (Foreground)', val: fg, set: setFg, fmt: fgFormats },
                            { label: 'Fundo (Background)', val: bg, set: setBg, fmt: bgFormats },
                        ].map((item) => (
                            <div
                                key={item.label}
                                className="space-y-2.5 rounded-base border-[2px] border-neo-border bg-bg p-3"
                            >
                                <p className="text-xs font-bold">{item.label}</p>
                                <div className="flex items-center gap-2">
                                    <input
                                        type="color"
                                        value={item.fmt?.hex ?? '#000000'}
                                        onChange={(e) => item.set(e.target.value)}
                                        className="h-10 w-12 cursor-pointer rounded-base border-[2px] border-neo-border bg-transparent p-0.5"
                                    />
                                    <input
                                        type="text"
                                        value={item.val}
                                        onChange={(e) => item.set(e.target.value)}
                                        className="neo-input font-bold uppercase"
                                    />
                                </div>
                                {item.fmt && (
                                    <div className="space-y-1 pt-1 text-[11px]">
                                        {[
                                            ['RGB', item.fmt.rgbCss],
                                            ['HSL', item.fmt.hslCss],
                                            ['OKLCH', item.fmt.oklchCss],
                                        ].map(([k, v]) => (
                                            <div
                                                key={k}
                                                className="flex items-center justify-between gap-1"
                                            >
                                                <code className="truncate font-bold">
                                                    {v}
                                                </code>
                                                <CopyButton
                                                    text={v}
                                                    label=""
                                                    copiedLabel=""
                                                    className="h-6 w-6 shrink-0 p-0"
                                                />
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </NeoCard>

                <NeoCard className="space-y-4 p-5 sm:p-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-base font-bold">
                            Contraste WCAG 2.1
                        </h2>
                        <NeoBadge
                            tone={
                                ratio >= 7
                                    ? 'green'
                                    : ratio >= 4.5
                                      ? 'cyan'
                                      : ratio >= 3
                                        ? 'secondary'
                                        : 'red'
                            }
                        >
                            {ratio}:1
                        </NeoBadge>
                    </div>

                    <div
                        className="rounded-base border-[3px] border-neo-border p-6 shadow-neo-sm"
                        style={{
                            backgroundColor: bgFormats?.hex ?? '#00f0ff',
                            color: fgFormats?.hex ?? '#11111f',
                        }}
                    >
                        <p className="text-2xl font-bold">
                            &gt;_ Canivete Brasileiro
                        </p>
                        <p className="mt-2 text-sm leading-relaxed">
                            Texto normal (14px–16px): verifique se a leitura
                            permanece confortável em qualquer brilho de tela.
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 text-xs">
                        {(
                            [
                                ['AA Normal (≥ 4.5)', ratio >= 4.5],
                                ['AAA Normal (≥ 7.0)', ratio >= 7],
                                ['AA Grande (≥ 3.0)', ratio >= 3],
                                ['AAA Grande (≥ 4.5)', ratio >= 4.5],
                            ] as const
                        ).map(([label, pass]) => (
                            <div
                                key={label}
                                className={cn(
                                    'flex items-center justify-between rounded-base border-[2px] border-neo-border px-3 py-2 font-bold',
                                    pass
                                        ? 'bg-[#4ade80] text-black'
                                        : 'bg-red-600 text-white',
                                )}
                            >
                                <span>{label}</span>
                                {pass ? (
                                    <CheckCircle className="h-4 w-4" weight="fill" />
                                ) : (
                                    <XCircle className="h-4 w-4" weight="fill" />
                                )}
                            </div>
                        ))}
                    </div>
                </NeoCard>
            </div>
        </div>
    );
}
