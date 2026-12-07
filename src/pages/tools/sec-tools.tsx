import { ArrowsClockwise, CheckCircle, UploadSimple, XCircle } from '@phosphor-icons/react';
import { useEffect, useMemo, useState } from 'react';
import {
    CopyButton,
    NeoBadge,
    NeoButton,
    NeoCard,
    NeoToggle,
} from '@/components/neo/neo-primitives';
import {
    computeHash,
    computeHmac,
    decodeBase64Utf8,
    decodeHtmlEntities,
    decodeJwt,
    encodeBase64Utf8,
    encodeHtmlEntities,
    generateNanoId,
    generatePassword,
    generateSecretKey,
    generateUlid,
    generateUuidV4,
    generateUuidV7,
    type HashAlgorithm,
} from '@/lib/tools/sec';
import { cn } from '@/lib/utils';

// 8. JWT Decoder
const SAMPLE_JWT =
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c3JfODQyMSIsIm5hbWUiOiJMZW9uYXJkbyB5IFBsw6EiLCJyb2xlIjoiYWRtaW4iLCJpYXQiOjE3MzAwMDAwMDAsImV4cCI6MTg5MzQ1NjAwMH0.canivete-brasileiro-signature-demo';

export function JwtDecoderTool() {
    const [token, setToken] = useState(SAMPLE_JWT);

    const parsed = useMemo(() => {
        if (!token.trim()) return { data: null, error: null };
        try {
            return { data: decodeJwt(token), error: null };
        } catch (err) {
            return {
                data: null,
                error: err instanceof Error ? err.message : 'JWT inválido.',
            };
        }
    }, [token]);

    return (
        <div className="space-y-6">
            <NeoCard className="space-y-3 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-sm font-bold">Cole seu Token JWT</h2>
                    {parsed.data && (
                        <NeoBadge
                            tone={
                                parsed.data.status === 'valid-time'
                                    ? 'green'
                                    : parsed.data.status === 'expired'
                                      ? 'red'
                                      : 'secondary'
                            }
                        >
                            {parsed.data.statusLabel}
                        </NeoBadge>
                    )}
                </div>
                <textarea
                    rows={3}
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                    placeholder="eyJhbGciOiJIUzI1NiIs..."
                    className="neo-textarea break-all"
                />
                {parsed.error && (
                    <p className="rounded-base border-[2px] border-neo-border bg-red-600 p-3 text-xs font-bold text-white">
                        {parsed.error}
                    </p>
                )}
            </NeoCard>

            {parsed.data && (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    <NeoCard className="space-y-3 p-5">
                        <div className="flex items-center justify-between">
                            <h3 className="text-sm font-bold text-main">
                                HEADER
                            </h3>
                            <CopyButton
                                text={JSON.stringify(parsed.data.header, null, 2)}
                                label="Copiar"
                            />
                        </div>
                        <pre className="overflow-auto rounded-base border-[2px] border-neo-border bg-bg p-3 text-xs">
                            {JSON.stringify(parsed.data.header, null, 2)}
                        </pre>

                        {parsed.data.dates.length > 0 && (
                            <div className="space-y-2 pt-2">
                                <p className="text-xs font-bold uppercase opacity-75">
                                    Datas (Horário de Brasília)
                                </p>
                                {parsed.data.dates.map((d) => (
                                    <div
                                        key={d.claim}
                                        className="flex flex-wrap items-center justify-between gap-2 rounded-base border-[2px] border-neo-border bg-bg px-3 py-2 text-xs"
                                    >
                                        <span className="font-bold">
                                            {d.label}
                                        </span>
                                        <span>
                                            {d.brDate}{' '}
                                            <strong className="text-main">
                                                ({d.relative})
                                            </strong>
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </NeoCard>

                    <NeoCard className="space-y-3 p-5">
                        <div className="flex items-center justify-between">
                            <h3 className="text-sm font-bold text-cyber-cyan">
                                PAYLOAD (CLAIMS)
                            </h3>
                            <CopyButton
                                text={JSON.stringify(parsed.data.payload, null, 2)}
                                label="Copiar"
                                variant="secondary"
                            />
                        </div>
                        <pre className="max-h-96 overflow-auto rounded-base border-[2px] border-neo-border bg-bg p-3 text-xs">
                            {JSON.stringify(parsed.data.payload, null, 2)}
                        </pre>
                    </NeoCard>
                </div>
            )}
        </div>
    );
}

// 9. UUID v4/v7, ULID, NanoID & Secrets
type IdKind = 'uuidv7' | 'uuidv4' | 'ulid' | 'nanoid' | 'secret-hex' | 'secret-b64';

export function IdsSecretsTool() {
    const [kind, setKind] = useState<IdKind>('uuidv7');
    const [qty, setQty] = useState(6);
    const [items, setItems] = useState<string[]>(() =>
        Array.from({ length: 6 }, () => generateUuidV7()),
    );

    // Password generator
    const [pwLen, setPwLen] = useState(20);
    const [pwUpper, setPwUpper] = useState(true);
    const [pwLower, setPwLower] = useState(true);
    const [pwDigits, setPwDigits] = useState(true);
    const [pwSymbols, setPwSymbols] = useState(true);
    const [pwResult, setPwResult] = useState(() =>
        generatePassword({
            length: 20,
            upper: true,
            lower: true,
            digits: true,
            symbols: true,
        }),
    );

    const makeIds = (nextKind = kind, nextQty = qty) => {
        const n = Math.max(1, Math.min(50, nextQty));
        const gen = () => {
            switch (nextKind) {
                case 'uuidv7':
                    return generateUuidV7();
                case 'uuidv4':
                    return generateUuidV4();
                case 'ulid':
                    return generateUlid();
                case 'nanoid':
                    return generateNanoId(21);
                case 'secret-hex':
                    return generateSecretKey(32, 'hex');
                case 'secret-b64':
                    return generateSecretKey(32, 'base64url');
            }
        };
        setItems(Array.from({ length: n }, gen));
    };

    const refreshPw = (
        len = pwLen,
        upper = pwUpper,
        lower = pwLower,
        digits = pwDigits,
        symbols = pwSymbols,
    ) => {
        setPwResult(generatePassword({ length: len, upper, lower, digits, symbols }));
    };

    return (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
            <NeoCard className="space-y-4 p-5 sm:p-6 xl:col-span-3">
                <div className="flex flex-wrap gap-2">
                    {(
                        [
                            ['uuidv7', 'UUID v7'],
                            ['uuidv4', 'UUID v4'],
                            ['ulid', 'ULID'],
                            ['nanoid', 'NanoID'],
                            ['secret-hex', 'Secret (Hex 256b)'],
                            ['secret-b64', 'Secret (Base64URL)'],
                        ] as const
                    ).map(([k, label]) => (
                        <button
                            key={k}
                            type="button"
                            onClick={() => {
                                setKind(k);
                                makeIds(k, qty);
                            }}
                            className={cn(
                                'cursor-pointer rounded-base border-[2px] border-neo-border px-2.5 py-1.5 text-xs font-bold',
                                kind === k
                                    ? 'bg-main text-white shadow-neo-sm'
                                    : 'bg-bg text-neo-text hover:bg-main/15',
                            )}
                        >
                            {label}
                        </button>
                    ))}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <label className="flex items-center gap-2 text-xs font-bold">
                        Qtd:
                        <input
                            type="number"
                            min={1}
                            max={50}
                            value={qty}
                            onChange={(e) => {
                                const v = Number(e.target.value) || 1;
                                setQty(v);
                                makeIds(kind, v);
                            }}
                            className="neo-input w-20 py-1 text-center"
                        />
                    </label>
                    <NeoButton
                        type="button"
                        onClick={() => makeIds()}
                        className="h-9 px-4 text-xs"
                    >
                        <ArrowsClockwise className="h-4 w-4" />
                        Gerar
                    </NeoButton>
                    <CopyButton
                        text={items.join('\n')}
                        label="Copiar Todos"
                        variant="secondary"
                    />
                </div>

                <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
                    {items.map((id, idx) => (
                        <div
                            key={`${id}-${idx}`}
                            className="flex items-center justify-between gap-2 rounded-base border-[2px] border-neo-border bg-bg px-3 py-2"
                        >
                            <code className="truncate text-xs font-bold">
                                {id}
                            </code>
                            <CopyButton
                                text={id}
                                className="h-7 shrink-0 px-2.5 text-[11px]"
                            />
                        </div>
                    ))}
                </div>
            </NeoCard>

            <NeoCard className="space-y-4 p-5 sm:p-6 xl:col-span-2">
                <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold">Gerador de Senha Forte</h2>
                    <NeoBadge
                        tone={
                            pwResult.entropyBits >= 90
                                ? 'green'
                                : pwResult.entropyBits >= 60
                                  ? 'secondary'
                                  : 'red'
                        }
                    >
                        {pwResult.entropyBits} bits
                    </NeoBadge>
                </div>

                <div className="rounded-base border-[3px] border-neo-border bg-bg p-4 break-all text-base font-bold">
                    {pwResult.password}
                </div>

                <label className="block text-xs font-bold">
                    Tamanho: {pwLen} caracteres
                    <input
                        type="range"
                        min={8}
                        max={64}
                        value={pwLen}
                        onChange={(e) => {
                            const v = Number(e.target.value);
                            setPwLen(v);
                            refreshPw(v, pwUpper, pwLower, pwDigits, pwSymbols);
                        }}
                        className="mt-2 w-full accent-main"
                    />
                </label>

                <div className="flex flex-wrap gap-2">
                    <NeoToggle
                        checked={pwUpper}
                        onChange={(v) => {
                            setPwUpper(v);
                            refreshPw(pwLen, v, pwLower, pwDigits, pwSymbols);
                        }}
                        label="A–Z"
                    />
                    <NeoToggle
                        checked={pwLower}
                        onChange={(v) => {
                            setPwLower(v);
                            refreshPw(pwLen, pwUpper, v, pwDigits, pwSymbols);
                        }}
                        label="a–z"
                    />
                    <NeoToggle
                        checked={pwDigits}
                        onChange={(v) => {
                            setPwDigits(v);
                            refreshPw(pwLen, pwUpper, pwLower, v, pwSymbols);
                        }}
                        label="0–9"
                    />
                    <NeoToggle
                        checked={pwSymbols}
                        onChange={(v) => {
                            setPwSymbols(v);
                            refreshPw(pwLen, pwUpper, pwLower, pwDigits, v);
                        }}
                        label="!@#$"
                    />
                </div>

                <div className="flex flex-wrap gap-2">
                    <NeoButton
                        type="button"
                        onClick={() => refreshPw()}
                        className="h-9 px-4 text-xs"
                    >
                        <ArrowsClockwise className="h-4 w-4" />
                        Nova Senha
                    </NeoButton>
                    <CopyButton
                        text={pwResult.password}
                        label="Copiar Senha"
                        variant="cyber"
                    />
                </div>
            </NeoCard>
        </div>
    );
}

// 10. Base64, URL & HTML Entities
export function Base64UrlTool() {
    const [codec, setCodec] = useState<'base64' | 'base64url' | 'url' | 'html'>('base64');
    const [direction, setDirection] = useState<'encode' | 'decode'>('encode');
    const [input, setInput] = useState('Canivete Brasileiro 🇧🇷 — ação & café!');

    const { output, error } = useMemo(() => {
        if (!input) return { output: '', error: null };
        try {
            if (codec === 'base64') {
                return {
                    output:
                        direction === 'encode'
                            ? encodeBase64Utf8(input, false)
                            : decodeBase64Utf8(input),
                    error: null,
                };
            }
            if (codec === 'base64url') {
                return {
                    output:
                        direction === 'encode'
                            ? encodeBase64Utf8(input, true)
                            : decodeBase64Utf8(input),
                    error: null,
                };
            }
            if (codec === 'url') {
                return {
                    output:
                        direction === 'encode'
                            ? encodeURIComponent(input)
                            : decodeURIComponent(input),
                    error: null,
                };
            }
            return {
                output:
                    direction === 'encode'
                        ? encodeHtmlEntities(input)
                        : decodeHtmlEntities(input),
                error: null,
            };
        } catch {
            return {
                output: '',
                error: 'Entrada inválida para decodificação nesse formato.',
            };
        }
    }, [input, codec, direction]);

    return (
        <div className="space-y-5">
            <NeoCard className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="flex flex-wrap gap-2">
                    {(
                        [
                            ['base64', 'Base64 (UTF-8)'],
                            ['base64url', 'Base64URL'],
                            ['url', 'URL Encode'],
                            ['html', 'HTML Entities'],
                        ] as const
                    ).map(([k, label]) => (
                        <button
                            key={k}
                            type="button"
                            onClick={() => setCodec(k)}
                            className={cn(
                                'cursor-pointer rounded-base border-[2px] border-neo-border px-3 py-1.5 text-xs font-bold',
                                codec === k
                                    ? 'bg-main text-white shadow-neo-sm'
                                    : 'bg-bg text-neo-text',
                            )}
                        >
                            {label}
                        </button>
                    ))}
                </div>

                <div className="flex gap-1.5">
                    {(['encode', 'decode'] as const).map((dir) => (
                        <button
                            key={dir}
                            type="button"
                            onClick={() => setDirection(dir)}
                            className={cn(
                                'cursor-pointer rounded-base border-[2px] border-neo-border px-3 py-1.5 text-xs font-bold uppercase',
                                direction === dir
                                    ? 'bg-cyber-cyan text-black shadow-neo-sm'
                                    : 'bg-bg text-neo-text',
                            )}
                        >
                            {dir}
                        </button>
                    ))}
                </div>
            </NeoCard>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <NeoCard className="space-y-3 p-5">
                    <h2 className="text-sm font-bold">Entrada</h2>
                    <textarea
                        rows={8}
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        className="neo-textarea"
                    />
                </NeoCard>
                <NeoCard className="space-y-3 p-5">
                    <div className="flex items-center justify-between">
                        <h2 className="text-sm font-bold">Resultado</h2>
                        <CopyButton text={output} variant="secondary" />
                    </div>
                    {error ? (
                        <div className="rounded-base border-[2px] border-neo-border bg-red-600 p-4 text-xs font-bold text-white">
                            {error}
                        </div>
                    ) : (
                        <textarea
                            rows={8}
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

// 11. Hash & Checksum (SHA-256 / SHA-512 / SHA-1 / HMAC)
export function HashChecksumTool() {
    const [input, setInput] = useState('canivete-brasileiro');
    const [hmacSecret, setHmacSecret] = useState('');
    const [compareHash, setCompareHash] = useState('');
    const [fileName, setFileName] = useState<string | null>(null);
    const [hashes, setHashes] = useState<Record<HashAlgorithm, string>>({
        'SHA-256': '',
        'SHA-512': '',
        'SHA-1': '',
    });

    useEffect(() => {
        if (fileName) return;
        let cancelled = false;
        const run = async () => {
            const algos: HashAlgorithm[] = ['SHA-256', 'SHA-512', 'SHA-1'];
            const entries = await Promise.all(
                algos.map(async (algo) => [
                    algo,
                    hmacSecret
                        ? await computeHmac(input, hmacSecret, algo)
                        : await computeHash(input, algo),
                ]),
            );
            if (!cancelled) {
                setHashes(Object.fromEntries(entries) as Record<HashAlgorithm, string>);
            }
        };
        void run();
        return () => {
            cancelled = true;
        };
    }, [input, hmacSecret, fileName]);

    const handleFile = async (file: File) => {
        setFileName(file.name);
        const buf = await file.arrayBuffer();
        const algos: HashAlgorithm[] = ['SHA-256', 'SHA-512', 'SHA-1'];
        const entries = await Promise.all(
            algos.map(async (algo) => [algo, await computeHash(buf, algo)]),
        );
        setHashes(Object.fromEntries(entries) as Record<HashAlgorithm, string>);
    };

    const matchStatus = useMemo(() => {
        const target = compareHash.trim().toLowerCase();
        if (!target) return null;
        const matchedAlgo = (Object.entries(hashes) as Array<[HashAlgorithm, string]>).find(
            ([, val]) => val.toLowerCase() === target,
        );
        return matchedAlgo ? matchedAlgo[0] : false;
    }, [compareHash, hashes]);

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <NeoCard className="space-y-4 p-5">
                    <div className="flex items-center justify-between">
                        <h2 className="text-sm font-bold">Texto ou Arquivo Local</h2>
                        {fileName && (
                            <NeoButton
                                type="button"
                                variant="card"
                                onClick={() => setFileName(null)}
                                className="h-7 px-2 text-[11px]"
                            >
                                Voltar para texto
                            </NeoButton>
                        )}
                    </div>

                    {fileName ? (
                        <div className="rounded-base border-[2px] border-neo-border bg-neo-secondary p-4 text-xs font-bold text-black">
                            Arquivo carregado localmente: {fileName}
                        </div>
                    ) : (
                        <textarea
                            rows={5}
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Digite ou cole o texto..."
                            className="neo-textarea"
                        />
                    )}

                    <div className="flex flex-wrap items-center gap-3">
                        <label className="neo-btn-card h-9 px-3 text-xs">
                            <UploadSimple className="h-4 w-4" />
                            Calcular de Arquivo
                            <input
                                type="file"
                                className="hidden"
                                onChange={(e) => {
                                    const f = e.target.files?.[0];
                                    if (f) void handleFile(f);
                                }}
                            />
                        </label>
                        {!fileName && (
                            <input
                                type="text"
                                value={hmacSecret}
                                onChange={(e) => setHmacSecret(e.target.value)}
                                placeholder="Chave HMAC opcional..."
                                className="neo-input flex-1 py-1.5 text-xs"
                            />
                        )}
                    </div>
                </NeoCard>

                <NeoCard className="space-y-3 p-5">
                    <h2 className="text-sm font-bold">
                        {hmacSecret && !fileName ? 'Assinaturas HMAC' : 'Hashes Gerados'}
                    </h2>
                    {(['SHA-256', 'SHA-512', 'SHA-1'] as const).map((algo) => (
                        <div
                            key={algo}
                            className="space-y-1.5 rounded-base border-[2px] border-neo-border bg-bg p-3"
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-main">
                                    {hmacSecret && !fileName ? `HMAC-${algo}` : algo}
                                </span>
                                <CopyButton
                                    text={hashes[algo]}
                                    className="h-7 px-2.5 text-[11px]"
                                />
                            </div>
                            <code className="block break-all text-[11px] opacity-90">
                                {hashes[algo]}
                            </code>
                        </div>
                    ))}
                </NeoCard>
            </div>

            <NeoCard className="space-y-3 p-5">
                <h2 className="text-sm font-bold">Comparador de Checksum</h2>
                <input
                    type="text"
                    value={compareHash}
                    onChange={(e) => setCompareHash(e.target.value)}
                    placeholder="Cole um hash esperado para verificar integridade..."
                    className="neo-input text-xs"
                />
                {matchStatus !== null && (
                    <div
                        className={cn(
                            'flex items-center gap-2 rounded-base border-[2px] border-neo-border px-3 py-2 text-xs font-bold',
                            matchStatus
                                ? 'bg-[#4ade80] text-black'
                                : 'bg-red-600 text-white',
                        )}
                    >
                        {matchStatus ? (
                            <>
                                <CheckCircle className="h-4 w-4" weight="fill" />
                                Integridade confirmada! Bate exatamente com {matchStatus}.
                            </>
                        ) : (
                            <>
                                <XCircle className="h-4 w-4" weight="fill" />
                                Hash diferente de todos os algoritmos calculados.
                            </>
                        )}
                    </div>
                )}
            </NeoCard>
        </div>
    );
}
