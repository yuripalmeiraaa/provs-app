---
name: edicao-motion
description: Edita vídeos verticais curtos (Reels, TikTok, Shorts) com motion design - pessoa falando alternando com telas de apoio animadas, legenda palavra por palavra, zoom in/out, colagem, parallax, tipografia cinética e efeitos sonoros leves. Use quando pedirem para editar um vídeo, criar um motion/reel a partir de roteiro, legendar ou traduzir a legenda de um vídeo, ou imitar uma referência de edição.
---

# Edição motion

A cena é um HTML em que cada quadro é função do tempo (`M.seek(t)`). O render fotografa quadro a quadro, aplica motion blur nos trechos rápidos, sintetiza os efeitos sonoros e mistura com a voz.

## Escolha o ponto de partida

| Pedido | Comece por |
|---|---|
| Pessoa falando + imagens de apoio | `exemplos/4-fala-e-apoio.html` (`engine/fala.js`) |
| Documentário, corte seco, energia | `exemplos/1-documental.html` |
| Arte clássica, profundidade, mundos | `exemplos/2-mundos-parallax.html` |
| Colagem editorial limpa | `exemplos/3-colagem-editorial.html` |

Leia `references/estilos.md` antes de definir o visual.

## Fluxo: editar um vídeo com fala

1. **Trabalhe fora do repositório** (scratchpad). Nunca faça commit do vídeo, da fonte ou do rosto da pessoa.
2. `ffprobe` no original. Se vier abaixo de 1080x1920, avise e peça o arquivo original; os cortes continuam valendo depois da troca.
3. `engine/quadros.sh in.mp4 f` e `ffmpeg -i in.mp4 voz.wav`.
4. **Tempos:** prefira `engine/transcrever.py`, que dá o tempo de cada palavra e o que foi dito de fato. Corrija nomes próprios e siglas (ele troca "IRS" por "IAS"). Sem acesso ao modelo e com roteiro, use `engine/alinhar.py`.
5. **Tabela de planos:** uma linha por frase: tempo, fala ou apoio, o que aparece, legenda. Alterne a cada 1 a 3 s. A tela de apoio mostra o que a frase diz, não um enfeite.
6. **Texto atrás da pessoa** (1 ou 2 vezes por vídeo): `engine/recorte.py` só nesses trechos.
7. Monte a cena e veja a prévia: `node engine/previa.mjs cena.html folha.jpg 7 0.5 1.2 ...`, com um tempo no meio e um na entrada de cada plano.
8. Corrija e só então renderize:
   `node engine/render.mjs cena.html final.mp4 --audio voz.wav --sub 5 --partes 4 --sfx 0.3 --crf 18 --folha final.jpg`
9. Confira duração, sincronia e volume antes de entregar.

## Paleta

Os exemplos usam laranja e creme. A paleta azul da empresa está em `paletas/azul.json` (azul #4D98F5, azul profundo #254E7C, marinho #141D2E, fundo branco a cinza) e **é o padrão para os vídeos da marca**. Para trocar só as cores de uma edição pronta:
`python3 engine/recolorir.py paletas/azul.json cena.html nova.html fala.css nova.css fala.js nova.js`
Recolorir também `fala.css` e `fala.js` (em cópias ao lado da cena). Para outra marca, amostre as cores da arte enviada e crie outro JSON.

## Regras que evitam erro

- Zoom alternado: um plano aproxima, o seguinte afasta. Variação de 10 a 30%, mais um tranco curto no corte.
- Legenda em até 3 linhas curtas, uma palavra grande por bloco. Não deixe palavra curta sozinha numa linha.
- Item que ainda não entrou fica com opacidade 0; só deslocar deixa pedaço aparecendo na borda.
- Palavra grande: `white-space:nowrap` e folga nas bordas contando o zoom.
- Objeto que entra não pode cruzar a legenda: traga de lado ou de cima. Carimbo sempre com fundo opaco e sem tapar a data.
- Efeito sonoro sempre abaixo da voz (`--sfx` entre 0.25 e 0.35).
- Só gere imagem por desenho próprio, material da pessoa ou fonte com licença. Não copie os arquivos das referências.
- Não altere rosto ou corpo de quem aparece no vídeo.
- Tema jurídico, fiscal ou de saúde: traduza sem endurecer nem suavizar ("em geral" continua "generally").

## API

`M.scene(el,a,b,fn)`, `M.over(fn)`, `M.blur([a,b])`, `M.sfx(t,tipo,vol)` (whoosh, hit, tick, pop, riser, glitch, rip), `M.video(img,pasta,fps,n)`, `M.glitch`, `M.negativo`, `M.grain`, `tw`, `kf`, `set`, `split`, `lettersIn`, `type`, `shatter`, `paper`, `E`. Abra a cena no navegador com `?play` para assistir.

Fontes em `fonts/` (licença OFL). Fonte da pessoa: `@font-face` na cena e `--fonte` no `:root`.
