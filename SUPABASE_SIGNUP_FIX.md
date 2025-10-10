# Solução para o erro "Database error saving new user" no Supabase

## Descrição do Problema
Ao tentar fazer signup no Supabase, está ocorrendo o erro:
```json
{"code":"unexpected_failure","message":"Database error saving new user"}
```

Este erro ocorre quando há problemas no banco de dados do Supabase que impedem a criação de novos usuários.

## Causas Comuns
1. Triggers no banco de dados que falham ao executar
2. Políticas RLS (Row Level Security) muito restritivas
3. Constraints ou validações que impedem a inserção
4. Configurações incorretas de autenticação no Supabase

## Soluções (em ordem de prioridade)

### Solução 1: Verificar e Corrigir Configurações de Email no Dashboard (MAIS COMUM)

1. Acesse o dashboard do Supabase: https://supabase.com/dashboard
2. Selecione seu projeto
3. Vá em **Authentication > Settings**
4. Verifique:
   - **Enable Email Confirmations**: Se estiver desabilitado, habilite
   - **Email Provider**: Certifique-se de que está configurado (pode usar o SMTP padrão do Supabase)
5. Vá em **Authentication > Email Templates**
   - Verifique se o template de confirmação está configurado corretamente
6. Vá em **Authentication > Providers**
   - Certifique-se de que o provider **Email** está habilitado

### Solução 2: Implementar Trigger para Criação Automática de Perfil (RECOMENDADO)

Esta solução usa um trigger no banco de dados para criar automaticamente o perfil do artista quando um novo usuário é registrado.

#### Passos:

1. **Acesse o SQL Editor no dashboard do Supabase:**
   - Vá em **SQL Editor**
   - Clique em **New Query**

2. **Execute o script `fix_supabase_auth.sql`:**
   ```sql
   -- Copie e cole o conteúdo do arquivo fix_supabase_auth.sql aqui
   ```
   Este script vai:
   - Verificar a estrutura da tabela `artists`
   - Criar a tabela se não existir
   - Configurar políticas RLS corretas
   - Verificar triggers e constraints existentes

3. **Execute o script `create_trigger_for_new_user.sql`:**
   ```sql
   -- Copie e cole o conteúdo do arquivo create_trigger_for_new_user.sql aqui
   ```
   Este script vai:
   - Criar uma função que é executada automaticamente quando um novo usuário é criado
   - Criar o perfil do artista automaticamente com base nos metadados do usuário
   - Evitar problemas de permissões

4. **Teste o signup novamente**

### Solução 3: Verificar Políticas RLS na Tabela Artists

Se as políticas RLS estiverem muito restritivas, podem impedir a inserção de novos registros.

1. **No SQL Editor, execute:**
   ```sql
   -- Ver todas as políticas
   SELECT * FROM pg_policies WHERE tablename = 'artists';
   
   -- Desabilitar RLS temporariamente para teste (NÃO recomendado em produção)
   ALTER TABLE public.artists DISABLE ROW LEVEL SECURITY;
   ```

2. **Teste o signup**

3. **Se funcionar, o problema era com as políticas RLS. Reabilite o RLS:**
   ```sql
   ALTER TABLE public.artists ENABLE ROW LEVEL SECURITY;
   ```

4. **Configure políticas RLS corretas** (use o script `fix_supabase_auth.sql`)

### Solução 4: Verificar Logs do Supabase

1. Acesse **Logs** no dashboard do Supabase
2. Procure por erros relacionados ao signup
3. Verifique se há mensagens de erro mais detalhadas

### Solução 5: Verificar se o Email Já Existe

O erro também pode ocorrer se o email já estiver registrado. Para verificar:

1. **No SQL Editor:**
   ```sql
   SELECT * FROM auth.users WHERE email = 'victorgs301194@hotmail.com';
   ```

2. **Se o usuário existir, você pode deletá-lo:**
   ```sql
   -- ATENÇÃO: Isso vai deletar o usuário permanentemente
   DELETE FROM auth.users WHERE email = 'victorgs301194@hotmail.com';
   ```

### Solução 6: Recriar a Tabela Artists (ÚLTIMO RECURSO)

Se nada funcionar, pode ser necessário recriar a tabela:

```sql
-- Backup dos dados existentes (se houver)
CREATE TABLE artists_backup AS SELECT * FROM public.artists;

-- Dropar a tabela
DROP TABLE IF EXISTS public.artists CASCADE;

-- Recriar usando o script fix_supabase_auth.sql
```

## Mudanças no Código

O arquivo `AuthContext.tsx` foi atualizado para:
1. Passar mais informações no `raw_user_meta_data` para o trigger usar
2. Verificar se o perfil foi criado pelo trigger antes de tentar criar manualmente
3. Criar manualmente como fallback se o trigger não existir

## Próximos Passos

1. Execute primeiro a **Solução 1** (verificar configurações de email)
2. Se não resolver, execute a **Solução 2** (trigger)
3. Se ainda não resolver, verifique os logs (Solução 4)
4. Como último recurso, verifique as políticas RLS (Solução 3)

## Testando

Após aplicar as soluções, teste o signup novamente com:
- Um email que nunca foi usado antes
- Uma senha forte (mínimo 6 caracteres)
- Verifique o console do navegador para mensagens de erro adicionais

## Suporte Adicional

Se o problema persistir:
1. Verifique os logs completos no dashboard do Supabase
2. Verifique se há erros no console do navegador
3. Teste com um projeto Supabase novo para isolar o problema

