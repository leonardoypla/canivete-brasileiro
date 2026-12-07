// 04 // TXT & UI — JSON Formatter/Diff, Lorem/Brasil Ipsum, Timestamp/Cron BR, Cores HEX/RGB/HSL/OKLCH + WCAG

// JSON helpers
export function sortObjectKeys(value: unknown): unknown {
    if (Array.isArray(value)) return value.map(sortObjectKeys);
    if (value && typeof value === 'object') {
        const sorted: Record<string, unknown> = {};
        for (const key of Object.keys(value as Record<string, unknown>).sort()) {
            sorted[key] = sortObjectKeys((value as Record<string, unknown>)[key]);
        }
        return sorted;
    }
    return value;
}

export interface DiffLine {
    type: 'same' | 'add' | 'remove';
    text: string;
}

export function computeLineDiff(leftText: string, rightText: string): DiffLine[] {
    const a = leftText.split(/\r?\n/);
    const b = rightText.split(/\r?\n/);
    const m = a.length;
    const n = b.length;

    // LCS DP table
    const dp: number[][] = Array.from({ length: m + 1 }, () =>
        new Array<number>(n + 1).fill(0),
    );
    for (let i = m - 1; i >= 0; i--) {
        for (let j = n - 1; j >= 0; j--) {
            dp[i][j] =
                a[i] === b[j]
                    ? dp[i + 1][j + 1] + 1
                    : Math.max(dp[i + 1][j], dp[i][j + 1]);
        }
    }

    const result: DiffLine[] = [];
    let i = 0;
    let j = 0;
    while (i < m && j < n) {
        if (a[i] === b[j]) {
            result.push({ type: 'same', text: a[i] });
            i++;
            j++;
        } else if (dp[i + 1][j] >= dp[i][j + 1]) {
            result.push({ type: 'remove', text: a[i] });
            i++;
        } else {
            result.push({ type: 'add', text: b[j] });
            j++;
        }
    }
    while (i < m) result.push({ type: 'remove', text: a[i++] });
    while (j < n) result.push({ type: 'add', text: b[j++] });
    return result;
}

// Lorem Ipsum + Tech BR + Brasil Ipsum
export type IpsumMode = 'lorem' | 'tech-br' | 'brasil';

const IPSUM_SENTENCES: Record<IpsumMode, string[]> = {
    lorem: [
        'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
        'Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.',
        'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.',
        'Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.',
        'Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium.',
        'Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit, sed quia consequuntur magni dolores.',
    ],
    'tech-br': [
        'A arquitetura orientada a eventos reduziu a latência de ponta a ponta e garantiu resiliência mesmo em picos de tráfego.',
        'Nosso design system unifica tokens de cor, tipografia monoespaçada e componentes acessíveis prontos para produção.',
        'Com processamento 100% local no navegador, o fluxo elimina chamadas desnecessárias e protege os dados do usuário.',
        'A sprint priorizou métricas reais de performance, testes automatizados e experiência mobile-first sem atrito.',
        'Integramos observabilidade desde o primeiro deploy para acompanhar disponibilidade, tempo de resposta e taxa de erro.',
        'A interface responde de forma determinística e instantânea, liberando o time para focar no que realmente gera valor.',
    ],
    brasil: [
        'Café passado na hora, pão de queijo quentinho e aquele foco total para entregar o projeto antes da sexta-feira.',
        'No ritmo da brasilidade, a gambiarra vira engenharia criativa quando ganha documentação limpa e testes bem feitos.',
        'Entre um deploy tranquilo e outro, a equipe celebra cada entrega com bom humor, clareza e código sustentável.',
        'Do Oiapoque ao Chuí, desenvolvedores constroem produtos rápidos, bonitos e pensados para o uso real no dia a dia.',
        'Não tem tempo ruim quando o layout encaixa perfeitamente no celular e o contraste passa com folga no padrão WCAG.',
        'Puxa a cadeira, abre o terminal e acompanha o resultado aparecer na tela sem travamento e sem enrolação.',
    ],
};

