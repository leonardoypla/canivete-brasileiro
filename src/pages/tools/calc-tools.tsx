import { useMemo, useState } from 'react';
import {
    CopyButton,
    NeoBadge,
    NeoCard,
} from '@/components/neo/neo-primitives';
import {
    calculateCltVsPj,
    calculateHourlyRate,
    formatBRL,
    gcd,
    generateCssClamp,
} from '@/lib/tools/calc';
import { cn } from '@/lib/utils';

// 16. Calculadora PJ vs. CLT & Valor Hora/Projeto (BR)
export function PjCltTool() {
    const [tab, setTab] = useState<'compare' | 'hourly'>('compare');

    // CLT vs PJ
    const [cltGross, setCltGross] = useState(8000);
    const [cltBenefits, setCltBenefits] = useState(1400);
    const [pjGross, setPjGross] = useState(12500);
    const [pjTax, setPjTax] = useState(6);
    const [pjCosts, setPjCosts] = useState(900);

    // Valor Hora
    const [desiredNet, setDesiredNet] = useState(10000);
    const [hoursWeek, setHoursWeek] = useState(32);
    const [vacationWeeks, setVacationWeeks] = useState(4);
    const [hourlyTax, setHourlyTax] = useState(6);
    const [fixedCosts, setFixedCosts] = useState(800);
    const [margin, setMargin] = useState(15);

    const compare = useMemo(
        () =>
            calculateCltVsPj({
                cltGrossMonthly: cltGross,
                cltBenefitsMonthly: cltBenefits,
                pjGrossMonthly: pjGross,
                pjTaxRatePercent: pjTax,
                pjMonthlyCosts: pjCosts,
            }),
        [cltGross, cltBenefits, pjGross, pjTax, pjCosts],
    );

    const hourly = useMemo(
        () =>
            calculateHourlyRate({
                desiredNetMonthly: desiredNet,
                hoursPerWeek: hoursWeek,
                vacationWeeksPerYear: vacationWeeks,
                taxRatePercent: hourlyTax,
                fixedMonthlyCosts: fixedCosts,
                safetyMarginPercent: margin,
            }),
        [desiredNet, hoursWeek, vacationWeeks, hourlyTax, fixedCosts, margin],
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap gap-2">
                <button
                    type="button"
                    onClick={() => setTab('compare')}
                    className={cn(
                        'cursor-pointer rounded-base border-[2px] border-neo-border px-3.5 py-1.5 text-xs font-bold',
                        tab === 'compare'
                            ? 'bg-main text-white shadow-neo-sm'
                            : 'bg-bg text-neo-text',
                    )}
                >
                    Comparador CLT vs. PJ
                </button>
                <button
                    type="button"
                    onClick={() => setTab('hourly')}
                    className={cn(
                        'cursor-pointer rounded-base border-[2px] border-neo-border px-3.5 py-1.5 text-xs font-bold',
                        tab === 'hourly'
                            ? 'bg-cyber-cyan text-black shadow-neo-sm'
                            : 'bg-bg text-neo-text',
                    )}
                >
                    Calculadora Valor Hora / Freela
                </button>
            </div>

            {tab === 'compare' ? (
                <div className="space-y-6">
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                        <NeoCard className="space-y-4 p-5 sm:p-6">
                            <h2 className="text-base font-bold text-main">
                                Proposta CLT
                            </h2>
                            <label className="block text-xs font-bold">
                                Salário Bruto Mensal (R$)
                                <input
                                    type="number"
                                    value={cltGross}
                                    onChange={(e) =>
                                        setCltGross(Number(e.target.value) || 0)
                                    }
                                    className="neo-input mt-1 font-bold"
                                />
                            </label>
                            <label className="block text-xs font-bold">
                                Benefícios Mensais (VR + VA + Plano) (R$)
                                <input
                                    type="number"
                                    value={cltBenefits}
                                    onChange={(e) =>
                                        setCltBenefits(
                                            Number(e.target.value) || 0,
                                        )
                                    }
                                    className="neo-input mt-1 font-bold"
                                />
                            </label>
                            <p className="text-[11px] opacity-75">
                                Considera 13º salário, 1/3 de férias, FGTS (8%)
                                e descontos estimados de INSS + IRRF.
                            </p>
                        </NeoCard>

                        <NeoCard className="space-y-4 p-5 sm:p-6">
                            <h2 className="text-base font-bold text-cyber-cyan">
                                Proposta PJ
                            </h2>
                            <label className="block text-xs font-bold">
                                Faturamento Bruto Mensal (R$)
                                <input
                                    type="number"
                                    value={pjGross}
                                    onChange={(e) =>
                                        setPjGross(Number(e.target.value) || 0)
                                    }
                                    className="neo-input mt-1 font-bold"
                                />
                            </label>
                            <div className="grid grid-cols-2 gap-3">
                                <label className="block text-xs font-bold">
                                    Imposto (% Simples)
                                    <input
                                        type="number"
                                        step={0.5}
                                        value={pjTax}
                                        onChange={(e) =>
                                            setPjTax(Number(e.target.value) || 0)
                                        }
                                        className="neo-input mt-1 font-bold"
                                    />
                                </label>
                                <label className="block text-xs font-bold">
                                    Custos Fixos (Contab/Plano)
                                    <input
                                        type="number"
                                        value={pjCosts}
                                        onChange={(e) =>
                                            setPjCosts(
                                                Number(e.target.value) || 0,
                                            )
                                        }
                                        className="neo-input mt-1 font-bold"
                                    />
                                </label>
                            </div>
                        </NeoCard>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <NeoCard className="bg-neo-card p-5">
                            <p className="text-xs font-bold uppercase opacity-75">
                                CLT Equivalente / Mês
                            </p>
                            <p className="mt-2 text-2xl font-bold">
                                {formatBRL(compare.cltEquivalentMonthly)}
                            </p>
                            <p className="mt-1 text-xs opacity-75">
                                Anual: {formatBRL(compare.cltTotalAnnualPackage)}
                            </p>
                        </NeoCard>

                        <NeoCard className="bg-cyber-cyan p-5 text-black">
                            <p className="text-xs font-bold uppercase opacity-80">
                                PJ Líquido / Mês
                            </p>
                            <p className="mt-2 text-2xl font-bold">
                                {formatBRL(compare.pjEquivalentMonthly)}
                            </p>
                            <p className="mt-1 text-xs opacity-80">
                                Anual: {formatBRL(compare.pjTotalAnnual)}
                            </p>
                        </NeoCard>

                        <NeoCard className="bg-neo-secondary p-5 text-black">
                            <div className="flex items-center justify-between">
                                <p className="text-xs font-bold uppercase">
                                    Veredito
                                </p>
                                <NeoBadge tone="main">{compare.winner}</NeoBadge>
                            </div>
                            <p className="mt-2 text-lg font-bold">
                                {compare.diffMonthly >= 0 ? '+' : ''}
                                {formatBRL(compare.diffMonthly)}/mês no PJ
                            </p>
                            <p className="mt-1 text-[11px]">
                                Paridade exata: PJ de{' '}
                                <strong>
                                    {formatBRL(compare.suggestedPjForParity)}
                                </strong>
                            </p>
                        </NeoCard>
                    </div>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    <NeoCard className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 sm:p-6">
                        {[
                            ['Meta Líquida Mensal (R$)', desiredNet, setDesiredNet],
                            ['Horas faturáveis / semana', hoursWeek, setHoursWeek],
                            ['Semanas de férias / ano', vacationWeeks, setVacationWeeks],
                            ['Imposto estimado (%)', hourlyTax, setHourlyTax],
                            ['Custos fixos mensais (R$)', fixedCosts, setFixedCosts],
                            ['Margem de segurança (%)', margin, setMargin],
                        ].map(([label, val, setter]) => (
                            <label key={String(label)} className="block text-xs font-bold">
                                {String(label)}
                                <input
                                    type="number"
                                    value={Number(val)}
                                    onChange={(e) =>
                                        (setter as (v: number) => void)(
                                            Number(e.target.value) || 0,
                                        )
                                    }
                                    className="neo-input mt-1 font-bold"
                                />
                            </label>
                        ))}
                    </NeoCard>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <NeoCard className="bg-main p-5 text-white">
                            <p className="text-xs font-bold uppercase opacity-85">
                                Valor Hora Ideal
                            </p>
                            <p className="mt-2 text-3xl font-bold">
                                {formatBRL(hourly.hourlyRate)}
                            </p>
                        </NeoCard>
                        <NeoCard className="bg-cyber-cyan p-5 text-black">
                            <p className="text-xs font-bold uppercase opacity-85">
                                Diária (8 horas)
                            </p>
                            <p className="mt-2 text-3xl font-bold">
                                {formatBRL(hourly.dayRate)}
                            </p>
                        </NeoCard>
                        <NeoCard className="bg-neo-secondary p-5 text-black">
                            <p className="text-xs font-bold uppercase opacity-85">
                                Faturamento Bruto / Mês
                            </p>
                            <p className="mt-2 text-2xl font-bold">
                                {formatBRL(hourly.grossMonthlyNeeded)}
                            </p>
                        </NeoCard>
                        <NeoCard className="bg-neo-card p-5">
                            <p className="text-xs font-bold uppercase opacity-75">
                                Horas Faturáveis / Mês
                            </p>
                            <p className="mt-2 text-2xl font-bold">
                                {hourly.billableHoursPerMonth.toFixed(1)}h
                            </p>
                        </NeoCard>
                    </div>
                </div>
            )}
        </div>
    );
}

