-- Script para corrigir problemas de autenticação no Supabase

-- 1. Verificar se a tabela artists existe e tem as colunas corretas
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'artists'
ORDER BY ordinal_position;

-- 2. Verificar políticas RLS na tabela artists
SELECT * FROM pg_policies WHERE tablename = 'artists';

-- 3. Desabilitar RLS temporariamente na tabela artists (se necessário)
-- ALTER TABLE artists DISABLE ROW LEVEL SECURITY;

-- 4. Criar a tabela artists se não existir
CREATE TABLE IF NOT EXISTS public.artists (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    phone TEXT,
    city TEXT,
    status TEXT DEFAULT 'pending',
    referred_by UUID REFERENCES public.artists(id),
    genre JSONB DEFAULT '{"primary": "", "secondary": []}'::jsonb,
    image_url TEXT,
    bio TEXT DEFAULT '',
    socials JSONB DEFAULT '{}'::jsonb,
    profile_completeness JSONB DEFAULT '{"is_complete": false, "missing_fields": []}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Habilitar RLS
ALTER TABLE public.artists ENABLE ROW LEVEL SECURITY;

-- 6. Criar políticas RLS básicas
-- Política para permitir inserção durante signup (permite inserção se o id do usuário é o mesmo que está sendo inserido)
DROP POLICY IF EXISTS "Users can insert their own artist profile" ON public.artists;
CREATE POLICY "Users can insert their own artist profile"
ON public.artists
FOR INSERT
WITH CHECK (auth.uid() = id);

-- Política para permitir que usuários leiam seus próprios dados
DROP POLICY IF EXISTS "Users can read their own artist profile" ON public.artists;
CREATE POLICY "Users can read their own artist profile"
ON public.artists
FOR SELECT
USING (auth.uid() = id);

-- Política para permitir que usuários atualizem seus próprios dados
DROP POLICY IF EXISTS "Users can update their own artist profile" ON public.artists;
CREATE POLICY "Users can update their own artist profile"
ON public.artists
FOR UPDATE
USING (auth.uid() = id);

-- Política para permitir que todos leiam perfis aprovados (para listagens públicas)
DROP POLICY IF EXISTS "Anyone can read approved artists" ON public.artists;
CREATE POLICY "Anyone can read approved artists"
ON public.artists
FOR SELECT
USING (status = 'approved');

-- 7. Verificar se há triggers problemáticos
SELECT 
    trigger_name,
    event_manipulation,
    event_object_table,
    action_statement
FROM information_schema.triggers
WHERE event_object_table = 'artists';

-- 8. Verificar constraints na tabela artists
SELECT
    conname AS constraint_name,
    contype AS constraint_type,
    pg_get_constraintdef(oid) AS definition
FROM pg_constraint
WHERE conrelid = 'public.artists'::regclass;

