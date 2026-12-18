# Groovie · Lista de espera

Landing page de lista de espera da Groovie (smoothie em garrafa). HTML, CSS e JS puros: sem build, sem dependências.
Os inscritos (nome + e-mail) ficam salvos numa tabela do [Supabase](https://supabase.com) (plano gratuito resolve).

## Arquivos

| Arquivo | O que é |
|---|---|
| `index.html` | A página |
| `logo.svg` | Logo Groovie. em vetor (também usada como ícone da aba) |
| `styles.css` | Visual (cores no topo, em `:root`) |
| `script.js` | Validação e envio do formulário |
| `config.js` | **Onde você cola as chaves do Supabase** |
| `supabase.sql` | Cria a tabela e as regras de segurança |

## Colocar no ar (uns 10 minutos)

1. **Crie o banco**: crie um projeto grátis em supabase.com. No painel, vá em **SQL Editor**, cole o conteúdo de `supabase.sql` e clique em **Run**.
2. **Pegue as chaves**: em **Project Settings > API** (ou **Data API**), copie a **Project URL** e a chave **anon / public**.
3. **Configure**: cole as duas em `config.js`. Nunca use a chave `service_role` aqui.
4. **Publique**: arraste a pasta `groovie-waitlist` para [app.netlify.com/drop](https://app.netlify.com/drop), ou importe o repositório na Vercel apontando a pasta raiz para `groovie-waitlist`. Depois, ligue seu domínio (ex.: `groovie.com.br`).

## Ver quem se inscreveu

No Supabase: **Table Editor > waitlist**. Dá pra exportar em CSV para mandar e-mail pelo Mailchimp, Brevo etc.

## Detalhes

- **Sem Supabase configurado**, a página funciona em modo demonstração: guarda só no navegador de quem testou (útil para ver o visual, não para coletar de verdade).
- **E-mail repetido** não duplica: a pessoa vê "você já está na lista".
- **Origem**: se o link tiver `?utm_source=instagram` (ou `?ref=amigo`), isso é salvo na coluna `source`. Assim você sabe de onde veio cada inscrito.
- **Anti-robô**: um campo escondido descarta envios automáticos simples.
- **LGPD**: antes de divulgar, vale adicionar uma linha tipo "Usamos seu e-mail só para avisar do lançamento" com link para uma política de privacidade.
