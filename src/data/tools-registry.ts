import type { Icon } from '@phosphor-icons/react';
import {
    ArrowsOutLineHorizontal,
    BracketsCurly,
    Calculator,
    Clock,
    Code,
    Coins,
    CreditCard,
    CurrencyCircleDollar,
    Fingerprint,
    IdentificationCard,
    Key,
    MapPin,
    Palette,
    Robot,
    ShieldCheck,
    Sparkle,
    Table,
    TextAlignLeft,
    UserCircle,
} from '@phosphor-icons/react';

export type ToolCategoryId = 'br' | 'ai' | 'sec' | 'txt' | 'calc';

export interface ToolCategory {
    id: ToolCategoryId;
    code: string;
    label: string;
    shortLabel: string;
    description: string;
    accentClass: string;
}

export interface ToolDefinition {
    id: string;
    category: ToolCategoryId;
    name: string;
    shortName: string;
    tagline: string;
    description: string;
    icon: Icon;
    keywords: string[];
    badge?: string;
}

export const TOOL_CATEGORIES: ToolCategory[] = [
    {
        id: 'br',
        code: '01 // BR',
        label: 'Dados Brasileiros',
        shortLabel: 'Brasil',
        description:
            'Geradores e validadores determinísticos com padrão fiscal e regional brasileiro.',
        accentClass: 'bg-[#006b2b] text-white',
    },
    {
        id: 'ai',
        code: '02 // IA',
        label: 'Era da IA & LLMs',
        shortLabel: 'IA & Prompts',
        description:
            'Tokens, privacidade de prompts (PII) e conversão estruturada sem desperdiçar contexto.',
        accentClass: 'bg-cyber-cyan text-black',
    },
    {
        id: 'sec',
        code: '03 // SEC',
        label: 'Segurança, IDs & Encoding',
        shortLabel: 'Segurança',
        description:
            'JWT, UUID v7, ULID, secrets criptográficos, Base64 UTF-8 e hashes locais via Web Crypto.',
        accentClass: 'bg-[#1e3a8a] text-white',
    },
    {
        id: 'txt',
        code: '04 // TXT',
        label: 'Texto, Dados & UI',
        shortLabel: 'Texto & UI',
        description:
            'JSON Diff, Brasil Ipsum, Timestamp/Cron em horário de Brasília e Estúdio OKLCH + WCAG.',
        accentClass: 'bg-neo-secondary text-black',
    },
    {
        id: 'calc',
        code: '05 // CALC',
        label: 'Calculadoras Dev & Freela',
        shortLabel: 'Calculadoras',
        description:
            'PJ vs. CLT, valor hora/projeto, proporção/aspect ratio e unidades CSS com clamp().',
        accentClass: 'bg-[#ea580c] text-white',
    },
];

