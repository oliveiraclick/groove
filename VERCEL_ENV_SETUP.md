# Configuração de Variáveis de Ambiente no Vercel

Este projeto usa **Vite** como bundler, que requer que todas as variáveis de ambiente expostas ao client-side sejam prefixadas com `VITE_`.

## Variáveis Necessárias

Configure as seguintes variáveis de ambiente no Vercel (Settings > Environment Variables):

### Supabase
- `VITE_SUPABASE_URL` - URL do seu projeto Supabase
- `VITE_SUPABASE_ANON_KEY` - Chave anônima (pública) do Supabase

### Gemini API
- `VITE_GEMINI_API_KEY` - Chave da API do Google Gemini

### Administração
- `VITE_ADMIN_EMAIL` - Email do administrador principal

## Importante

⚠️ **TODAS as variáveis devem ter o prefixo `VITE_`** para funcionarem no Vercel!

No Vite, variáveis de ambiente são acessadas via `import.meta.env.VITE_*` e não `process.env.*`.

## Como Configurar no Vercel

1. Acesse seu projeto no Vercel
2. Vá em **Settings** > **Environment Variables**
3. Adicione cada variável acima com seus valores correspondentes
4. Selecione os ambientes (Production, Preview, Development)
5. Clique em **Save**
6. Faça um novo deploy para aplicar as mudanças

## Verificação Local

Para testar localmente, crie um arquivo `.env` na raiz do projeto:

```env
VITE_SUPABASE_URL=your_supabase_url_here
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key_here
VITE_GEMINI_API_KEY=your_gemini_api_key_here
VITE_ADMIN_EMAIL=admin@example.com
```

⚠️ **Nunca commite o arquivo `.env` no Git!** (Já está no .gitignore)

