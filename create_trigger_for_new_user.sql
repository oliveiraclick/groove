-- Solução: Criar um trigger que automaticamente cria o perfil do artista quando um novo usuário é criado

-- 1. Criar função que será executada pelo trigger
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  -- Verificar se o usuário tem user_type = 'artist' nos metadados
  IF (NEW.raw_user_meta_data->>'user_type' = 'artist') THEN
    -- Inserir na tabela artists
    INSERT INTO public.artists (
      id,
      name,
      email,
      phone,
      city,
      status,
      genre,
      image_url,
      bio,
      socials,
      profile_completeness
    ) VALUES (
      NEW.id,
      COALESCE(NEW.raw_user_meta_data->>'name', NEW.email),
      NEW.email,
      COALESCE(NEW.raw_user_meta_data->>'phone', ''),
      COALESCE(NEW.raw_user_meta_data->>'city', ''),
      'pending',
      '{"primary": "", "secondary": []}'::jsonb,
      'https://images.pexels.com/photos/1043471/pexels-photo-1043471.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
      '',
      '{}'::jsonb,
      '{"is_complete": false, "missing_fields": ["bio", "imageUrl", "youtubeVideoId", "plans"]}'::jsonb
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Remover trigger existente se houver
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- 3. Criar trigger para chamar a função quando um novo usuário for criado
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 4. Garantir que a função possa ser executada
GRANT EXECUTE ON FUNCTION public.handle_new_user() TO service_role;

