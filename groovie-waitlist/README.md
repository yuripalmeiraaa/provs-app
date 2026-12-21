# Groovie · Acesso antecipado

Landing page de acesso antecipado da Groovie (smoothie em garrafa). HTML, CSS e JS puros: sem build, sem dependências.
Os inscritos (nome, e-mail e o sabor que querem provar primeiro) ficam salvos numa tabela do [Supabase](https://supabase.com) (plano gratuito resolve).

## Arquivos

| Arquivo | O que é |
|---|---|
| `index.html` | A página |
| `img/` | Personagens do clube da mata, com fundo transparente (tucano, mico, jaguatirica) |
| `logo.svg` | Logo Groovie. em vetor (também usada como ícone da aba) |
| `styles.css` | Visual (cores no topo, em `:root`) |
| `script.js` | Validação e envio do formulário |
| `turma.html` / `turma.js` | Página "A turma": como os três se conheceram, as cenas de cada bicho e os perfis. O "Quero … primeiro" leva ao formulário da principal com o sabor marcado |
| `historias.js` | Abre e fecha o painel com a história de cada bicho ("Conhecer a história" em cada cena) |
| `historias.md` | As três histórias em texto corrido, pra usar em embalagem, Instagram etc. |
| `motion.js` | Animações: letras do título, bichos que seguem o mouse, cenas do clube presas na tela, contador, confete e cursor. Quem liga "reduzir movimento" no celular ou no computador vê a página parada |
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
- **Votos nos sabores**: quem se inscreve pode escolher o sabor (opcional), e os botões "Quero esse" dos cartões já marcam a escolha. A contagem de votos por sabor está comentada no fim do `supabase.sql`.
- **Já rodou o SQL antes?** Rode o `supabase.sql` de novo: ele só adiciona a coluna `flavor`, sem apagar nada.
- **Novo sabor**: copie um `<article class="flavor">` e um `<label class="chip">` no `index.html`, coloque a imagem em `img/` e acrescente o valor na lista do `check (flavor in (...))` do SQL.
- **E-mail repetido** não duplica: a pessoa vê "você já está na lista".
- **Origem**: se o link tiver `?utm_source=instagram` (ou `?ref=amigo`), isso é salvo na coluna `source`. Assim você sabe de onde veio cada inscrito.
- **Anti-robô**: um campo escondido descarta envios automáticos simples.
- **LGPD**: antes de divulgar, vale adicionar uma linha tipo "Usamos seu e-mail só para avisar do lançamento" com link para uma política de privacidade.

## Página dos membros fundadores (`fundadores.html`)

Modelo da página com os 1000 primeiros compradores. Hoje ela mostra **nomes de exemplo** (com um aviso preto no topo dizendo isso) e ainda não tem link vindo da página principal.

| Arquivo | O que é |
|---|---|
| `fundadores.html` | A página |
| `fundadores.css` | Visual (mesmas cores e fonte da prévia) |
| `fundadores.js` | Contador, busca, filtros, "Mostrar mais" e link de cada membro |
| `fundadores-dados.js` | **A lista de membros.** Hoje é de exemplo; o formato real está explicado no topo do arquivo |

- **Link de cada membro**: `fundadores.html#n0427` abre a página já no cartão do nº 0427 (o formato antigo `?n=427` também funciona). Clicar num cartão copia esse link, pra pessoa compartilhar.
- **Quem não autorizou aparecer** entra com `nome: null` e aparece como "Membro fundador", só com o número.
- **Antes de publicar de verdade**: troque os dados de exemplo pela lista real (`FUNDADORES_EXEMPLO = false` some com o aviso) e só inclua nomes de quem marcou que autoriza aparecer.

## Pin digital de membro fundador (`pin.html`)

Mostra o pin de cada membro e baixa como imagem PNG, desenhada no próprio navegador (sem servidor).

| Arquivo | O que é |
| --- | --- |
| `pin.html` | A página: número, bicho do sabor e nome (opcional) |
| `pin.css` | Visual da página (usa a base de `fundadores.css`) |
| `pin.js` | Desenha o pin e o story no `<canvas>` e faz o download |

- **Dois formatos**: **Pin** (1000×1000, fundo transparente, pra usar em qualquer lugar) e **Story** (1080×1920, no fundo da cor do sabor, com logo, número e nome).
- **Link de cada membro**: `pin.html#n0427` abre o pin do nº 0427 já com o bicho e o nome que estão em `fundadores-dados.js`. Na página dos fundadores, clicar num cartão mostra "Ver o pin →".
- **Compartilhar**: no celular aparece um botão que abre o compartilhamento do sistema (Instagram, WhatsApp...) com a imagem.
- Com os dados de exemplo, qualquer número pode ser montado. Quando a lista real entrar (`FUNDADORES_EXEMPLO = false`), o bicho passa a seguir o que está cadastrado pro número.
