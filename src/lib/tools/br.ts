// 01 // BR — Dados Brasileiros (CPF, CNPJ Clássico & Alfanumérico 2026, Pessoa Mock, Luhn, CEP/Telefone)

export const CPF_REGIONS: Array<{ digit: string; label: string }> = [
    { digit: '', label: 'Aleatório (Qualquer UF)' },
    { digit: '1', label: '1 — DF, GO, MS, MT, TO' },
    { digit: '2', label: '2 — AC, AM, AP, PA, RO, RR' },
    { digit: '3', label: '3 — CE, MA, PI' },
    { digit: '4', label: '4 — AL, PB, PE, RN' },
    { digit: '5', label: '5 — BA, SE' },
    { digit: '6', label: '6 — MG' },
    { digit: '7', label: '7 — ES, RJ' },
    { digit: '8', label: '8 — SP' },
    { digit: '9', label: '9 — PR, SC' },
    { digit: '0', label: '0 — RS' },
];

function randInt(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(arr: readonly T[]): T {
    return arr[randInt(0, arr.length - 1)];
}

export function formatCpf(raw: string): string {
    const d = raw.replace(/\D/g, '').slice(0, 11);
    return d.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, '$1.$2.$3-$4');
}

export function generateCpf(masked = true, regionDigit = ''): string {
    const digits: number[] = [];
    for (let i = 0; i < 8; i++) digits.push(randInt(0, 9));
    digits.push(
        regionDigit !== '' && /^\d$/.test(regionDigit)
            ? Number(regionDigit)
            : randInt(0, 9),
    );
    // Avoid all-equal digits
    if (digits.every((d) => d === digits[0])) {
        digits[0] = (digits[0] + 1) % 10;
    }

    const calcDv = (arr: number[], startWeight: number) => {
        const sum = arr.reduce((acc, n, i) => acc + n * (startWeight - i), 0);
        const mod = sum % 11;
        return mod < 2 ? 0 : 11 - mod;
    };

    const dv1 = calcDv(digits, 10);
    digits.push(dv1);
    const dv2 = calcDv(digits, 11);
    digits.push(dv2);

    const raw = digits.join('');
    return masked ? formatCpf(raw) : raw;
}

export function validateCpf(input: string): {
    valid: boolean;
    reason: string;
    region?: string;
} {
    const d = input.replace(/\D/g, '');
    if (d.length !== 11) {
        return {
            valid: false,
            reason: `CPF precisa ter 11 dígitos (encontrados: ${d.length}).`,
        };
    }
    if (/^(\d)\1{10}$/.test(d)) {
        return {
            valid: false,
            reason: 'Sequência de dígitos repetidos é inválida.',
        };
    }
    const nums = d.split('').map(Number);
    const calcDv = (slice: number[], startWeight: number) => {
        const sum = slice.reduce((acc, n, i) => acc + n * (startWeight - i), 0);
        const mod = sum % 11;
        return mod < 2 ? 0 : 11 - mod;
    };
    const dv1 = calcDv(nums.slice(0, 9), 10);
    const dv2 = calcDv(nums.slice(0, 10), 11);
    if (dv1 !== nums[9] || dv2 !== nums[10]) {
        return {
            valid: false,
            reason: `Dígitos verificadores incorretos (esperado ${dv1}${dv2}, informado ${nums[9]}${nums[10]}).`,
        };
    }
    const regionInfo = CPF_REGIONS.find((r) => r.digit === d[8]);
    return {
        valid: true,
        reason: `CPF válido! Dígitos verificadores ${dv1}${dv2} conferem.`,
        region: regionInfo?.label,
    };
}

// CNPJ Clássico & Novo CNPJ Alfanumérico (2026 - Receita Federal: valor = ASCII - 48)
const ALPHANUM_CHARS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

function cnpjCharValue(ch: string): number {
    return ch.toUpperCase().charCodeAt(0) - 48;
}

function calcCnpjDv(base: string): [number, number] {
    const w1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    const w2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

    const sum1 = base
        .split('')
        .reduce((acc, ch, i) => acc + cnpjCharValue(ch) * w1[i], 0);
    const r1 = sum1 % 11;
    const dv1 = r1 < 2 ? 0 : 11 - r1;

    const withDv1 = base + String(dv1);
    const sum2 = withDv1
        .split('')
        .reduce((acc, ch, i) => acc + cnpjCharValue(ch) * w2[i], 0);
    const r2 = sum2 % 11;
    const dv2 = r2 < 2 ? 0 : 11 - r2;

    return [dv1, dv2];
}

