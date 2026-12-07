import {
    ArrowsClockwise,
    CheckCircle,
    CreditCard,
    MagnifyingGlass,
    WhatsappLogo,
    XCircle,
} from '@phosphor-icons/react';
import { useMemo, useState } from 'react';
import {
    CopyButton,
    NeoBadge,
    NeoButton,
    NeoCard,
    NeoToggle,
} from '@/components/neo/neo-primitives';
import {
    BR_STATES,
    buildWhatsAppLink,
    CARD_BRANDS,
    type CardBrand,
    CPF_REGIONS,
    detectCardBrand,
    formatBrPhone,
    formatCardNumber,
    formatCep,
    generateCnpj,
    generateCpf,
    generateMockPerson,
    generateTestCard,
    luhnCheck,
    type MockPersonBR,
    peopleToCsv,
    peopleToSql,
    validateCnpj,
    validateCpf,
} from '@/lib/tools/br';
import { cn } from '@/lib/utils';

// 1. CPF & CNPJ (Clássico + Alfanumérico 2026)
export function CpfCnpjTool() {
    const [mode, setMode] = useState<'cpf' | 'cnpj' | 'cnpj-alpha'>('cpf');
    const [masked, setMasked] = useState(true);
    const [region, setRegion] = useState('');
    const [qty, setQty] = useState(5);
    const [list, setList] = useState<string[]>(() =>
        Array.from({ length: 5 }, () => generateCpf(true)),
    );
    const [validateInput, setValidateInput] = useState('');

    const regenerate = (
        nextMode = mode,
        nextMasked = masked,
        nextRegion = region,
        nextQty = qty,
    ) => {
        const count = Math.max(1, Math.min(50, nextQty));
        const items = Array.from({ length: count }, () => {
            if (nextMode === 'cpf') return generateCpf(nextMasked, nextRegion);
            if (nextMode === 'cnpj') return generateCnpj(nextMasked, false);
            return generateCnpj(nextMasked, true);
        });
        setList(items);
    };

    const validationResult = useMemo(() => {
        const raw = validateInput.trim();
        if (!raw) return null;
        const alnum = raw.replace(/[^A-Za-z0-9]/g, '');
        if (alnum.length <= 11 && /^\d+$/.test(alnum)) {
            return { docType: 'CPF', ...validateCpf(raw) };
        }
        return { docType: 'CNPJ', ...validateCnpj(raw) };
    }, [validateInput]);

    return (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
            <NeoCard className="space-y-5 p-5 sm:p-6 xl:col-span-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-base font-bold">Gerador em Lote</h2>
                    <NeoBadge tone="cyan">Dígitos Verificadores Reais</NeoBadge>
                </div>

                <div className="flex flex-wrap gap-2">
                    {(
                        [
                            ['cpf', 'CPF'],
                            ['cnpj', 'CNPJ Clássico'],
                            ['cnpj-alpha', 'CNPJ Alfanumérico (2026)'],
                        ] as const
                    ).map(([key, label]) => (
                        <button
                            key={key}
                            type="button"
                            onClick={() => {
                                setMode(key);
                                regenerate(key, masked, region, qty);
                            }}
                            className={cn(
                                'cursor-pointer rounded-base border-[2px] border-neo-border px-3 py-1.5 text-xs font-bold transition-colors',
                                mode === key
                                    ? 'bg-main text-white shadow-neo-sm'
                                    : 'bg-bg text-neo-text hover:bg-main/15',
                            )}
                        >
                            {label}
                        </button>
                    ))}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <NeoToggle
                        checked={masked}
                        onChange={(v) => {
                            setMasked(v);
                            regenerate(mode, v, region, qty);
                        }}
                        label="Com pontuação"
                    />

                    <label className="flex items-center gap-2 text-xs font-bold">
                        Qtd:
                        <input
                            type="number"
                            min={1}
                            max={50}
                            value={qty}
                            onChange={(e) => {
                                const n = Number(e.target.value) || 1;
                                setQty(n);
                                regenerate(mode, masked, region, n);
                            }}
                            className="neo-input w-20 py-1 text-center"
                        />
                    </label>

                    {mode === 'cpf' && (
                        <select
                            value={region}
                            onChange={(e) => {
                                setRegion(e.target.value);
                                regenerate(mode, masked, e.target.value, qty);
                            }}
                            className="neo-select py-1.5 text-xs"
                        >
                            {CPF_REGIONS.map((r) => (
                                <option key={r.digit} value={r.digit}>
                                    {r.label}
                                </option>
                            ))}
                        </select>
                    )}
                </div>

                <div className="flex flex-wrap gap-2">
                    <NeoButton
                        type="button"
                        onClick={() => regenerate()}
                        className="h-9 px-4 text-xs"
                    >
                        <ArrowsClockwise className="h-4 w-4" />
                        Gerar Novos
                    </NeoButton>
                    <CopyButton
                        text={list.join('\n')}
                        label={`Copiar Todos (${list.length})`}
                        variant="secondary"
                    />
                </div>

                <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
                    {list.map((doc, idx) => (
                        <div
                            key={`${doc}-${idx}`}
                            className="flex items-center justify-between gap-3 rounded-base border-[2px] border-neo-border bg-bg px-3 py-2"
                        >
                            <code className="text-sm font-bold tracking-wide">
                                {doc}
                            </code>
                            <CopyButton text={doc} className="h-7 px-2.5 text-[11px]" />
                        </div>
                    ))}
                </div>
            </NeoCard>

            <NeoCard className="flex flex-col gap-4 p-5 sm:p-6 xl:col-span-2">
                <div>
                    <h2 className="text-base font-bold">Validador Instantâneo</h2>
                    <p className="mt-1 text-xs opacity-75">
                        Aceita CPF, CNPJ numérico ou CNPJ Alfanumérico (regra
                        ASCII − 48 da Receita Federal).
                    </p>
                </div>

                <input
                    type="text"
                    value={validateInput}
                    onChange={(e) => setValidateInput(e.target.value)}
                    placeholder="Cole um CPF ou CNPJ aqui..."
                    className="neo-input font-bold"
                />

                {validationResult ? (
                    <div
                        className={cn(
                            'rounded-base border-[3px] border-neo-border p-4 shadow-neo-sm',
                            validationResult.valid
                                ? 'bg-[#4ade80] text-black'
                                : 'bg-red-600 text-white',
                        )}
                    >
                        <div className="flex items-center gap-2 text-sm font-bold">
                            {validationResult.valid ? (
                                <CheckCircle className="h-5 w-5 shrink-0" weight="fill" />
                            ) : (
                                <XCircle className="h-5 w-5 shrink-0" weight="fill" />
                            )}
                            <span>
                                {validationResult.docType}{' '}
                                {validationResult.valid ? 'VÁLIDO' : 'INVÁLIDO'}
                            </span>
                        </div>
                        <p className="mt-2 text-xs leading-relaxed font-bold">
                            {validationResult.reason}
                        </p>
                        {'region' in validationResult &&
                            validationResult.region && (
                                <p className="mt-1 text-[11px] opacity-85">
                                    Região fiscal: {validationResult.region}
                                </p>
                            )}
                    </div>
                ) : (
                    <div className="rounded-base border-[2px] border-dashed border-neo-border/50 bg-bg/60 p-4 text-xs opacity-75">
                        Dica: clique em um item gerado ou digite qualquer número
                        para conferir os dígitos verificadores.
                    </div>
                )}

                <div className="mt-auto rounded-base border-[2px] border-neo-border bg-bg p-3 text-[11px] leading-relaxed opacity-85">
                    <strong className="text-main">Novo CNPJ 2026:</strong>{' '}
                    mantém 14 posições, mas as 12 primeiras passam a aceitar
                    letras <code className="font-bold">A–Z</code> além de{' '}
                    <code className="font-bold">0–9</code>. Os 2 DVs continuam
                    numéricos.
                </div>
            </NeoCard>
        </div>
    );
}

