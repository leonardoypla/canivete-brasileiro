# Canivete Brasileiro

Caixa de ferramentas web 100% client-side voltada para desenvolvedores brasileiros, com identidade visual Neo-Brutalista inspirada nas cores do Brasil e foco em privacidade (todos os dados são processados localmente no navegador).

## Ferramentas incluídas (18 utilitários)

- **Dados Brasileiros:** Gerador/Validador de CPF & CNPJ, Gerador de Pessoa BR, Cartão de Teste (Luhn) e CEP & Telefone.
- **IA & LLMs:** Contador de Tokens, Higienizador de PII (anonimização de dados sensíveis) e Conversor de Prompt.
- **Segurança & Encoding:** JWT Decoder, Gerador de IDs & Secrets, Base64 / URL Encoder e Hash & Checksum.
- **Texto & Design:** JSON Diff, Lorem Ipsum BR, Timestamp & Cron e Verificador de Contraste (WCAG).
- **Calculadoras Dev:** Comparador PJ vs CLT, Proporção / Regra de 3 e Gerador de CSS `clamp()`.

## Stack

- **React 19** + **TypeScript**
- **Vite 6** + **Tailwind CSS v4**
- **Phosphor Icons**
- **Docker** (build multi-stage Node 22 + Nginx)

## Rodando localmente

```bash
npm install
npm run dev
```

## Build de produção

```bash
npm run types:check
npm run build
```

---

Feito por [Leonardo y Plá](https://ypla.dev).