export function formatCnpj(raw: string): string {
    const clean = raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 14);
    return clean.replace(
        /^([A-Z0-9]{2})([A-Z0-9]{3})([A-Z0-9]{3})([A-Z0-9]{4})(\d{2})$/,
        '$1.$2.$3/$4-$5',
    );
}

export function generateCnpj(masked = true, alphanumeric = false): string {
    let base = '';
    if (alphanumeric) {
        // 8 chars raiz (mix de letras e números) + 4 chars ordem (ex: 0001 ou alfanum)
        for (let i = 0; i < 8; i++) {
            base += ALPHANUM_CHARS[randInt(0, ALPHANUM_CHARS.length - 1)];
        }
        // Garante ao menos 2 letras para demonstrar o padrão 2026
        const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        base =
            letters[randInt(0, 25)] +
            base.slice(1, 5) +
            letters[randInt(0, 25)] +
            base.slice(6);
        base += '0001';
    } else {
        for (let i = 0; i < 8; i++) base += String(randInt(0, 9));
        base += '0001';
    }
    const [dv1, dv2] = calcCnpjDv(base);
    const raw = `${base}${dv1}${dv2}`;
    return masked ? formatCnpj(raw) : raw;
}

export function validateCnpj(input: string): {
    valid: boolean;
    format: 'numeric' | 'alphanumeric' | 'unknown';
    reason: string;
} {
    const clean = input.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (clean.length !== 14) {
        return {
            valid: false,
            format: 'unknown',
            reason: `CNPJ precisa ter 14 caracteres (encontrados: ${clean.length}).`,
        };
    }
    if (!/^[A-Z0-9]{12}\d{2}$/.test(clean)) {
        return {
            valid: false,
            format: 'unknown',
            reason: 'Os 2 últimos dígitos verificadores precisam ser numéricos.',
        };
    }
    if (/^([A-Z0-9])\1{13}$/.test(clean)) {
        return {
            valid: false,
            format: 'unknown',
            reason: 'Sequência repetida é inválida.',
        };
    }
    const isAlpha = /[A-Z]/.test(clean.slice(0, 12));
    const [dv1, dv2] = calcCnpjDv(clean.slice(0, 12));
    const expected = `${dv1}${dv2}`;
    const actual = clean.slice(12);
    if (expected !== actual) {
        return {
            valid: false,
            format: isAlpha ? 'alphanumeric' : 'numeric',
            reason: `DVs incorretos (esperado ${expected}, informado ${actual}).`,
        };
    }
    return {
        valid: true,
        format: isAlpha ? 'alphanumeric' : 'numeric',
        reason: isAlpha
            ? `CNPJ Alfanumérico (padrão 2026) válido! DVs ${expected} conferem via ASCII-48.`
            : `CNPJ Clássico válido! Dígitos verificadores ${expected} conferem.`,
    };
}

// Pessoa Brasileira Mock
export interface MockPersonBR {
    nome: string;
    cpf: string;
    rg: string;
    nascimento: string;
    idade: number;
    email: string;
    celular: string;
    cep: string;
    logradouro: string;
    bairro: string;
    cidade: string;
    uf: string;
    profissao: string;
}

