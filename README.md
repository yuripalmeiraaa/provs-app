# Site pra namorada 💌

Um quiz de perguntas com dois botões. Quando ela tenta clicar na resposta errada, rola uma pegadinha: são 14, como o botão que foge, o captcha falso, a senha "eu te amo", os termos e condições absurdos, o cachorro que rouba o botão, a bomba, o cartão de cabeça pra baixo e o download de coragem que trava em 99% e aparece um meme de reação. No final tem chuva de corações e uma mensagem.

## Como usar
1. Abra o site **sem nada depois do `#`**: aparece o editor.
2. Escreva o nome dela, as mensagens e as perguntas. Cada pergunta pode ser de **dois botões** ou de **fotos** (até 6 fotos, enviadas do celular ou por link; ela escolhe uma e só uma é a certa, tipo "quem é o mais bonito?"). Para cada pergunta, escolha a pegadinha e o meme (tem 22 memes clássicos da internet com legenda em português, que você pode mudar, ou o link de qualquer imagem/GIF).
3. Toque em **Testar** pra ver como fica.
4. Toque em **Gerar link** e mande o link pra ela. O quiz inteiro vai dentro do link, então ela não vê o editor.

O que você escreve fica salvo no seu navegador. Se mudar alguma coisa, gere o link de novo.

## Onde o site fica
Hoje o link pra ela usa o githack, que mostra os arquivos deste repositório público como site:
https://rawcdn.githack.com/yuripalmeiraaa/provs-app/e82e4f5ec54c6120fb366238074e3719abfddbdc/index.html

Esse endereço aponta pra uma versão fixa do site. Se o site mudar, é preciso atualizar `SITE_PUBLICO` no `index.html`.

### Opcional: GitHub Pages
1. Logado no GitHub, abra o repositório → **Settings** → **Pages**.
2. Em **Source**, escolha **Deploy from a branch**; em **Branch**, `claude/trusting-hypatia-hkjm9v` e `/ (root)`; **Save**.
3. Troque `SITE_PUBLICO` no `index.html` por `https://yuripalmeiraaa.github.io/provs-app/`.