export function generateIpsum(
    mode: IpsumMode,
    count: number,
    unit: 'paragraphs' | 'sentences' | 'words',
    format: 'plain' | 'html' | 'markdown',
): string {
    const pool = IPSUM_SENTENCES[mode];
    const safeCount = Math.max(1, Math.min(30, count));

    if (unit === 'words') {
        const allWords = pool.join(' ').split(/\s+/);
        const words: string[] = [];
        for (let i = 0; i < safeCount; i++) {
            words.push(allWords[i % allWords.length]);
        }
        const text = words.join(' ').replace(/[,;:]$/, '') + '.';
        return format === 'html' ? `<p>${text}</p>` : text;
    }

    if (unit === 'sentences') {
        const items = Array.from(
            { length: safeCount },
            (_, i) => pool[i % pool.length],
        );
        if (format === 'html') return `<p>${items.join(' ')}</p>`;
        return items.join(' ');
    }

    const paragraphs = Array.from({ length: safeCount }, (_, pIdx) => {
        const s1 = pool[(pIdx * 2) % pool.length];
        const s2 = pool[(pIdx * 2 + 1) % pool.length];
        const s3 = pool[(pIdx * 2 + 2) % pool.length];
        return `${s1} ${s2} ${s3}`;
    });

    if (format === 'html') {
        return paragraphs.map((p) => `<p>${p}</p>`).join('\n\n');
    }
    if (format === 'markdown') {
        return paragraphs.map((p, i) => (i === 0 ? `## Preview\n\n${p}` : p)).join('\n\n');
    }
    return paragraphs.join('\n\n');
}

// Timestamp & Cron BR
export function formatDateTimeBR(date: Date): {
    brFull: string;
    utcIso: string;
    unixSec: number;
    unixMs: number;
} {
    const brFull = new Intl.DateTimeFormat('pt-BR', {
        timeZone: 'America/Sao_Paulo',
        dateStyle: 'full',
        timeStyle: 'medium',
    }).format(date);
    return {
        brFull,
        utcIso: date.toISOString(),
        unixSec: Math.floor(date.getTime() / 1000),
        unixMs: date.getTime(),
    };
}

function matchCronField(expr: string, value: number): boolean {
    if (expr === '*') return true;
    const parts = expr.split(',');
    for (const part of parts) {
        if (part.includes('/')) {
            const [rangePart, stepStr] = part.split('/');
            const step = Number(stepStr);
            if (!step || step <= 0) continue;
            if (rangePart === '*') {
                if (value % step === 0) return true;
            } else if (rangePart.includes('-')) {
                const [start, end] = rangePart.split('-').map(Number);
                if (value >= start && value <= end && (value - start) % step === 0)
                    return true;
            }
        } else if (part.includes('-')) {
            const [start, end] = part.split('-').map(Number);
            if (value >= start && value <= end) return true;
        } else if (Number(part) === value) {
            return true;
        }
    }
    return false;
}

const WEEKDAYS_PT = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

export function describeAndSimulateCron(expr: string): {
    valid: boolean;
    description: string;
    nextRuns: string[];
} {
    const parts = expr.trim().split(/\s+/);
    if (parts.length !== 5) {
        return {
            valid: false,
            description: 'Use 5 campos padrão: minuto hora dia-do-mês mês dia-da-semana (ex: 0 9 * * 1-5).',
            nextRuns: [],
        };
    }
    const [min, hour, dom, month, dow] = parts;

    const pieces: string[] = [];
    if (min === '*' && hour === '*') pieces.push('A cada minuto');
    else if (min.startsWith('*/') && hour === '*') pieces.push(`A cada ${min.slice(2)} minutos`);
    else if (hour.startsWith('*/')) pieces.push(`No minuto ${min}, a cada ${hour.slice(2)} horas`);
    else if (hour === '*') pieces.push(`Todo minuto ${min} de cada hora`);
    else pieces.push(`Às ${hour.padStart(2, '0')}:${min.padStart(2, '0')}`);

    if (dom !== '*') pieces.push(`no dia ${dom} do mês`);
    if (month !== '*') pieces.push(`no mês ${month}`);
    if (dow !== '*') {
        if (dow === '1-5') pieces.push('de segunda a sexta');
        else if (dow === '0,6' || dow === '6,0') pieces.push('aos fins de semana');
        else if (/^\d$/.test(dow)) pieces.push(`todo(a) ${WEEKDAYS_PT[Number(dow) % 7]}`);
        else pieces.push(`nos dias da semana (${dow})`);
    }

    // Simulate next 5 runs (minute-by-minute up to 60 days cap)
    const nextRuns: string[] = [];
    const cursor = new Date();
    cursor.setSeconds(0, 0);
    cursor.setMinutes(cursor.getMinutes() + 1);

    const maxIterations = 60 * 24 * 60; // 60 days
    for (let i = 0; i < maxIterations && nextRuns.length < 5; i++) {
        const m = cursor.getMinutes();
        const h = cursor.getHours();
        const d = cursor.getDate();
        const mo = cursor.getMonth() + 1;
        const dw = cursor.getDay();

        if (
            matchCronField(min, m) &&
            matchCronField(hour, h) &&
            matchCronField(dom, d) &&
            matchCronField(month, mo) &&
            matchCronField(dow, dw)
        ) {
            nextRuns.push(
                new Intl.DateTimeFormat('pt-BR', {
                    dateStyle: 'short',
                    timeStyle: 'short',
                }).format(cursor),
            );
        }
        cursor.setMinutes(cursor.getMinutes() + 1);
    }

    return {
        valid: true,
        description: pieces.join(', ') + '.',
        nextRuns,
    };
}