const FIRST_NAMES = [
    'Lucas', 'Gabriel', 'Matheus', 'Rafael', 'Bruno', 'Felipe', 'Gustavo', 'Thiago', 'Leonardo', 'Pedro', 'Diego', 'Vinícius', 'Caio', 'André',
    'Ana', 'Beatriz', 'Camila', 'Carolina', 'Fernanda', 'Gabriela', 'Juliana', 'Larissa', 'Letícia', 'Mariana', 'Natália', 'Patrícia', 'Rafaela', 'Sofia',
];
const LAST_NAMES = [
    'Silva', 'Santos', 'Oliveira', 'Souza', 'Pereira', 'Costa', 'Rodrigues', 'Almeida', 'Nascimento', 'Lima', 'Araújo', 'Fernandes', 'Carvalho', 'Gomes', 'Martins', 'Rocha', 'Ribeiro', 'Alves', 'Monteiro', 'Mendes', 'Teixeira', 'Barbosa',
];
const STREETS = [
    'Av. Paulista', 'Rua Augusta', 'Av. Oceânica', 'Rua das Flores', 'Av. Atlântica', 'Rua XV de Novembro', 'Av. Afonso Pena', 'Rua Oscar Freire', 'Av. Boa Viagem', 'Rua da Consolação', 'Av. Sete de Setembro', 'Rua Padre Chagas',
];
const NEIGHBORHOODS = [
    'Centro', 'Bela Vista', 'Barra', 'Copacabana', 'Pinheiros', 'Savassi', 'Boa Viagem', 'Moinhos de Vento', 'Batel', 'Aldeota', 'Pituba', 'Meireles',
];
const ROLES = [
    'Desenvolvedor(a) Full Stack', 'Engenheiro(a) de Software', 'Product Designer', 'Analista de Dados', 'QA Engineer', 'Tech Lead', 'Arquiteto(a) de Cloud', 'Product Manager', 'DevOps Engineer', 'Designer UI/UX',
];
export const BR_STATES: Array<{
    uf: string;
    city: string;
    ddd: string;
    cepPrefix: string;
    cpfRegion: string;
}> = [
    { uf: 'SP', city: 'São Paulo', ddd: '11', cepPrefix: '01310', cpfRegion: '8' },
    { uf: 'RJ', city: 'Rio de Janeiro', ddd: '21', cepPrefix: '22041', cpfRegion: '7' },
    { uf: 'BA', city: 'Salvador', ddd: '71', cepPrefix: '40140', cpfRegion: '5' },
    { uf: 'MG', city: 'Belo Horizonte', ddd: '31', cepPrefix: '30130', cpfRegion: '6' },
    { uf: 'PR', city: 'Curitiba', ddd: '41', cepPrefix: '80020', cpfRegion: '9' },
    { uf: 'RS', city: 'Porto Alegre', ddd: '51', cepPrefix: '90010', cpfRegion: '0' },
    { uf: 'PE', city: 'Recife', ddd: '81', cepPrefix: '51020', cpfRegion: '4' },
    { uf: 'CE', city: 'Fortaleza', ddd: '85', cepPrefix: '60165', cpfRegion: '3' },
    { uf: 'DF', city: 'Brasília', ddd: '61', cepPrefix: '70040', cpfRegion: '1' },
    { uf: 'SC', city: 'Florianópolis', ddd: '48', cepPrefix: '88015', cpfRegion: '9' },
    { uf: 'AM', city: 'Manaus', ddd: '92', cepPrefix: '69005', cpfRegion: '2' },
    { uf: 'GO', city: 'Goiânia', ddd: '62', cepPrefix: '74015', cpfRegion: '1' },
];

function slugify(str: string): string {
    return str
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '.')
        .replace(/^\.|\.$/g, '');
}

export function generateMockPerson(selectedUf = ''): MockPersonBR {
    const state =
        BR_STATES.find((s) => s.uf === selectedUf) ?? pick(BR_STATES);
    const first = pick(FIRST_NAMES);
    const last1 = pick(LAST_NAMES);
    let last2 = pick(LAST_NAMES);
    if (last2 === last1) last2 = pick(LAST_NAMES);
    const nome = `${first} ${last1} ${last2}`;

    const year = randInt(1978, 2004);
    const month = randInt(1, 12);
    const day = randInt(1, 28);
    const nascimento = `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}/${year}`;
    const idade = new Date().getFullYear() - year;

    const domains = ['exemplo.com.br', 'teste.dev.br', 'mail.com.br', 'ypla.test'];
    const email = `${slugify(first)}.${slugify(last1)}${randInt(10, 99)}@${pick(domains)}`;
    const celular = `(${state.ddd}) 9${randInt(8000, 9999)}-${randInt(1000, 9999)}`;
    const rg = `${randInt(10, 59)}.${randInt(100, 999)}.${randInt(100, 999)}-${randInt(0, 9)}`;
    const cep = `${state.cepPrefix}-${String(randInt(0, 999)).padStart(3, '0')}`;
    const logradouro = `${pick(STREETS)}, ${randInt(15, 2400)}`;

    return {
        nome,
        cpf: generateCpf(true, state.cpfRegion),
        rg,
        nascimento,
        idade,
        email,
        celular,
        cep,
        logradouro,
        bairro: pick(NEIGHBORHOODS),
        cidade: state.city,
        uf: state.uf,
        profissao: pick(ROLES),
    };
}

export function peopleToCsv(people: MockPersonBR[]): string {
    if (!people.length) return '';
    const headers = Object.keys(people[0]) as Array<keyof MockPersonBR>;
    const escape = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;
    const rows = people.map((p) => headers.map((h) => escape(p[h])).join(','));
    return [headers.join(','), ...rows].join('\n');
}

export function peopleToSql(people: MockPersonBR[], table = 'usuarios_teste'): string {
    if (!people.length) return '';
    const cols = Object.keys(people[0]) as Array<keyof MockPersonBR>;
    const esc = (v: string | number) =>
        typeof v === 'number' ? String(v) : `'${String(v).replace(/'/g, "''")}'`;
    const values = people
        .map((p) => `  (${cols.map((c) => esc(p[c])).join(', ')})`)
        .join(',\n');
    return `INSERT INTO ${table} (${cols.join(', ')})\nVALUES\n${values};`;
}