// 2. Pessoa Brasileira Mock
export function PessoaBrTool() {
    const [uf, setUf] = useState('');
    const [qty, setQty] = useState(1);
    const [people, setPeople] = useState<MockPersonBR[]>(() => [
        generateMockPerson(''),
    ]);
    const [exportFormat, setExportFormat] = useState<'json' | 'csv' | 'sql'>(
        'json',
    );

    const regenerate = (nextUf = uf, nextQty = qty) => {
        const count = Math.max(1, Math.min(25, nextQty));
        setPeople(Array.from({ length: count }, () => generateMockPerson(nextUf)));
    };

    const exportText = useMemo(() => {
        if (exportFormat === 'json') return JSON.stringify(people, null, 2);
        if (exportFormat === 'csv') return peopleToCsv(people);
        return peopleToSql(people);
    }, [people, exportFormat]);

    const first = people[0];

    return (
        <div className="space-y-6">
            <NeoCard className="flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5">
                <div className="flex flex-wrap items-center gap-3">
                    <label className="flex items-center gap-2 text-xs font-bold">
                        UF:
                        <select
                            value={uf}
                            onChange={(e) => {
                                setUf(e.target.value);
                                regenerate(e.target.value, qty);
                            }}
                            className="neo-select py-1.5 text-xs"
                        >
                            <option value="">Aleatório</option>
                            {BR_STATES.map((s) => (
                                <option key={s.uf} value={s.uf}>
                                    {s.uf} — {s.city}
                                </option>
                            ))}
                        </select>
                    </label>

                    <label className="flex items-center gap-2 text-xs font-bold">
                        Perfis:
                        <input
                            type="number"
                            min={1}
                            max={25}
                            value={qty}
                            onChange={(e) => {
                                const n = Number(e.target.value) || 1;
                                setQty(n);
                                regenerate(uf, n);
                            }}
                            className="neo-input w-20 py-1 text-center"
                        />
                    </label>
                </div>

                <NeoButton
                    type="button"
                    onClick={() => regenerate()}
                    className="h-9 px-4 text-xs"
                >
                    <ArrowsClockwise className="h-4 w-4" />
                    Gerar Novo Perfil
                </NeoButton>
            </NeoCard>

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                {first && (
                    <NeoCard className="space-y-3 p-5 sm:p-6">
                        <div className="flex items-center justify-between gap-2">
                            <h2 className="text-base font-bold">
                                Perfil em Destaque (#1 de {people.length})
                            </h2>
                            <NeoBadge tone="green">{first.uf}</NeoBadge>
                        </div>

                        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                            {(
                                [
                                    ['Nome', first.nome],
                                    ['CPF (Válido)', first.cpf],
                                    ['RG', first.rg],
                                    ['Nascimento', `${first.nascimento} (${first.idade} anos)`],
                                    ['E-mail', first.email],
                                    ['Celular', first.celular],
                                    ['CEP', first.cep],
                                    ['Profissão', first.profissao],
                                    [
                                        'Endereço',
                                        `${first.logradouro}, ${first.bairro} — ${first.cidade}/${first.uf}`,
                                    ],
                                ] as const
                            ).map(([label, val]) => (
                                <div
                                    key={label}
                                    className={cn(
                                        'flex items-center justify-between gap-2 rounded-base border-[2px] border-neo-border bg-bg px-3 py-2',
                                        label === 'Endereço' && 'sm:col-span-2',
                                    )}
                                >
                                    <div className="min-w-0">
                                        <p className="text-[10px] font-bold uppercase opacity-65">
                                            {label}
                                        </p>
                                        <p className="truncate text-xs font-bold">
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
                    </NeoCard>
                )}

                <NeoCard className="flex flex-col gap-3 p-5 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex gap-1.5">
                            {(['json', 'csv', 'sql'] as const).map((fmt) => (
                                <button
                                    key={fmt}
                                    type="button"
                                    onClick={() => setExportFormat(fmt)}
                                    className={cn(
                                        'cursor-pointer rounded-base border-[2px] border-neo-border px-2.5 py-1 text-xs font-bold uppercase',
                                        exportFormat === fmt
                                            ? 'bg-cyber-cyan text-black shadow-neo-sm'
                                            : 'bg-bg text-neo-text',
                                    )}
                                >
                                    {fmt}
                                </button>
                            ))}
                        </div>
                        <CopyButton
                            text={exportText}
                            label={`Copiar ${exportFormat.toUpperCase()}`}
                            variant="secondary"
                        />
                    </div>

                    <pre className="max-h-96 flex-1 overflow-auto rounded-base border-[2px] border-neo-border bg-bg p-3 text-xs leading-relaxed">
                        {exportText}
                    </pre>
                </NeoCard>
            </div>
        </div>
    );
}

// 3. Cartão de Teste (Luhn)
export function CartaoLuhnTool() {
    const [brand, setBrand] = useState<CardBrand>('visa');
    const [card, setCard] = useState(() => generateTestCard('visa'));
    const [checkInput, setCheckInput] = useState('');

    const checkResult = useMemo(() => {
        const clean = checkInput.replace(/\D/g, '');
        if (!clean) return null;
        return {
            valid: luhnCheck(clean),
            brand: detectCardBrand(clean),
            length: clean.length,
        };
    }, [checkInput]);

    return (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <NeoCard className="space-y-5 p-5 sm:p-6">
                <div className="flex flex-wrap gap-2">
                    {CARD_BRANDS.map((b) => (
                        <button
                            key={b.key}
                            type="button"
                            onClick={() => {
                                setBrand(b.key);
                                setCard(generateTestCard(b.key));
                            }}
                            className={cn(
                                'cursor-pointer rounded-base border-[2px] border-neo-border px-3 py-1.5 text-xs font-bold',
                                brand === b.key
                                    ? 'bg-main text-white shadow-neo-sm'
                                    : 'bg-bg text-neo-text hover:bg-main/15',
                            )}
                        >
                            {b.label}
                        </button>
                    ))}
                </div>

                {/* Cartão Visual Brasil Cyber */}
                <div className="relative overflow-hidden rounded-base border-[3px] border-neo-border bg-[#0a1711] p-6 text-white shadow-cyber">
                    <div className="neo-scanlines pointer-events-none absolute inset-0" />
                    <div className="relative z-10 space-y-6">
                        <div className="flex items-center justify-between">
                            <span className="rounded border border-cyber-cyan/60 bg-black/50 px-2 py-0.5 text-[10px] font-bold tracking-widest text-cyber-cyan uppercase">
                                TEST CARD // LUHN OK
                            </span>
                            <CreditCard className="h-6 w-6 text-neo-secondary" />
                        </div>
                        <p className="text-lg font-bold tracking-widest sm:text-2xl">
                            {card.number}
                        </p>
                        <div className="flex items-end justify-between text-xs">
                            <div>
                                <p className="text-[10px] text-cyber-cyan/80 uppercase">
                                    Bandeira
                                </p>
                                <p className="font-bold">{card.brand}</p>
                            </div>
                            <div>
                                <p className="text-[10px] text-cyber-cyan/80 uppercase">
                                    Validade
                                </p>
                                <p className="font-bold">{card.expiry}</p>
                            </div>
                            <div>
                                <p className="text-[10px] text-cyber-cyan/80 uppercase">
                                    CVV
                                </p>
                                <p className="font-bold">{card.cvv}</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex flex-wrap gap-2">
                    <NeoButton
                        type="button"
                        onClick={() => setCard(generateTestCard(brand))}
                        className="h-9 px-4 text-xs"
                    >
                        <ArrowsClockwise className="h-4 w-4" />
                        Gerar Outro
                    </NeoButton>
                    <CopyButton
                        text={card.rawNumber}
                        label="Copiar Número"
                        variant="secondary"
                    />
                    <CopyButton
                        text={`${card.number} | ${card.expiry} | CVV ${card.cvv}`}
                        label="Copiar Tudo"
                    />
                </div>
            </NeoCard>

            <NeoCard className="space-y-4 p-5 sm:p-6">
                <h2 className="text-base font-bold">Validador Algoritmo de Luhn</h2>
                <p className="text-xs opacity-75">
                    Verifique se qualquer número de cartão de teste passa na
                    checksum Luhn (Mod 10) e descubra a bandeira.
                </p>
                <input
                    type="text"
                    value={checkInput}
                    onChange={(e) =>
                        setCheckInput(formatCardNumber(e.target.value))
                    }
                    placeholder="4539 1234 5678 9012"
                    className="neo-input font-bold tracking-wider"
                />
                {checkResult && (
                    <div
                        className={cn(
                            'rounded-base border-[3px] border-neo-border p-4 shadow-neo-sm',
                            checkResult.valid
                                ? 'bg-[#4ade80] text-black'
                                : 'bg-red-600 text-white',
                        )}
                    >
                        <p className="text-sm font-bold">
                            {checkResult.valid
                                ? 'Luhn VÁLIDO ✓'
                                : 'Luhn INVÁLIDO ✗'}
                        </p>
                        <p className="mt-1 text-xs">
                            Bandeira detectada: <strong>{checkResult.brand}</strong>{' '}
                            ({checkResult.length} dígitos)
                        </p>
                    </div>
                )}
            </NeoCard>
        </div>
    );
}

// 4. CEP, Telefone BR & WhatsApp
export function CepTelefoneTool() {
    const [cep, setCep] = useState('01310-100');
    const [cepLoading, setCepLoading] = useState(false);
    const [cepError, setCepError] = useState<string | null>(null);
    const [cepData, setCepData] = useState<Record<string, string> | null>(null);

    const [phone, setPhone] = useState('(71) 99999-8888');
    const [waMsg, setWaMsg] = useState('Olá! Vim pelo Canivete Brasileiro.');

    const handleLookupCep = async () => {
        const digits = cep.replace(/\D/g, '');
        if (digits.length !== 8) {
            setCepError('Digite um CEP válido com 8 dígitos.');
            return;
        }
        setCepLoading(true);
        setCepError(null);
        try {
            let res = await fetch(
                `https://brasilapi.com.br/api/cep/v1/${digits}`,
            );
            if (!res.ok) {
                res = await fetch(`https://viacep.com.br/ws/${digits}/json/`);
            }
            const json = (await res.json()) as Record<string, string>;
            if ('erro' in json || 'errors' in json) {
                throw new Error('CEP não encontrado.');
            }
            setCepData({
                cep: formatCep(digits),
                logradouro: json.street ?? json.logradouro ?? '-',
                bairro: json.neighborhood ?? json.bairro ?? '-',
                cidade: json.city ?? json.localidade ?? '-',
                uf: json.state ?? json.uf ?? '-',
            });
        } catch {
            setCepError('Não foi possível consultar o CEP agora.');
            setCepData(null);
        } finally {
            setCepLoading(false);
        }
    };

    const waLink = useMemo(() => buildWhatsAppLink(phone, waMsg), [phone, waMsg]);

    return (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <NeoCard className="space-y-4 p-5 sm:p-6">
                <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold">Consulta Real de CEP</h2>
                    <NeoBadge tone="cyan">BrasilAPI / ViaCEP</NeoBadge>
                </div>

                <div className="flex gap-2">
                    <input
                        type="text"
                        value={cep}
                        onChange={(e) => setCep(formatCep(e.target.value))}
                        onKeyDown={(e) =>
                            e.key === 'Enter' && void handleLookupCep()
                        }
                        placeholder="00000-000"
                        className="neo-input font-bold"
                    />
                    <NeoButton
                        type="button"
                        onClick={() => void handleLookupCep()}
                        disabled={cepLoading}
                        className="h-10 shrink-0 px-4 text-xs"
                    >
                        <MagnifyingGlass className="h-4 w-4" />
                        {cepLoading ? 'Buscando...' : 'Buscar'}
                    </NeoButton>
                </div>

                {cepError && (
                    <p className="rounded-base border-[2px] border-neo-border bg-red-600 p-3 text-xs font-bold text-white">
                        {cepError}
                    </p>
                )}

                {cepData && (
                    <div className="space-y-2 rounded-base border-[2px] border-neo-border bg-bg p-4 text-xs">
                        {Object.entries(cepData).map(([k, v]) => (
                            <div
                                key={k}
                                className="flex items-center justify-between border-b border-neo-border/20 pb-1 last:border-0 last:pb-0"
                            >
                                <span className="font-bold uppercase opacity-65">
                                    {k}
                                </span>
                                <span className="font-bold">{v}</span>
                            </div>
                        ))}
                        <div className="pt-2">
                            <CopyButton
                                text={JSON.stringify(cepData, null, 2)}
                                label="Copiar JSON"
                                variant="secondary"
                            />
                        </div>
                    </div>
                )}
            </NeoCard>

            <NeoCard className="space-y-4 p-5 sm:p-6">
                <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold">
                        Telefone BR & Link WhatsApp
                    </h2>
                    <NeoBadge tone="green">wa.me</NeoBadge>
                </div>

                <div className="space-y-3">
                    <div>
                        <label className="mb-1 block text-xs font-bold">
                            Telefone / Celular (com DDD)
                        </label>
                        <input
                            type="text"
                            value={phone}
                            onChange={(e) =>
                                setPhone(formatBrPhone(e.target.value))
                            }
                            placeholder="(11) 98765-4321"
                            className="neo-input font-bold"
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-xs font-bold">
                            Mensagem inicial (opcional)
                        </label>
                        <textarea
                            rows={2}
                            value={waMsg}
                            onChange={(e) => setWaMsg(e.target.value)}
                            className="neo-textarea"
                        />
                    </div>
                </div>

                {waLink && (
                    <div className="space-y-3 rounded-base border-[2px] border-neo-border bg-bg p-3">
                        <p className="break-all text-xs font-bold text-main">
                            {waLink}
                        </p>
                        <div className="flex flex-wrap gap-2">
                            <CopyButton
                                text={waLink}
                                label="Copiar Link"
                                variant="secondary"
                            />
                            <a
                                href={waLink}
                                target="_blank"
                                rel="noreferrer"
                                className="neo-btn-cyber h-9 px-3 text-xs"
                            >
                                <WhatsappLogo className="h-4 w-4" />
                                Abrir WhatsApp
                            </a>
                        </div>
                    </div>
                )}
            </NeoCard>
        </div>
    );
}
