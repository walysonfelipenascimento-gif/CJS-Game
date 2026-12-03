# EXÉRCITO BRASILEIRO — Roblox experience

Projeto Roblox organizado para edição com [Rojo](https://rojo.space/).

## Estrutura
- `src/client/OpeningSequence.client.lua`: abertura cinematográfica executada no cliente.
- `default.project.json`: mapeamento Rojo para Roblox Studio.

## Instalação
1. Instale o Rojo no computador e conecte-o ao Roblox Studio.
2. Abra este projeto com Rojo usando `rojo serve` e conecte o plugin do Studio.
3. Sincronize o projeto. O LocalScript será colocado em `StarterPlayer/StarterPlayerScripts`.
4. No início do arquivo `OpeningSequence.client.lua`, substitua os IDs de imagem pelos assets de brasão e floresta que você tenha direito de usar.
5. Coloque no campo `ANTHEM_SOUND_ID` o ID de uma gravação do Hino do Exército Brasileiro que você tenha autorização para usar. O projeto não inclui nem redistribui a gravação.

## Como funciona
A interface cobre a tela, toca o ambiente, apresenta o brasão, abre duas folhas laterais para revelar a floresta e mostra o título e o botão **INICIAR**. Ao iniciar, a interface faz uma transição e se remove. A abertura é local por jogador e não altera o terreno nem os sistemas do mapa.

## Observações
- Os IDs de imagem e áudio começam vazios/zerados de propósito; adicione seus próprios assets no Roblox.
- Teste no Studio em modo Play e confira a escala em celular.
- Esta implementação é uma primeira versão funcional da abertura; os assets finais e a sincronização com a experiência precisam ser configurados no Roblox Studio.