// 17. Proporção, Aspect Ratio & Regra de 3
export function ProporcaoRegra3Tool() {
    // Regra de 3: A -> B, C -> X
    const [a, setA] = useState(100);
    const [b, setB] = useState(250);
    const [c, setC] = useState(35);

    // Aspect Ratio
    const [ratioW, setRatioW] = useState(16);
    const [ratioH, setRatioH] = useState(9);
    const [width, setWidth] = useState(1920);
    const [height, setHeight] = useState(1080);

    const x = a !== 0 ? (b * c) / a : 0;

    const handleWidthChange = (nextW: number) => {
        setWidth(nextW);
        setHeight(Math.round((nextW * ratioH) / Math.max(1, ratioW)));
    };

    const handleHeightChange = (nextH: number) => {
        setHeight(nextH);
        setWidth(Math.round((nextH * ratioW) / Math.max(1, ratioH)));
    };

    const simplified = useMemo(() => {
        const g = gcd(width, height);
        return `${Math.round(width / g)}:${Math.round(height / g)}`;
    }, [width, height]);

    return (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <NeoCard className="space-y-4 p-5 sm:p-6">
                <h2 className="text-base font-bold">Regra de 3 Simples</h2>
                <div className="grid grid-cols-2 gap-3">
                    <label className="text-xs font-bold">
                        Valor A
                        <input
                            type="number"
                            value={a}
                            onChange={(e) => setA(Number(e.target.value))}
                            className="neo-input mt-1 font-bold"
                        />
                    </label>
                    <label className="text-xs font-bold">
                        Está para B
                        <input
                            type="number"
                            value={b}
                            onChange={(e) => setB(Number(e.target.value))}
                            className="neo-input mt-1 font-bold"
                        />
                    </label>
                    <label className="text-xs font-bold">
                        Assim como C
                        <input
                            type="number"
                            value={c}
                            onChange={(e) => setC(Number(e.target.value))}
                            className="neo-input mt-1 font-bold"
                        />
                    </label>
                    <div className="flex flex-col justify-end">
                        <span className="text-xs font-bold">Resultado (X)</span>
                        <div className="mt-1 flex h-[38px] items-center justify-between rounded-base border-[2px] border-neo-border bg-neo-secondary px-3 font-bold text-black">
                            <span>{Number(x.toFixed(4))}</span>
                            <CopyButton
                                text={String(Number(x.toFixed(4)))}
                                label=""
                                copiedLabel=""
                                className="h-6 w-6 p-0"
                            />
                        </div>
                    </div>
                </div>
            </NeoCard>

            <NeoCard className="space-y-4 p-5 sm:p-6">
                <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold">
                        Calculadora de Aspect Ratio
                    </h2>
                    <NeoBadge tone="cyan">{simplified}</NeoBadge>
                </div>

                <div className="flex flex-wrap gap-1.5">
                    {[
                        [16, 9],
                        [9, 16],
                        [4, 3],
                        [1, 1],
                        [21, 9],
                    ].map(([rw, rh]) => (
                        <button
                            key={`${rw}:${rh}`}
                            type="button"
                            onClick={() => {
                                setRatioW(rw);
                                setRatioH(rh);
                                setHeight(Math.round((width * rh) / rw));
                            }}
                            className={cn(
                                'cursor-pointer rounded-base border-[2px] border-neo-border px-2.5 py-1 text-xs font-bold',
                                ratioW === rw && ratioH === rh
                                    ? 'bg-main text-white shadow-neo-sm'
                                    : 'bg-bg text-neo-text',
                            )}
                        >
                            {rw}:{rh}
                        </button>
                    ))}
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <label className="text-xs font-bold">
                        Largura (px)
                        <input
                            type="number"
                            value={width}
                            onChange={(e) =>
                                handleWidthChange(Number(e.target.value) || 0)
                            }
                            className="neo-input mt-1 font-bold"
                        />
                    </label>
                    <label className="text-xs font-bold">
                        Altura (px)
                        <input
                            type="number"
                            value={height}
                            onChange={(e) =>
                                handleHeightChange(Number(e.target.value) || 0)
                            }
                            className="neo-input mt-1 font-bold"
                        />
                    </label>
                </div>
            </NeoCard>
        </div>
    );
}

