// 05 // CALC | PJ vs CLT & Valor Hora BR, Proporção/Aspect Ratio/Regra de 3, Unidades CSS & clamp()

export function formatBRL(value: number): string {
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL',
    }).format(Number.isFinite(value) ? value : 0);
}

export interface CltVsPjInput {
    cltGrossMonthly: number;
    cltBenefitsMonthly: number; // VR + VA + Plano de saúde
    pjGrossMonthly: number;
    pjTaxRatePercent: number; // ex: 6% (Anexo III Fator R) ou 15.5% (Anexo V)
    pjMonthlyCosts: number; // contabilidade + INSS pró-labore + plano
}

export interface CltVsPjResult {
    cltNetMonthlyApprox: number;
    cltTotalAnnualPackage: number; // líquido + 13º + 1/3 férias + FGTS + benefícios
    cltEquivalentMonthly: number;
    pjNetMonthly: number;
    pjTotalAnnual: number;
    pjEquivalentMonthly: number;
    winner: 'PJ' | 'CLT' | 'EMPATE';
    diffMonthly: number;
    suggestedPjForParity: number;
}

function approxCltInss(gross: number): number {
    // Estimativa progressiva simplificada (teto ~R$ 951)
    return Math.min(gross * 0.115, 951.62);
}

function approxCltIrrf(base: number): number {
    if (base <= 2259.2) return 0;
    if (base <= 2826.65) return base * 0.075 - 169.44;
    if (base <= 3751.05) return base * 0.15 - 381.44;
    if (base <= 4664.68) return base * 0.225 - 662.77;
    return base * 0.275 - 896.0;
}

export function calculateCltVsPj(input: CltVsPjInput): CltVsPjResult {
    const inss = approxCltInss(input.cltGrossMonthly);
    const irrf = Math.max(0, approxCltIrrf(input.cltGrossMonthly - inss));
    const cltNetMonthlyApprox = Math.max(0, input.cltGrossMonthly - inss - irrf);

    const fgtsAnnual = input.cltGrossMonthly * 0.08 * 13.333;
    const cltTotalAnnualPackage =
        cltNetMonthlyApprox * 13.333 +
        fgtsAnnual +
        input.cltBenefitsMonthly * 12;
    const cltEquivalentMonthly = cltTotalAnnualPackage / 12;

    const pjTax = input.pjGrossMonthly * (input.pjTaxRatePercent / 100);
    const pjNetMonthly = Math.max(0, input.pjGrossMonthly - pjTax - input.pjMonthlyCosts);
    const pjTotalAnnual = pjNetMonthly * 12;
    const pjEquivalentMonthly = pjNetMonthly;

    const diffMonthly = pjEquivalentMonthly - cltEquivalentMonthly;
    const winner =
        Math.abs(diffMonthly) < 50 ? 'EMPATE' : diffMonthly > 0 ? 'PJ' : 'CLT';

    const taxFactor = Math.max(0.1, 1 - input.pjTaxRatePercent / 100);
    const suggestedPjForParity = (cltEquivalentMonthly + input.pjMonthlyCosts) / taxFactor;

    return {
        cltNetMonthlyApprox,
        cltTotalAnnualPackage,
        cltEquivalentMonthly,
        pjNetMonthly,
        pjTotalAnnual,
        pjEquivalentMonthly,
        winner,
        diffMonthly,
        suggestedPjForParity,
    };
}

export function calculateHourlyRate(params: {
    desiredNetMonthly: number;
    hoursPerWeek: number;
    vacationWeeksPerYear: number;
    taxRatePercent: number;
    fixedMonthlyCosts: number;
    safetyMarginPercent: number;
}): {
    billableHoursPerMonth: number;
    grossMonthlyNeeded: number;
    hourlyRate: number;
    dayRate: number;
} {
    const workingWeeks = Math.max(1, 52 - params.vacationWeeksPerYear);
    const billableHoursPerMonth = (workingWeeks * params.hoursPerWeek) / 12;
    const taxFactor = Math.max(0.1, 1 - params.taxRatePercent / 100);
    const baseGross = (params.desiredNetMonthly + params.fixedMonthlyCosts) / taxFactor;
    const grossMonthlyNeeded = baseGross * (1 + params.safetyMarginPercent / 100);
    const hourlyRate = grossMonthlyNeeded / Math.max(1, billableHoursPerMonth);
    return {
        billableHoursPerMonth,
        grossMonthlyNeeded,
        hourlyRate,
        dayRate: hourlyRate * 8,
    };
}

// Regra de 3 & Aspect Ratio
export function gcd(a: number, b: number): number {
    let x = Math.abs(Math.round(a));
    let y = Math.abs(Math.round(b));
    while (y) {
        const t = y;
        y = x % y;
        x = t;
    }
    return x || 1;
}

// CSS clamp()
export function generateCssClamp(params: {
    minPx: number;
    maxPx: number;
    minViewportPx: number;
    maxViewportPx: number;
    rootPx: number;
}): { clampCss: string; slopeVw: number; interceptRem: number } {
    const root = params.rootPx || 16;
    const minRem = params.minPx / root;
    const maxRem = params.maxPx / root;
    const minVw = params.minViewportPx / root;
    const maxVw = params.maxViewportPx / root;

    const slope = (maxRem - minRem) / Math.max(0.01, maxVw - minVw);
    const interceptRem = minRem - slope * minVw;
    const slopeVw = slope * 100;

    const sign = slopeVw >= 0 ? '+' : '-';
    const preferred = `${interceptRem.toFixed(4)}rem ${sign} ${Math.abs(slopeVw).toFixed(4)}vw`;
    const clampCss = `clamp(${minRem.toFixed(4)}rem, ${preferred}, ${maxRem.toFixed(4)}rem)`;

    return { clampCss, slopeVw, interceptRem };
}
