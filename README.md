# IECP — Instituto Equatorial de Contenção Paranormal

Plataforma para uma única campanha de RPG paranormal. O IECP é uma interface institucional responsiva para mestra e agentes: operações, fichas, sessões, investigação, arquivo paranormal, inventário, comunicações, documentação, monitoramento, laboratório, saúde, diretoria e arquivo proibido.

## O que está implementado

- Central com indicadores, operações, painel M.A.R.I.A., Quatro Conselheiros, rolagem e terminal funcional.
- Navegação responsiva para todos os departamentos, com formulários e estados vazios explícitos.
- Motor de regras explicável da M.A.R.I.A.; ele nunca se apresenta como IA externa ou análise científica.
- Criador de ficha em etapas: origem, atributos, classe, perícias e cálculo inicial de PV/PE/SAN. Ele incorpora as origens do suplemento fornecido e as regras-base de criação; a mestra pode prevalecer sobre qualquer regra da campanha.
- Autenticação por e-mail, recuperação de senha e atualização em tempo real quando o Supabase está configurado.
- Migrações SQL com RLS, permissões da mestra, Storage privado, documentos protegidos no banco e auditoria estrutural.
- Modo demonstração deliberadamente efêmero: não usa `localStorage` como banco compartilhado e não afirma sincronização.

## Estrutura

| Caminho | Finalidade |
| --- | --- |
| `index.html` | Interface e diálogos da aplicação. |
| `app.js` | Interface, regras da M.A.R.I.A. e fluxos operacionais. |
| `data-service.js` | Adaptador para Auth, PostgreSQL e Realtime do Supabase. |
| `config.example.js` | Modelo para inserir apenas URL e chave `anon` públicas. |
| `supabase/schema.sql` | Esquema inicial e políticas base. |
| `supabase/migrations/002_campaign_features.sql` | Sessões, conselheiros, análises, Storage e segurança complementar. |
| `supabase/migrations/003_character_sheets.sql` | Poder de origem, contexto e fontes da ficha criada. |

## Configurar o Supabase

1. Crie um projeto no [Supabase](https://supabase.com/) e habilite o provedor de e-mail em Authentication.
2. Execute, nesta ordem, `supabase/schema.sql`, `supabase/migrations/002_campaign_features.sql` e `supabase/migrations/003_character_sheets.sql` no SQL Editor.
3. Copie `config.example.js` para `config.js` e informe a URL do projeto e a chave `anon` pública. A `service_role` jamais deve ir para o navegador, para `config.js` ou para o repositório.
4. Crie a conta da mestra no painel Authentication. Após o primeiro login, execute no SQL Editor, trocando o UUID:

```sql
update public.profiles
set role = 'mestra'
where id = 'UUID_DA_USUARIA_MESTRA';
```

5. Crie as contas dos jogadores pelo painel de Authentication ou pelo fluxo “Criar acesso”. Perfis novos recebem o papel `agente`; vincule cada um ao respectivo registro em `public.agents.profile_id` como mestra.
6. Crie registros de conselheiros, missões e agentes pela Diretoria. Os nomes dos conselheiros não precisam de alteração no código.

O bucket `iecp-private` é criado pela migration e permanece privado. Arquivos devem ser enviados com caminhos registrados em `documents.storage_path` ou `evidence.storage_path`; as políticas de Storage conferem a mesma autorização antes do download.

## Executar localmente

Use um servidor estático — abrir o HTML diretamente pode bloquear a importação do cliente Supabase em alguns navegadores:

```powershell
npx serve .
```

O modo sem Supabase é uma apresentação visual funcional, com dados em memória. Não o use para dados reais, nem como prova de autenticação, RLS ou sincronização.

## Segurança e limites operacionais

- RLS é a fonte de autorização; ocultar menus não é considerado proteção.
- A mestra é atribuída somente de forma administrativa. Agentes não podem conceder a si mesmos esse papel.
- A RPC `update_my_agent_notes` limita a edição própria aos campos narrativos autorizados; NEX, patente e vínculo de perfil ficam sob gestão da mestra.
- O histórico de criação e de ações administrativas fica preparado nas tabelas de auditoria. Para registrar cada login com IP/dispositivo, configure um webhook/Edge Function de auditoria do Supabase: o navegador não deve coletar ou forjar esse dado.
- Antes de publicar, teste com ao menos uma conta `mestra` e uma `agente`, especialmente URLs diretas de Storage e documentos ultrassecretos.

## Backup e publicação

Faça backup com `pg_dump` ou pelo painel do Supabase, incluindo Storage. Exemplo:

```powershell
supabase db dump --db-url "postgresql://..." --file backup-iecp.sql
```

Publique os arquivos estáticos em Vercel, Netlify, Cloudflare Pages ou hospedagem equivalente, configure a URL de produção em Authentication → URL Configuration e mantenha `config.js` com somente chaves públicas. A integração não é considerada online até que essas etapas sejam concluídas e testadas.