// Cartão Luhn
export type CardBrand = 'visa' | 'mastercard' | 'elo' | 'amex' | 'hipercard';

const CARD_PREFIXES: Record<CardBrand, { prefixes: string[]; length: number; cvvLen: number; label: string }> = {
    visa: { prefixes: ['4539', '4556', '4916', '4532', '4929'], length: 16, cvvLen: 3, label: 'Visa' },
    mastercard: { prefixes: ['5100', '5200', '5300', '5400', '5500'], length: 16, cvvLen: 3, label: 'Mastercard' },
    elo: { prefixes: ['401178', '504175', '636368', '650485'], length: 16, cvvLen: 3, label: 'Elo' },
    amex: { prefixes: ['3400', '3700'], length: 15, cvvLen: 4, label: 'American Express' },
    hipercard: { prefixes: ['606282', '384100'], length: 16, cvvLen: 3, label: 'Hipercard' },
};

export const CARD_BRANDS = Object.entries(CARD_PREFIXES).map(([key, meta]) => ({
    key: key as CardBrand,
    label: meta.label,
}));

export function luhnCheck(raw: string): boolean {
    const digits = raw.replace(/\D/g, '');
    if (digits.length < 13 || digits.length > 19) return false;
    let sum = 0;
    let shouldDouble = false;
    for (let i = digits.length - 1; i >= 0; i--) {
        let n = Number(digits[i]);
        if (shouldDouble) {
            n *= 2;
            if (n > 9) n -= 9;
        }
        sum += n;
        shouldDouble = !shouldDouble;
    }
    return sum % 10 === 0;
}

export function detectCardBrand(raw: string): string {
    const d = raw.replace(/\D/g, '');
    if (/^(4011|4312|4389|4514|4576|5041|5066|5090|6277|6362|6363|650|6516|6550)/.test(d)) return 'Elo';
    if (/^(606282|3841)/.test(d)) return 'Hipercard';
    if (/^3[47]/.test(d)) return 'American Express';
    if (/^(5[1-5]|2[2-7])/.test(d)) return 'Mastercard';
    if (/^4/.test(d)) return 'Visa';
    return 'Desconhecida';
}

export function formatCardNumber(raw: string): string {
    const d = raw.replace(/\D/g, '');
    if (d.length === 15) return d.replace(/^(\d{4})(\d{6})(\d{5})$/, '$1 $2 $3');
    return d.replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function generateTestCard(brand: CardBrand): {
    brand: string;
    number: string;
    rawNumber: string;
    expiry: string;
    cvv: string;
} {
    const meta = CARD_PREFIXES[brand];
    let num = pick(meta.prefixes);
    while (num.length < meta.length - 1) {
        num += String(randInt(0, 9));
    }
    // Calculate Luhn check digit
    let sum = 0;
    let shouldDouble = true;
    for (let i = num.length - 1; i >= 0; i--) {
        let n = Number(num[i]);
        if (shouldDouble) {
            n *= 2;
            if (n > 9) n -= 9;
        }
        sum += n;
        shouldDouble = !shouldDouble;
    }
    const checkDigit = (10 - (sum % 10)) % 10;
    const rawNumber = num + String(checkDigit);
    const month = String(randInt(1, 12)).padStart(2, '0');
    const year = String((new Date().getFullYear() + randInt(2, 6)) % 100).padStart(2, '0');
    const cvv = String(randInt(meta.cvvLen === 4 ? 1000 : 100, meta.cvvLen === 4 ? 9999 : 999));

    return {
        brand: meta.label,
        number: formatCardNumber(rawNumber),
        rawNumber,
        expiry: `${month}/${year}`,
        cvv,
    };
}

// CEP & Telefone BR
export function formatCep(raw: string): string {
    const d = raw.replace(/\D/g, '').slice(0, 8);
    return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
}

export function formatBrPhone(raw: string): string {
    const d = raw.replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '').slice(0, 11);
    if (d.length === 11) return d.replace(/^(\d{2})(\d{5})(\d{4})$/, '($1) $2-$3');
    if (d.length === 10) return d.replace(/^(\d{2})(\d{4})(\d{4})$/, '($1) $2-$3');
    return d;
}

export function buildWhatsAppLink(phone: string, message: string): string {
    const digits = phone.replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '');
    if (digits.length < 10) return '';
    const base = `https://wa.me/55${digits}`;
    return message.trim() ? `${base}?text=${encodeURIComponent(message.trim())}` : base;
}
