# Channel Identity: uma skill para o Claude

*[Read in English](README.md)*

Uma skill do [Claude Code](https://claude.com/claude-code) para criar a identidade de
um canal novo no YouTube, com visual, apresentador, elenco, movimento e som,
**uma decisão de cada vez**.

Em cada etapa, o Claude renderiza a mesma cena de teste várias vezes. Entre uma
versão e outra muda só o que está sendo decidido: primeiro o traço, depois o fundo,
depois a paleta, e assim por diante. Você escolhe uma letra, a escolha fica
registrada e a próxima etapa é desenhada em cima dela. No fim, você tem:
- um guia de estilo;
- apresentador e elenco;
- regras de movimento e som;
- logo, avatar e banner;
- um molde de miniatura;
- um caderno que registra o motivo de cada escolha.

A skill nasceu durante a criação de um canal de vídeos explicativos animados, então
ela favorece canais animados e sem rosto desenhados em código. O processo, porém,
serve para qualquer canal.

![A mesma cena de teste em quatro estilos de traço](examples/stroke-styles.jpg)

## As etapas

| # | Etapa | O que você compara |
|---|-------|--------------------|
| 1 | Tom e público | vozes, com falas de exemplo |
| 2 | Traço | 4 imagens da mesma cena |
| 3 | Fundo | 4 imagens |
| 4 | Paleta | 4 imagens com amostras de cor |
| 5 | Tipografia | conjuntos de fonte para título, fala e números |
| 6 | Apresentador | personagens e folhas de expressão, em várias rodadas |
| 7 | Elenco fixo | coadjuvantes, uma fila do elenco e quadros de storyboard |
| 8 | Gráficos e anotações | formas de mostrar informação |
| 9 | Movimento e ritmo | vídeos de 6 segundos |
| 10 | Som | o mesmo vídeo com trilhas e efeitos diferentes |
| 11 | Nome, logo, avatar e banner | marcas no tamanho real |
| 12 | Molde de miniatura | layouts em tamanho cheio e no tamanho do feed |
| → | Piloto | um vídeo de 1 a 3 minutos com tudo junto |

Cada rodada tem de 3 a 4 opções com prós e contras, seguidas de uma recomendação.
Você pode responder com:
- uma letra;
- uma combinação, como "B com as transições do C";
- o que não gostou, como "não gostei de nenhum apresentador".

A rodada seguinte se adapta à resposta.

## Instalação

**Como plugin do Claude Code:**

```
/plugin marketplace add AndreZAraujo/channel-identity-skill
/plugin install channel-identity@channel-identity
```

**Manualmente:** copie `skills/channel-identity/` para `~/.claude/skills/` ou para
`.claude/skills/` dentro de um projeto.

Depois, peça algo como *"me ajude a montar a identidade do meu canal novo"*.

### Requisitos

- Chrome ou Chromium, rodando sem janela para renderizar as cenas
- Node.js 22 ou mais novo
- ffmpeg
- Python 3 com numpy, para os esboços de som

O conteúdo de cada arquivo e os comandos para testar as ferramentas estão no
[README em inglês](README.md#whats-inside).

## Observações

- **Inspiração não é cópia.** Se você citar um canal que admira, a skill aproveita o
  ritmo e a estrutura dele, nunca o visual ou os personagens.
- **Música:** música original sintetizada em código (ou melodias em domínio público)
  pode ir para o vídeo publicado; fora isso, use música com licença para o YouTube, como
  YouTube Audio Library, Epidemic Sound ou Artlist, ou encomende de um compositor. Os
  efeitos sonoros funcionam melhor com gravações reais do que sintetizados.
- **Depois: os vídeos.** Com a identidade pronta, a skill irmã
  [video-production](https://github.com/AndreZAraujo/video-production-skill) leva cada
  vídeo da ideia ao envio em 15 etapas aprovadas.
- **O elenco fixo não usa pessoas nem marcas reais.** A skill desenha tipos originais.
- **Texto medido, não no olho.** A maioria assiste no celular, onde um quadro de 1280×720 aparece a
  uns 30% do tamanho. `scripts/layout_check.mjs` mede cada texto em pixels reais (mínimo de 28 px
  num quadro de 720 de altura), acusa rótulo em cima do gráfico ou de outro texto e espaço vazio
  demais.

## Licença

MIT. Veja o arquivo [LICENSE](LICENSE).
