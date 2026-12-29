# Pense Rápido!

Quiz de conhecimentos gerais: o primeiro a tocar na alternativa certa leva o ponto. Um só código para o site, o servidor local e o APK.

## Jogar
- **Sala (2 a 20 jogadores, com chat):** pela internet (Netlify) ou no mesmo Wi-Fi, sem internet (app Android ou `npm start`).
- **Contra robôs, no mesmo celular e desafio do dia:** funcionam sem internet. `avulso/pense-rapido.html` abre direto no navegador.

## Regras (src/sala.mjs)
- Modos: **rápido** (só o primeiro certo pontua), **todos** (pontos pela velocidade) e **vidas** (três vidas).
- Fácil 10, média 20, difícil 30; ouro e última valem o dobro; a partir de três acertos seguidos, +5. Erro desconta nada, metade ou tudo.
- O relógio é do servidor. O aparelho informa o tempo do toque, aceito só se combinar com a hora de chegada; assim, internet lenta não rouba a vez. No modo rápido, a sala espera uma pequena margem (0,9 s na internet, 0,25 s no Wi-Fi) antes de decidir.
- A resposta certa só é enviada depois que a pergunta fecha. O banco vai junto na página para o jogo offline; quem souber mexer no código pode consultá-lo.

## Perguntas
Edite os arquivos `perguntas/*.txt`, uma por linha: `nível|pergunta|certa|errada|errada|errada|curiosidade`. Nível 1 a 3; a curiosidade é opcional. As tabelas de `perguntas/gerar.mjs` criam o resto (capitais, siglas, inglês, contas…). `npm run perguntas` confere repetições, tamanho e alternativas e gera `src/banco.mjs`.

## Modo kids
Perguntas em `perguntas/kids.txt` (`pergunta|certa|errada|errada|errada`), com figuras e leitura em voz alta. Errar não desconta. O chat é livre, com filtro de palavrões e de xingamentos leves, e bloqueia telefone, e-mail e link.

## Publicar
Netlify lê o `netlify.toml`. As salas ficam no Netlify Blobs (`pense-salas-v1`) e expiram em 2 horas. O endereço do site está em `src/net.js` (`SITE`) e `build.mjs`.

## Android
Cada envio ao `main` gera o APK no ramo `apk`. Assinatura fixa: segredos `PENSE_KEYSTORE_B64` e `PENSE_KEYSTORE_PASSWORD`.

## Testes
`npm test` cobre regras, salas, robôs e 12 respostas simultâneas em um armazenamento simulado.

Fontes Kanit e Figtree (SIL OFL 1.1). QR Code Generator de Kazuhiko Arase (MIT).
