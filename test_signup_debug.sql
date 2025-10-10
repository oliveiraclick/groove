-- Script de Debug para Investigar Problema de Signup no Supabase

-- 1. VERIFICAR SE O USUÁRIO JÁ EXISTE
SELECT 
    id, 
    email, 
    created_at,
    email_confirmed_at,
    raw_user_meta_data
FROM auth.users 
WHERE email = 'victorgs301194@hotmail.com';

-- Se retornar algum resultado, o usuário já existe.
-- Para deletar (CUIDADO!):
-- DELETE FROM auth.users WHERE email = 'victorgs301194@hotmail.com';

-- 2. VERIFICAR ESTRUTURA DA TABELA ARTISTS
SELECT 
    column_name, 
    data_type, 
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_schema = 'public' 
AND table_name = 'artists'
ORDER BY ordinal_position;

-- 3. VERIFICAR POLÍTICAS RLS NA TABELA ARTISTS
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual,
    with_check
FROM pg_policies 
WHERE tablename = 'artists';

-- 4. VERIFICAR SE RLS ESTÁ ATIVO
SELECT 
    schemaname,
    tablename,
    rowsecurity
FROM pg_tables 
WHERE tablename = 'artists';

-- 5. VERIFICAR TRIGGERS NA TABELA AUTH.USERS
SELECT 
    trigger_name,
    event_manipulation,
    event_object_table,
    action_statement,
    action_timing
FROM information_schema.triggers
WHERE event_object_schema = 'auth'
AND event_object_table = 'users';

-- 6. VERIFICAR TRIGGERS NA TABELA ARTISTS
SELECT 
    trigger_name,
    event_manipulation,
    event_object_table,
    action_statement,
    action_timing
FROM information_schema.triggers
WHERE event_object_schema = 'public'
AND event_object_table = 'artists';

-- 7. VERIFICAR CONSTRAINTS NA TABELA ARTISTS
SELECT
    tc.constraint_name,
    tc.constraint_type,
    tc.table_name,
    kcu.column_name,
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
    ON tc.constraint_name = kcu.constraint_name
    AND tc.table_schema = kcu.table_schema
LEFT JOIN information_schema.constraint_column_usage AS ccu
    ON ccu.constraint_name = tc.constraint_name
    AND ccu.table_schema = tc.table_schema
WHERE tc.table_schema = 'public'
AND tc.table_name = 'artists';

-- 8. VERIFICAR CONFIGURAÇÕES DE AUTH
SELECT 
    key, 
    value
FROM pg_settings 
WHERE name LIKE '%auth%'
OR name LIKE '%security%'
LIMIT 20;

-- 9. TENTAR INSERIR UM REGISTRO DE TESTE NA TABELA ARTISTS (para verificar permissões)
-- ATENÇÃO: Isso só vai funcionar se você tiver um usuário válido
-- Substitua 'UUID_DO_USUARIO' por um UUID válido ou comente esta linha

-- INSERT INTO public.artists (
--     id,
--     name,
--     email,
--     phone,
--     city,
--     status,
--     genre,
--     image_url,
--     bio,
--     socials,
--     profile_completeness
-- ) VALUES (
--     'UUID_DO_USUARIO'::uuid,
--     'Test User',
--     'test@example.com',
--     '123456789',
--     'Test City',
--     'pending',
--     '{"primary": "", "secondary": []}'::jsonb,
--     'https://example.com/image.jpg',
--     '',
--     '{}'::jsonb,
--     '{"is_complete": false, "missing_fields": []}'::jsonb
-- );

-- 10. VERIFICAR ÚLTIMOS ERROS NO LOG (se disponível)
-- Nota: Isso pode não funcionar dependendo das permissões
SELECT * FROM pg_stat_statements 
WHERE query LIKE '%auth%' 
ORDER BY last_exec_desc DESC 
LIMIT 10;

-- ========================================
-- RESULTADOS ESPERADOS:
-- ========================================
-- Query 1: Não deve retornar nada (ou retornar o usuário se já existir)
-- Query 2: Deve mostrar todas as colunas da tabela artists
-- Query 3: Deve mostrar políticas RLS (pelo menos 3-4 políticas)
-- Query 4: rowsecurity deve ser 't' (true)
-- Query 5: Pode ou não ter triggers (se tiver, verificar se está funcionando)
-- Query 6: Pode ou não ter triggers
-- Query 7: Deve mostrar constraints (PK, FK, etc)

