const config = window.IECP_CONFIG || {};
const looksConfigured = /^https:\/\/.+\.supabase\.co$/i.test(config.supabaseUrl || '')
  && typeof config.supabaseAnonKey === 'string'
  && !config.supabaseAnonKey.includes('SUA_CHAVE');

let client = null;
const insertedIds = new Map();

window.IECPData = {
  configured: looksConfigured,
  async init() {
    if (!looksConfigured) return null;
    const { createClient } = await import('https://esm.sh/@supabase/supabase-js@2');
    client = createClient(config.supabaseUrl, config.supabaseAnonKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
    });
    return client;
  },
  get client() { return client; },
  async session() { return client ? (await client.auth.getSession()).data.session : null; },
  async signIn(email, password) { return client?.auth.signInWithPassword({ email, password }); },
  async signUp(email, password) { return client?.auth.signUp({ email, password }); },
  async resetPassword(email) { return client?.auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}${location.pathname}` }); },
  async signOut() { return client?.auth.signOut(); },
  async list(table, options = {}) {
    if (!client) return { data: [], error: null };
    let query = client.from(table).select(options.select || '*');
    if (options.order) query = query.order(options.order, { ascending: options.ascending ?? false });
    if (options.limit) query = query.limit(options.limit);
    return query;
  },
  async insert(table, row) {
    const result = await client?.from(table).insert(row).select().single();
    if (result?.data?.id) insertedIds.set(`${table}:${row.title || row.name || result.data.id}`, result.data.id);
    return result;
  },
  insertedId(table, title) { return insertedIds.get(`${table}:${title}`); },
  async remove(table, match) {
    let query = client?.from(table).delete();
    Object.entries(match).forEach(([key, value]) => { query = query.eq(key, value); });
    return query;
  },
  async update(table, values, match) {
    let query = client?.from(table).update(values);
    Object.entries(match).forEach(([key, value]) => { query = query.eq(key, value); });
    return query?.select().single();
  },
  subscribe(table, callback) {
    if (!client) return null;
    return client.channel(`iecp-${table}`).on('postgres_changes', { event: '*', schema: 'public', table }, callback).subscribe();
  }
};