export const TOOLS_REGISTRY: ToolDefinition[] = [
    // 01 // BR
    {
        id: 'cpf-cnpj',
        category: 'br',
        name: 'CPF & CNPJ (Clássico + Alfanumérico)',
        shortName: 'CPF & CNPJ',
        tagline: 'Gere em lote e valide com dígitos reais',
        description:
            'Gera e valida CPF por região fiscal, CNPJ numérico e o novo CNPJ Alfanumérico (2026).',
        icon: IdentificationCard,
        keywords: [
            'cpf',
            'cnpj',
            'alfanumerico',
            '2026',
            'receita',
            'documento',
            'validador',
            'gerador',
            'brasil',
        ],
        badge: '2026',
    },
    {
        id: 'pessoa-br',
        category: 'br',
        name: 'Gerador de Pessoa Brasileira',
        shortName: 'Pessoa Fake BR',
        tagline: 'Perfis completos para QA & testes',
        description:
            'Gera nome, CPF, RG, nascimento, e-mail, celular com DDD real, endereço e exporta em JSON, CSV ou SQL.',
        icon: UserCircle,
        keywords: [
            'pessoa',
            'mock',
            'fake',
            'qa',
            'teste',
            'cadastro',
            'json',
            'csv',
            'sql',
            'dados',
        ],
    },
    {
        id: 'cartao-luhn',
        category: 'br',
        name: 'Cartão de Teste (Luhn)',
        shortName: 'Cartão Luhn',
        tagline: 'Números válidos para gateways',
        description:
            'Gera e valida cartões matematicamente válidos (Visa, Master, Elo, Amex, Hipercard) com CVV e validade.',
        icon: CreditCard,
        keywords: [
            'cartao',
            'credito',
            'luhn',
            'visa',
            'mastercard',
            'elo',
            'stripe',
            'mercadopago',
            'checkout',
        ],
    },
    {
        id: 'cep-telefone',
        category: 'br',
        name: 'CEP, Telefone BR & WhatsApp',
        shortName: 'CEP & Telefone',
        tagline: 'Máscaras, wa.me e consulta real de CEP',
        description:
            'Formata e valida CEPs/telefones BR, monta link direto do WhatsApp e consulta endereços reais via BrasilAPI/ViaCEP.',
        icon: MapPin,
        keywords: [
            'cep',
            'endereco',
            'viacep',
            'brasilapi',
            'telefone',
            'celular',
            'whatsapp',
            'wa.me',
            'ddd',
        ],
    },

    // 02 // IA
    {
        id: 'tokens-llm',
        category: 'ai',
        name: 'Contador de Tokens & Custo LLM',
        shortName: 'Tokens & Custo',
        tagline: 'Estime contexto e preço de APIs',
        description:
            'Conta tokens em tempo real, mostra ocupação da janela de contexto e compara custo entre GPT, Claude, Gemini e DeepSeek.',
        icon: Coins,
        keywords: [
            'tokens',
            'llm',
            'ia',
            'ai',
            'custo',
            'preco',
            'openai',
            'claude',
            'gemini',
            'deepseek',
            'contexto',
        ],
        badge: 'IA',
    },
    {
        id: 'higienizador-pii',
        category: 'ai',
        name: 'Higienizador de Prompt (Redator PII)',
        shortName: 'Redator PII',
        tagline: 'Mascare dados sensíveis antes da IA',
        description:
            'Remove ou substitui CPF, CNPJ, e-mails, telefones, chaves de API, IPs e JWTs com restauração reversível local.',
        icon: ShieldCheck,
        keywords: [
            'pii',
            'lgpd',
            'privacidade',
            'mascarar',
            'prompt',
            'redator',
            'anonimizar',
            'secret',
            'log',
        ],
        badge: 'IA',
    },
    {
        id: 'conversor-prompt',
        category: 'ai',
        name: 'Conversor para Prompt (JSON/YAML/CSV/MD)',
        shortName: 'JSON/YAML/MD',
        tagline: 'Transforme dados economizando tokens',
        description:
            'Converte instantaneamente entre JSON, YAML, CSV e Tabela Markdown pronta para colar em prompts.',
        icon: Table,
        keywords: [
            'json',
            'yaml',
            'csv',
            'markdown',
            'tabela',
            'converter',
            'prompt',
            'dados',
        ],
    },

    // 03 // SEC
    {
        id: 'jwt-decoder',
        category: 'sec',
        name: 'Inspetor & Decoder de JWT',
        shortName: 'JWT Decoder',
        tagline: 'Inspecione claims e expiração local',
        description:
            'Decodifica Header e Payload no navegador e converte exp/iat/nbf para horário de Brasília.',
        icon: Key,
        keywords: [
            'jwt',
            'token',
            'auth',
            'bearer',
            'header',
            'payload',
            'claims',
            'expiracao',
        ],
    },
    {
        id: 'ids-secrets',
        category: 'sec',
        name: 'UUID v4/v7, ULID, NanoID & Secrets',
        shortName: 'IDs & Secrets',
        tagline: 'Identificadores e chaves criptográficas',
        description:
            'Gera lotes de UUID v4, UUID v7 (ordenável), ULID, NanoID, API keys e senhas fortes com entropia real.',
        icon: Fingerprint,
        keywords: [
            'uuid',
            'uuidv7',
            'ulid',
            'nanoid',
            'secret',
            'senha',
            'password',
            'api key',
            'entropy',
        ],
    },
    {
        id: 'base64-url',
        category: 'sec',
        name: 'Base64, URL & HTML Entities',
        shortName: 'Base64 & URL',
        tagline: 'Encode/Decode UTF-8 sem quebrar acentos',
        description:
            'Codifica e decodifica Base64, Base64URL, URL Encoding e entidades HTML com suporte completo a acentos e emojis.',
        icon: Code,
        keywords: [
            'base64',
            'base64url',
            'url',
            'encode',
            'decode',
            'html',
            'entities',
            'utf8',
        ],
    },
    {
        id: 'hash-checksum',
        category: 'sec',
        name: 'Hash & Checksum (SHA-256 / HMAC)',
        shortName: 'Hash & HMAC',
        tagline: 'Web Crypto API para texto e arquivos',
        description:
            'Calcula SHA-256, SHA-512, SHA-1 e HMAC localmente para textos ou arquivos arrastados, com comparador de integridade.',
        icon: Robot,
        keywords: [
            'hash',
            'sha256',
            'sha512',
            'sha1',
            'hmac',
            'checksum',
            'integridade',
            'arquivo',
        ],
    },

    // 04 // TXT
    {
        id: 'json-diff',
        category: 'txt',
        name: 'JSON Formatter, Validador & Diff',
        shortName: 'JSON & Diff',
        tagline: 'Formate, minifique, ordene e compare',
        description:
            'Valida e formata JSON com ordenação de chaves e inclui aba Diff visual linha a linha.',
        icon: BracketsCurly,
        keywords: [
            'json',
            'format',
            'minify',
            'validar',
            'diff',
            'comparar',
            'pretty',
            'lint',
        ],
    },
    {
        id: 'lorem-br',
        category: 'txt',
        name: 'Lorem Ipsum & Brasil Ipsum',
        shortName: 'Lorem & BR Ipsum',
        tagline: 'Textos placeholder clássicos ou BR',
        description:
            'Gera parágrafos, frases ou palavras em Lorem Clássico, Tech/Startup BR ou Brasil Ipsum (Texto, HTML ou Markdown).',
        icon: TextAlignLeft,
        keywords: [
            'lorem',
            'ipsum',
            'brasil',
            'texto',
            'placeholder',
            'paragrafo',
            'mock',
            'html',
        ],
    },
    {
        id: 'timestamp-cron',
        category: 'txt',
        name: 'Timestamp, ISO 8601 & Cron BR',
        shortName: 'Timestamp & Cron',
        tagline: 'Datas em Brasília e tradutor de Cron',
        description:
            'Converte Unix Timestamp ↔ ISO 8601 ↔ Horário de Brasília e explica expressões Cron com próximas 5 execuções.',
        icon: Clock,
        keywords: [
            'timestamp',
            'unix',
            'epoch',
            'iso',
            'data',
            'hora',
            'brasilia',
            'cron',
            'agendamento',
        ],
    },
    {
        id: 'cores-wcag',
        category: 'txt',
        name: 'Cores (HEX/RGB/HSL/OKLCH) & WCAG',
        shortName: 'Cores & WCAG',
        tagline: 'Conversor moderno + contraste AA/AAA',
        description:
            'Converte entre HEX, RGB, HSL e OKLCH (Tailwind v4) e valida contraste WCAG 2.1 com preview ao vivo.',
        icon: Palette,
        keywords: [
            'cor',
            'cores',
            'hex',
            'rgb',
            'hsl',
            'oklch',
            'wcag',
            'contraste',
            'acessibilidade',
            'tailwind',
        ],
    },

    // 05 // CALC
    {
        id: 'pj-clt',
        category: 'calc',
        name: 'Calculadora PJ vs. CLT & Valor Hora',
        shortName: 'PJ vs. CLT',
        tagline: 'Simulador financeiro dev brasileiro',
        description:
            'Calcula valor hora/projeto ideal e compara propostas CLT (13º, férias, FGTS, benefícios) vs. PJ (Simples/Fator R).',
        icon: CurrencyCircleDollar,
        keywords: [
            'pj',
            'clt',
            'freela',
            'salario',
            'valor hora',
            'imposto',
            'simples nacional',
            'fator r',
            'fgts',
        ],
        badge: 'BR',
    },
    {
        id: 'proporcao-regra3',
        category: 'calc',
        name: 'Proporção, Aspect Ratio & Regra de 3',
        shortName: 'Aspect Ratio & R3',
        tagline: 'Dimensões exatas e regra de 3 rápida',
        description:
            'Calcula regra de 3 simples instantânea e redimensiona larguras/alturas em 16:9, 9:16, 4:3, 1:1 e custom.',
        icon: Calculator,
        keywords: [
            'regra de 3',
            'proporcao',
            'aspect ratio',
            '16:9',
            'resolucao',
            'imagem',
            'video',
        ],
    },
    {
        id: 'css-clamp',
        category: 'calc',
        name: 'Unidades CSS (px/rem/vw) & clamp()',
        shortName: 'CSS & clamp()',
        tagline: 'Conversor fluido pronto para copiar',
        description:
            'Converte px, rem, em e vw/vh com base configurável e gera funções CSS clamp() responsivas.',
        icon: ArrowsOutLineHorizontal,
        keywords: [
            'css',
            'px',
            'rem',
            'em',
            'vw',
            'clamp',
            'responsivo',
            'tipografia',
            'fluida',
        ],
    },
];

export const CATEGORY_MAP = Object.fromEntries(
    TOOL_CATEGORIES.map((cat) => [cat.id, cat]),
) as Record<ToolCategoryId, ToolCategory>;

export const TOOL_MAP = Object.fromEntries(
    TOOLS_REGISTRY.map((tool) => [tool.id, tool]),
) as Record<string, ToolDefinition>;

export function getCategoryTools(categoryId: ToolCategoryId): ToolDefinition[] {
    return TOOLS_REGISTRY.filter((t) => t.category === categoryId);
}

export { Sparkle };
