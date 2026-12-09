// 02 // IA | Contador de Tokens & Custo LLM, Higienizador de Prompt (PII reversível), Conversor JSON/YAML/CSV/Markdown

export interface LlmModelPricing {
    id: string;
    name: string;
    provider: string;
    contextWindow: number;
    inputPer1M: number; // USD
    outputPer1M: number; // USD
}

export const LLM_MODELS: LlmModelPricing[] = [
    { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash', provider: 'Google', contextWindow: 1_000_000, inputPer1M: 0.15, outputPer1M: 0.6 },
    { id: 'gemini-2.5-pro', name: 'Gemini 2.5 Pro', provider: 'Google', contextWindow: 1_000_000, inputPer1M: 1.25, outputPer1M: 10.0 },
    { id: 'gpt-4o-mini', name: 'GPT-4o Mini', provider: 'OpenAI', contextWindow: 128_000, inputPer1M: 0.15, outputPer1M: 0.6 },
    { id: 'gpt-4o', name: 'GPT-4o', provider: 'OpenAI', contextWindow: 128_000, inputPer1M: 2.5, outputPer1M: 10.0 },
    { id: 'claude-sonnet', name: 'Claude 3.7 / 4 Sonnet', provider: 'Anthropic', contextWindow: 200_000, inputPer1M: 3.0, outputPer1M: 15.0 },
    { id: 'claude-opus', name: 'Claude Opus', provider: 'Anthropic', contextWindow: 200_000, inputPer1M: 15.0, outputPer1M: 75.0 },
    { id: 'deepseek-v3', name: 'DeepSeek V3 / R1', provider: 'DeepSeek', contextWindow: 128_000, inputPer1M: 0.27, outputPer1M: 1.1 },
];

/**
 * Estimativa heurística calibrada para português + código (BPE ~3.6-4 chars/token).
 */
export function estimateTokens(text: string): {
    tokens: number;
    chars: number;
    words: number;
    lines: number;
} {
    if (!text) return { tokens: 0, chars: 0, words: 0, lines: 0 };
    const chars = text.length;
    const lines = text.split(/\r?\n/).length;
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;

    // Split words, punctuation, numbers and whitespace runs
    const segments = text.match(/[A-Za-zÀ-ÖØ-öø-ÿ]+|\d+|[^\sA-Za-zÀ-ÖØ-öø-ÿ\d]+|\s+/g) ?? [];
    let tokens = 0;
    for (const seg of segments) {
        if (/^\s+$/.test(seg)) {
            if (seg.includes('\n')) tokens += Math.ceil(seg.length / 2);
            continue;
        }
        if (/^\d+$/.test(seg)) {
            tokens += Math.ceil(seg.length / 2.5);
        } else if (seg.length <= 4) {
            tokens += 1;
        } else {
            tokens += Math.ceil(seg.length / 3.7);
        }
    }

    return { tokens: Math.max(1, tokens), chars, words, lines };
}

// Higienizador de Prompt & Redator de PII Reversível
export interface PiiRuleConfig {
    cpf: boolean;
    cnpj: boolean;
    email: boolean;
    phone: boolean;
    apiKey: boolean;
    jwt: boolean;
    ip: boolean;
}

export interface PiiMappingItem {
    placeholder: string;
    original: string;
    type: string;
}

export function sanitizePii(
    input: string,
    rules: PiiRuleConfig,
): { sanitized: string; mappings: PiiMappingItem[] } {
    const mappings: PiiMappingItem[] = [];
    const seen = new Map<string, string>();
    const counters: Record<string, number> = {};

    const replaceWith = (type: string) => (match: string) => {
        const existing = seen.get(match);
        if (existing) return existing;
        counters[type] = (counters[type] ?? 0) + 1;
        const placeholder = `[${type}_${counters[type]}]`;
        seen.set(match, placeholder);
        mappings.push({ placeholder, original: match, type });
        return placeholder;
    };

    let text = input;

    // Order matters: JWT & API keys first before generic numbers
    if (rules.jwt) {
        text = text.replace(
            /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b/g,
            replaceWith('JWT'),
        );
    }
    if (rules.apiKey) {
        text = text.replace(
            /\b(?:sk-[A-Za-z0-9_-]{16,}|ghp_[A-Za-z0-9]{20,}|AIza[0-9A-Za-z_-]{20,}|AKIA[0-9A-Z]{16}|Bearer\s+[A-Za-z0-9._-]{16,})\b/g,
            replaceWith('SECRET'),
        );
    }
    if (rules.email) {
        text = text.replace(
            /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g,
            replaceWith('EMAIL'),
        );
    }
    if (rules.cnpj) {
        text = text.replace(
            /\b\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}\b/g,
            replaceWith('CNPJ'),
        );
    }
    if (rules.cpf) {
        text = text.replace(
            /\b\d{3}\.\d{3}\.\d{3}-\d{2}\b/g,
            replaceWith('CPF'),
        );
    }
    if (rules.phone) {
        text = text.replace(
            /(?:\+?55\s?)?\(?\d{2}\)?\s?9?\d{4}-\d{4}\b/g,
            replaceWith('TELEFONE'),
        );
    }
    if (rules.ip) {
        text = text.replace(
            /\b(?:(?:25[0-5]|2[0-4]\d|1?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|1?\d\d?)\b/g,
            replaceWith('IP'),
        );
    }

    return { sanitized: text, mappings };
}

export function restorePii(text: string, mappings: PiiMappingItem[]): string {
    let restored = text;
    for (const item of mappings) {
        restored = restored.split(item.placeholder).join(item.original);
    }
    return restored;
}

// Conversor Estruturado (JSON <-> YAML <-> CSV <-> Tabela Markdown)
export type StructuredFormat = 'json' | 'yaml' | 'csv' | 'markdown';

export function parseCsv(csv: string): Record<string, string>[] {
    const lines = csv
        .trim()
        .split(/\r?\n/)
        .filter((l) => l.trim().length > 0);
    if (lines.length < 2) {
        throw new Error('CSV precisa ter cabeçalho e ao menos 1 linha.');
    }
    const splitLine = (line: string): string[] => {
        const out: string[] = [];
        let cur = '';
        let inQuotes = false;
        for (let i = 0; i < line.length; i++) {
            const ch = line[i];
            if (ch === '"') {
                if (inQuotes && line[i + 1] === '"') {
                    cur += '"';
                    i++;
                } else {
                    inQuotes = !inQuotes;
                }
            } else if (ch === ',' && !inQuotes) {
                out.push(cur.trim());
                cur = '';
            } else {
                cur += ch;
            }
        }
        out.push(cur.trim());
        return out;
    };

    const headers = splitLine(lines[0]);
    return lines.slice(1).map((line) => {
        const vals = splitLine(line);
        const row: Record<string, string> = {};
        headers.forEach((h, idx) => {
            row[h] = vals[idx] ?? '';
        });
        return row;
    });
}

function parseYamlValue(raw: string): unknown {
    const v = raw.trim();
    if (v === 'true') return true;
    if (v === 'false') return false;
    if (v === 'null' || v === '~') return null;
    if (/^-?\d+(\.\d+)?$/.test(v)) return Number(v);
    if (
        (v.startsWith('"') && v.endsWith('"')) ||
        (v.startsWith("'") && v.endsWith("'"))
    ) {
        return v.slice(1, -1);
    }
    return v;
}

export function parseSimpleYaml(yaml: string): unknown {
    const lines = yaml
        .split(/\r?\n/)
        .filter((l) => l.trim() && !l.trim().startsWith('#'));
    if (!lines.length) return {};

    // Array of flat objects (- key: val)
    if (lines[0].trim().startsWith('- ')) {
        const items: Record<string, unknown>[] = [];
        let current: Record<string, unknown> | null = null;
        for (const line of lines) {
            const trimmed = line.trim();
            if (trimmed.startsWith('- ')) {
                current = {};
                items.push(current);
                const rest = trimmed.slice(2);
                const colonIdx = rest.indexOf(':');
                if (colonIdx !== -1) {
                    current[rest.slice(0, colonIdx).trim()] = parseYamlValue(
                        rest.slice(colonIdx + 1),
                    );
                }
            } else if (current) {
                const colonIdx = trimmed.indexOf(':');
                if (colonIdx !== -1) {
                    current[trimmed.slice(0, colonIdx).trim()] = parseYamlValue(
                        trimmed.slice(colonIdx + 1),
                    );
                }
            }
        }
        return items;
    }

    // Flat key-value object
    const obj: Record<string, unknown> = {};
    for (const line of lines) {
        const colonIdx = line.indexOf(':');
        if (colonIdx !== -1) {
            const key = line.slice(0, colonIdx).trim();
            const val = line.slice(colonIdx + 1);
            obj[key] = parseYamlValue(val);
        }
    }
    return obj;
}

export function toSimpleYaml(data: unknown, indent = 0): string {
    const pad = '  '.repeat(indent);
    if (data === null || data === undefined) return 'null';
    if (typeof data !== 'object') {
        if (typeof data === 'string' && (/[:#\n]/.test(data) || data === '')) {
            return JSON.stringify(data);
        }
        return String(data);
    }
    if (Array.isArray(data)) {
        if (!data.length) return '[]';
        return data
            .map((item) => {
                if (item && typeof item === 'object' && !Array.isArray(item)) {
                    const entries = Object.entries(item as Record<string, unknown>);
                    if (!entries.length) return `${pad}- {}`;
                    const [firstKey, firstVal] = entries[0];
                    const firstLine = `${pad}- ${firstKey}: ${toSimpleYaml(firstVal, indent + 2)}`;
                    const restLines = entries
                        .slice(1)
                        .map(
                            ([k, v]) =>
                                `${pad}  ${k}: ${toSimpleYaml(v, indent + 2)}`,
                        );
                    return [firstLine, ...restLines].join('\n');
                }
                return `${pad}- ${toSimpleYaml(item, indent + 1)}`;
            })
            .join('\n');
    }
    return Object.entries(data as Record<string, unknown>)
        .map(([k, v]) => {
            if (v && typeof v === 'object') {
                return `${pad}${k}:\n${toSimpleYaml(v, indent + 1)}`;
            }
            return `${pad}${k}: ${toSimpleYaml(v, indent + 1)}`;
        })
        .join('\n');
}

function normalizeToRows(data: unknown): Record<string, unknown>[] {
    if (Array.isArray(data)) {
        return data.map((item) =>
            item && typeof item === 'object' && !Array.isArray(item)
                ? (item as Record<string, unknown>)
                : { valor: item },
        );
    }
    if (data && typeof data === 'object') {
        return [data as Record<string, unknown>];
    }
    return [{ valor: data }];
}

export function toCsv(data: unknown): string {
    const rows = normalizeToRows(data);
    if (!rows.length) return '';
    const keys = Array.from(new Set(rows.flatMap((r) => Object.keys(r))));
    const esc = (v: unknown) => {
        const s = v === null || v === undefined ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v);
        return /[,"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    return [
        keys.join(','),
        ...rows.map((r) => keys.map((k) => esc(r[k])).join(',')),
    ].join('\n');
}

export function toMarkdownTable(data: unknown): string {
    const rows = normalizeToRows(data);
    if (!rows.length) return '';
    const keys = Array.from(new Set(rows.flatMap((r) => Object.keys(r))));
    const cell = (v: unknown) => {
        const s = v === null || v === undefined ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v);
        return s.replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
    };
    const header = `| ${keys.join(' | ')} |`;
    const sep = `| ${keys.map(() => '---').join(' | ')} |`;
    const body = rows.map((r) => `| ${keys.map((k) => cell(r[k])).join(' | ')} |`);
    return [header, sep, ...body].join('\n');
}

export function convertStructuredData(
    input: string,
    from: Exclude<StructuredFormat, 'markdown'>,
    to: StructuredFormat,
    minifyJson = false,
): string {
    let parsed: unknown;
    if (from === 'json') parsed = JSON.parse(input);
    else if (from === 'csv') parsed = parseCsv(input);
    else parsed = parseSimpleYaml(input);

    if (to === 'json') {
        return minifyJson ? JSON.stringify(parsed) : JSON.stringify(parsed, null, 2);
    }
    if (to === 'yaml') return toSimpleYaml(parsed);
    if (to === 'csv') return toCsv(parsed);
    return toMarkdownTable(parsed);
}