// Cores HEX / RGB / HSL / OKLCH + WCAG 2.1
export interface ColorFormats {
    hex: string;
    rgb: { r: number; g: number; b: number };
    rgbCss: string;
    hslCss: string;
    oklchCss: string;
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
    const clean = hex.trim().replace(/^#/, '');
    if (/^[0-9a-fA-F]{3}$/.test(clean)) {
        return {
            r: parseInt(clean[0] + clean[0], 16),
            g: parseInt(clean[1] + clean[1], 16),
            b: parseInt(clean[2] + clean[2], 16),
        };
    }
    if (/^[0-9a-fA-F]{6}$/.test(clean)) {
        return {
            r: parseInt(clean.slice(0, 2), 16),
            g: parseInt(clean.slice(2, 4), 16),
            b: parseInt(clean.slice(4, 6), 16),
        };
    }
    return null;
}

export function rgbToHex(r: number, g: number, b: number): string {
    const c = (n: number) =>
        Math.max(0, Math.min(255, Math.round(n)))
            .toString(16)
            .padStart(2, '0');
    return `#${c(r)}${c(g)}${c(b)}`;
}

function srgbToLinear(c: number): number {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}

export function rgbToOklch(r: number, g: number, b: number): { l: number; c: number; h: number } {
    const lr = srgbToLinear(r);
    const lg = srgbToLinear(g);
    const lb = srgbToLinear(b);

    const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
    const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
    const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);

    const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
    const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
    const b2 = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;

    const C = Math.sqrt(a * a + b2 * b2);
    let H = (Math.atan2(b2, a) * 180) / Math.PI;
    if (H < 0) H += 360;

    return {
        l: Number(L.toFixed(3)),
        c: Number(C.toFixed(3)),
        h: Number((C < 0.0005 ? 0 : H).toFixed(1)),
    };
}

export function convertColor(hexInput: string): ColorFormats | null {
    const rgb = hexToRgb(hexInput);
    if (!rgb) return null;
    const { r, g, b } = rgb;
    const hex = rgbToHex(r, g, b);

    // HSL
    const rn = r / 255;
    const gn = g / 255;
    const bn = b / 255;
    const max = Math.max(rn, gn, bn);
    const min = Math.min(rn, gn, bn);
    const d = max - min;
    const l = (max + min) / 2;
    const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
    let h = 0;
    if (d !== 0) {
        if (max === rn) h = ((gn - bn) / d) % 6;
        else if (max === gn) h = (bn - rn) / d + 2;
        else h = (rn - gn) / d + 4;
        h *= 60;
        if (h < 0) h += 360;
    }

    const oklch = rgbToOklch(r, g, b);

    return {
        hex,
        rgb,
        rgbCss: `rgb(${r}, ${g}, ${b})`,
        hslCss: `hsl(${Math.round(h)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`,
        oklchCss: `oklch(${oklch.l} ${oklch.c} ${oklch.h})`,
    };
}

export function relativeLuminance(r: number, g: number, b: number): number {
    return (
        0.2126 * srgbToLinear(r) +
        0.7152 * srgbToLinear(g) +
        0.0722 * srgbToLinear(b)
    );
}

export function contrastRatio(hex1: string, hex2: string): number {
    const c1 = hexToRgb(hex1);
    const c2 = hexToRgb(hex2);
    if (!c1 || !c2) return 1;
    const l1 = relativeLuminance(c1.r, c1.g, c1.b);
    const l2 = relativeLuminance(c2.r, c2.g, c2.b);
    const lighter = Math.max(l1, l2);
    const darker = Math.min(l1, l2);
    return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}
