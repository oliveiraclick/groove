import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = !!(supabaseUrl && supabaseKey);

let supabaseInstance: SupabaseClient;

if (isSupabaseConfigured) {
  supabaseInstance = createClient(supabaseUrl, supabaseKey);
} else {
  console.error(
`************************************************************
*** ERRO: FALHA AO INICIALIZAR O SUPABASE!             ***
*** A aplicação não está conectada a um banco de dados. ***
*** Verifique seu arquivo .env ou as configs de deploy.  ***
************************************************************`
  );

  // Um cliente de simulação (mock) seguro e sem estado para evitar que a aplicação quebre.
  // Ele permite que as chamadas encadeadas funcionem, mas sempre retorna dados vazios.
  const createMockSupabaseClient = () => {
      const MOCK_QUERY_BUILDER: any = {
          select: function() { return this; },
          insert: function() { return this; },
          update: function() { return this; },
          upsert: function() { return this; },
          delete: function() { return this; },
          from: function() { return this; },
          eq: function() { return this; },
          in: function() { return this; },
          or: function() { return this; },
          not: function() { return this; },
          order: function() { return this; },
          limit: function() { return this; },
          // Métodos que terminam a cadeia e retornam uma Promessa
          single: function() { return Promise.resolve({ data: null, error: null }); },
          maybeSingle: function() { return Promise.resolve({ data: null, error: null }); },
          // Método `then` para permitir `await` em uma cadeia não terminada
          then: function(resolve: (value: { data: any[]; error: null; }) => void) {
              resolve({ data: [], error: null });
          },
      };

      const MOCK_CHANNEL: any = {
          on: function() { return this; },
          subscribe: function() {
              return {
                  unsubscribe: () => Promise.resolve('ok'),
              };
          },
      };

      return {
          from: (table: string) => MOCK_QUERY_BUILDER,
          auth: {
              getSession: () => Promise.resolve({ data: { session: null }, error: null }),
              onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
              signInWithPassword: () => Promise.resolve({ data: { user: null, session: null }, error: new Error('Supabase not configured') }),
              signUp: () => Promise.resolve({ data: { user: null, session: null }, error: new Error('Supabase not configured') }),
              signOut: () => Promise.resolve({ error: null }),
              resetPasswordForEmail: () => Promise.resolve({ data: {}, error: null }),
              updateUser: () => Promise.resolve({ data: { user: null }, error: new Error('Supabase not configured') }),
          },
          channel: (name: string) => MOCK_CHANNEL,
          removeChannel: () => Promise.resolve('ok'),
          storage: {
              from: (bucket: string) => ({
                  upload: () => Promise.resolve({ data: null, error: new Error('Supabase not configured') }),
                  remove: () => Promise.resolve({ data: [], error: null }),
                  getPublicUrl: (path: string) => ({ data: { publicUrl: '' } }),
              }),
          },
      } as any;
  };
  
  supabaseInstance = createMockSupabaseClient();
}

export const supabase: SupabaseClient = supabaseInstance;