// 18. Unidades CSS (px/rem/em/vw) & Gerador de clamp()
export function CssClampTool() {
    const [rootPx, setRootPx] = useState(16);
    const [pxVal, setPxVal] = useState(24);
    const [viewportPx, setViewportPx] = useState(1440);

    const [minPx, setMinPx] = useState(18);
    const [maxPx, setMaxPx] = useState(36);
    const [minVp, setMinVp] = useState(375);
    const [maxVp, setMaxVp] = useState(1280);

    const clampResult = useMemo(
        () =>
            generateCssClamp({
                minPx,
                maxPx,
                minViewportPx: minVp,
                maxViewportPx: maxVp,
                rootPx,
            }),
        [minPx, maxPx, minVp, maxVp, rootPx],
    );

    const remVal = (pxVal / Math.max(1, rootPx)).toFixed(4).replace(/\.?0+$/, '');
    const vwVal = ((pxVal / Math.max(1, viewportPx)) * 100).toFixed(3);

    return (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <NeoCard className="space-y-4 p-5 sm:p-6">
                <h2 className="text-base font-bold">
                    Conversor Rápido (px ↔ rem ↔ vw)
                </h2>
                <div className="grid grid-cols-3 gap-3">
                    <label className="text-xs font-bold">
                        Valor (px)
                        <input
                            type="number"
                            value={pxVal}
                            onChange={(e) => setPxVal(Number(e.target.value) || 0)}
                            className="neo-input mt-1 font-bold"
                        />
                    </label>
                    <label className="text-xs font-bold">
                        Base root (px)
                        <input
                            type="number"
                            value={rootPx}
                            onChange={(e) =>
                                setRootPx(Math.max(1, Number(e.target.value) || 16))
                            }
                            className="neo-input mt-1 font-bold"
                        />
                    </label>
                    <label className="text-xs font-bold">
                        Viewport (px)
                        <input
                            type="number"
                            value={viewportPx}
                            onChange={(e) =>
                                setViewportPx(
                                    Math.max(1, Number(e.target.value) || 1440),
                                )
                            }
                            className="neo-input mt-1 font-bold"
                        />
                    </label>
                </div>

                <div className="space-y-2">
                    {[
                        ['REM', `${remVal}rem`],
                        ['EM', `${remVal}em`],
                        ['VW', `${vwVal}vw`],
                    ].map(([lbl, v]) => (
                        <div
                            key={lbl}
                            className="flex items-center justify-between rounded-base border-[2px] border-neo-border bg-bg px-3 py-2 text-xs font-bold"
                        >
                            <span>
                                {lbl}: <strong className="text-main">{v}</strong>
                            </span>
                            <CopyButton
                                text={v}
                                className="h-7 px-2.5 text-[11px]"
                            />
                        </div>
                    ))}
                </div>
            </NeoCard>

            <NeoCard className="space-y-4 p-5 sm:p-6">
                <h2 className="text-base font-bold">
                    Gerador de CSS <code className="text-main">clamp()</code>
                </h2>
                <div className="grid grid-cols-2 gap-3">
                    <label className="text-xs font-bold">
                        Tamanho Mín (px)
                        <input
                            type="number"
                            value={minPx}
                            onChange={(e) => setMinPx(Number(e.target.value) || 0)}
                            className="neo-input mt-1 font-bold"
                        />
                    </label>
                    <label className="text-xs font-bold">
                        Tamanho Máx (px)
                        <input
                            type="number"
                            value={maxPx}
                            onChange={(e) => setMaxPx(Number(e.target.value) || 0)}
                            className="neo-input mt-1 font-bold"
                        />
                    </label>
                    <label className="text-xs font-bold">
                        Viewport Mín (px)
                        <input
                            type="number"
                            value={minVp}
                            onChange={(e) => setMinVp(Number(e.target.value) || 320)}
                            className="neo-input mt-1 font-bold"
                        />
                    </label>
                    <label className="text-xs font-bold">
                        Viewport Máx (px)
                        <input
                            type="number"
                            value={maxVp}
                            onChange={(e) => setMaxVp(Number(e.target.value) || 1280)}
                            className="neo-input mt-1 font-bold"
                        />
                    </label>
                </div>

                <div className="space-y-3 rounded-base border-[3px] border-neo-border bg-[#0a1711] p-4 text-white">
                    <p className="text-[10px] font-bold tracking-widest text-cyber-cyan uppercase">
                        CSS PRONTO
                    </p>
                    <code className="block break-all text-sm font-bold text-neo-secondary">
                        font-size: {clampResult.clampCss};
                    </code>
                    <CopyButton
                        text={clampResult.clampCss}
                        label="Copiar clamp()"
                        variant="cyber"
                    />
                </div>
            </NeoCard>
        </div>
    );
}
