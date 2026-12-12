<!-- translation-of: docs/user/04-PublishingAndForking.md source-hash: 0014d74c59859c59 -->
# 04 — Publicar e remixar

<!-- languages -->
[English](../04-PublishingAndForking.md) · [العربية](../ar/04-PublishingAndForking.md) · [Deutsch](../de/04-PublishingAndForking.md) · [Español](../es/04-PublishingAndForking.md) · [Français](../fr/04-PublishingAndForking.md) · [Bahasa Indonesia](../id/04-PublishingAndForking.md) · [日本語](../ja/04-PublishingAndForking.md) · [한국어](../ko/04-PublishingAndForking.md) · **Português (Brasil)** · [中文（简体）](../zh/04-PublishingAndForking.md)
<!-- /languages -->

Este é o coração do ForkBuild. **Publicar** compartilha sua construção com
o mundo. **Remixar** deixa qualquer pessoa fazer uma cópia sua de uma
construção e levá-la adiante, com todo o histórico preservado. (Os
documentos para desenvolvedores chamam um remix de *fork*, como
em ForkBuild.)

## Publicando sua construção

1. Construa algo no Editor.
2. Dê um título a ela — Publicar recusa uma construção sem título ou vazia — e,
   se quiser, uma descrição e uma licença: clique em **✎** ao lado do título
   da construção na barra lateral para abrir **Propriedades da construção**.
3. Clique em **Publicar**. Na primeira vez, uma única folha pergunta o que
   Publicar ainda precisa saber, com uma resposta já escolhida para cada
   item:
   - **Seu nome**, num dispositivo que ainda não tem nenhum, com um nome
     sugerido (como *Construtor 427*): digite o seu por cima se quiser.
     Publicar assina a construção com ele (veja
     [Seu nome e sua identidade](05-IdentityAndLogin.md)).
   - **Outras pessoas podem remixá-la**, ligado, para uma construção sem
     licença (veja [Deixando outras pessoas remixarem](#deixando-outras-pessoas-remixarem)).
   - **Todo mundo pode encontrá-la**, ligado, na primeira vez que este
     dispositivo publica (veja [Quem pode encontrá-la?](#quem-pode-encontrá-la)).

   Desmarque qualquer um dos dois se preferir e clique em **Publicar como
   …** (ou **Publicar**). **Continuar construindo** fecha a folha e não
   publica nada. **Avançado** tem **Publicar sem nome**, que a publica sem
   autor e sem link. Um nome bloqueado, ou um entre vários, é pedido depois
   da folha. Publicar também salva a construção.

Sua construção agora aparece em **Explorar** neste dispositivo, onde você pode
pesquisá-la, abri-la e remixá-la, com seu nome como autor. As outras
pessoas a veem quando você compartilha o link dela, ou na hora se você
escolheu **Todo mundo** em [Quem pode encontrá-la?](#quem-pode-encontrá-la).
Ela também recebe um lugar só dela no mundo compartilhado (veja [Onde uma construção fica](#onde-uma-construção-fica)), para
que **Explorar** sempre tenha aonde levar as pessoas —
veja [Encontrando mundos](03-WorldView.md#encontrando-mundos).

### Entrar andando

Ao lado do link, o aviso que Publicar mostra tem **Entrar andando** (**Andar
em volta** numa construção sem porta). Ele abre a Visão do Mundo com seu
avatar no chão em frente à porta da construção, de frente para ela; a porta
se abre quando você se aproxima, e entrar (**W**, ou o joystick no celular)
marca o último passo de
[Sua primeira construção](02-TheEditor.md#sua-primeira-construção). A porta é
a entrada principal: uma porta numa parede ou torre maciça, sem lugar para
ficar atrás dela, não conta, e numa construção sem porta você chega pela
frente. O cartão **Sua primeira construção** oferece o mesmo botão depois que
a construção é publicada.

> **Nota:** Publicar guarda sua construção neste dispositivo. O
> cartão dela em **Explorar** diz onde este dispositivo registrou a
> distribuição (por exemplo **Guardado no IPFS · Anunciado no Nostr**), ou
> **Nenhuma distribuição registrada neste dispositivo.** Faça um backup em
> [Seus dados](13-YourData.md) para ter uma cópia enquanto isso.
> Até você escolher para onde suas construções vão, publicar não envia nada
> para lugar nenhum por conta própria. Um [link](#compartilhando-um-link) que você copia leva
> a construção a quem você o der. Quando você escolhe uma rede (veja
> [Para onde vai](#para-onde-vai--enviando-uma-construção-ao-publicar)), cada Publicar também envia a construção para lá,
> para que outras pessoas a encontrem sem estar conectadas a você.
> [**Compartilhar com pares**](#compartilhando-com-pares-conectados) a oferece às pessoas com quem você
> está conectado.

## Compartilhando um link

Assim que **Publicar** dá certo, o aviso no Editor também mostra
**Compartilhar…** (onde seu dispositivo tem um menu de compartilhamento),
**Copiar link**, **Salvar imagem** e **Incorporar**, com o link embaixo. Os mesmos botões
ficam em **Meu Mundo compartilhado** na Visão do mundo.

- **A construção vai dentro do link.** Nada precisa ser distribuído antes,
  e nenhuma carteira ou conta entra na história: o link leva seu
  Mundo compartilhado assinado e a própria construção. Quem abrir o link, em
  qualquer dispositivo, chega à sua construção (veja
  [O que um link abre](#o-que-um-link-abre)). O ForkBuild confere a assinatura, e se a
  construção corresponde a ela, antes de mostrar qualquer coisa; um link
  alterado ou cortado avisa isso.
- **Mostra o que é.** Colado em um aplicativo de conversa, um e-mail ou um
  post, o link mostra o título da sua construção, seu nome e uma imagem
  dela, desenhada pelo servidor de links do ForkBuild, que depois leva quem
  o abrir ao ForkBuild. Um link alterado mostra só "A shared build".
- **Precisa de assinatura.** Publique com um nome; uma construção
  publicada sem nome (**Publicar sem nome**) não ganha link.
- **Um link curto assim que é enviada para todos.** Se a construção foi
  para **Todo mundo** (veja [Quem pode encontrá-la?](#quem-pode-encontrá-la)),
  os botões oferecem em vez disso um link curto, de uns 90 caracteres, que
  nomeia a construção em vez de levá-la: quem abre recebe a construção dos
  relays públicos do Nostr para onde ela foi enviada, verificada como num
  link. Cabe em qualquer chat, Discord e Telegram incluídos, e serve para
  construções de até uns 2.000 blocos. Construções mantidas só no link
  ficam com o link longo, porque a construção não está em nenhum outro
  lugar. Um link curto funciona enquanto algum relay guardar a construção;
  se nenhum responder, a página avisa e oferece **Tentar novamente**.
- **Tamanho.** Cabe uma construção de até uns 500 blocos; o link do castelo
  pronto tem uns 3.700 caracteres. O e-mail e a maioria dos aplicativos de
  conversa e redes sociais mantêm um link desse tamanho, mas o Discord e o
  Telegram limitam o tamanho de uma mensagem. Uma construção maior avisa que
  é grande demais para um link: distribua-a para obter um.
- **Depois de distribuída**, os botões oferecem o link mais curto que diz
  onde o Mundo compartilhado está guardado, e que também leva o seu
  posicionamento (veja [Distribuição](Distribution.md)). Um link que leva a
  construção não leva o seu posicionamento, então a Visão do mundo coloca a
  construção onde coloca as que não têm um.
- **Salvar imagem** baixa um PNG de 1200 × 630 da construção, com o título
  dela e "Faça sua versão no ForkBuild" na parte de baixo, para postar onde
  um link sozinho não mostra imagem.
- **Fazer um vídeo** grava um vídeo curto da construção para você mesmo
  enviar ao YouTube, Shorts, TikTok ou Reels: um **Time-lapse da construção**,
  em que ela sobe bloco por bloco a partir do chão, ou um **Prato giratório**,
  em que ela dá uma volta, em **Horizontal (16:9)** ou **Vertical (9:16)**. O
  nome dela aparece embaixo, e o vídeo termina com um cartão dizendo quem
  construiu, com todos que construíram junto com você, e onde fazer um remix.
  O vídeo é feito no seu dispositivo, pelo tempo que dura (meio minuto no
  máximo), e salvo nos seus downloads; nada é enviado. Depois, **Copiar
  título** e **Copiar descrição** dão o texto para colar ao lado dele: quem
  construiu, o link da sua construção, um link para o ForkBuild e a licença.
  O vídeo de um remix também dá crédito a quem construiu o original, e a
  descrição de uma construção não comercial diz que não se pode ganhar
  dinheiro com ela. **Fazer um vídeo** é oferecido em qualquer construção
  publicada, então, antes de você fazer um, ele diz o que a licença da
  construção pede se outra pessoa a construiu: crédito, nada de ganhar
  dinheiro com ela (CC BY-NC) ou pedir a ela primeiro (Todos os direitos
  reservados ou sem licença). Deixe a aba na frente enquanto grava; a gravação pausa enquanto a aba está
  escondida.
  Com **Com música** marcado, como fica a não ser que você desmarque, a música
  do ForkBuild é gravada junto e some aos poucos sob o cartão final.
- Um **Passeio**, o terceiro tipo em **Fazer um vídeo**, é filmado na Visão
  do mundo: ela abre na sua construção, seu avatar começa alguns passos
  atrás, caminha até a porta (que se abre) e entra, e olha em volta do
  cômodo, com os sons da Visão do mundo (pássaros ou grilos, vento, passos, a
  porta) e, se você não desmarcar **Com música**, a música. Só a visão 3D é
  filmada, nunca os painéis, e leva o tempo do vídeo (cerca de 15 segundos).
  Uma construção sem porta é visitada pela frente. A música e os sons vão no
  vídeo mesmo que você os tenha desligado. Um link que leva uma construção
  grande é longo demais para a descrição do YouTube, então fica de fora e
  Fazer um vídeo avisa; publique com **Quem pode encontrá-la?** em **Todo
  mundo** para ter um link curto.
  Em **Câmera**, **Atrás do avatar** o segue logo atrás, e **Pelos olhos
  dele** filma o que ele vê, como se quem assiste entrasse por conta própria.
  **Começar com uma volta da câmera por fora**, marcado a não ser que você
  desmarque, abre o vídeo com a câmera dando meia-volta ao redor da sua
  construção antes do passeio. Pelos olhos dele, o avatar segue até o ponto
  mais aberto do cômodo e é filmado com uma lente grande-angular, como nos
  tours de casas, para que até um cômodo pequeno apareça inteiro.
  Enquanto filma, a Visão do mundo é desenhada no formato do próprio vídeo,
  horizontal ou vertical, com faixas dos lados, para que o que você vê seja o
  que vai para o vídeo.

Copiar ou compartilhar um link, e abrir um, são contados de forma anônima,
como a visita diária; veja
[Contagem diária de visitantes](13-YourData.md#contagem-diária-de-visitantes).

### O que um link abre

Um link para uma construção, seja ele com a construção dentro ou dizendo
onde ela está guardada, abre a página própria dessa construção:

- a construção, girando devagar;
- o título e quem a fez, e **Construída com …** e os nomes quando amigos a
  construíram junto com o autor (veja
  [Construir comigo](02-TheEditor.md#construir-comigo-construir-juntos-ao-vivo)).
  O nome do autor e o de cada coconstrutor abrem a página dessa pessoa: as
  construções que a identidade dela assinou e aquelas em que outros lhe dão
  crédito;
- **Remix de “…”, de …** quando é um remix, e **Remixada N vezes** quando
  este dispositivo encontrou remixes dela (veja
  [Contagem de remixes](#contagem-de-remixes));
- **O que mudou**, abaixo de **Remix de** em um remix: o que ele adicionou
  (as estruturas da Biblioteca de construção e as janelas, portas, árvores
  e outras peças entre os blocos novos), repintou e tirou, calculado a
  partir dos blocos das duas construções quando este dispositivo consegue
  ler a construção remixada;
- a **Árvore genealógica**: as construções de que ela é remix, até a
  original, e os remixes feitos dela e desses, cada um como link quando
  este dispositivo consegue abri-lo;
- **Editar uma cópia**, o botão grande: sua própria cópia abre no Editor,
  pronta para mudar, sem precisar de conta. Ela registra de onde veio,
  então quem fez continua com o crédito, e **Voltar ao mundo** leva você
  ao original;
- **Andar ao redor dela no Mundo**, para vê-la na Visão do mundo.

Quando a licença permite cópias, a página também oferece **Baixe como
modelo 3D** (glTF, STL para impressão 3D ou OBJ; veja
[Baixando um modelo 3D](02-TheEditor.md#baixando-um-modelo-3d)). Se a licença da construção não permite cópias, a página diz isso e oferece
só andar ao redor dela.

Numa construção sua, a página não oferece uma cópia dela. Quando a
construção está salva neste dispositivo, o botão grande é **Continuar
construindo**, que a abre no Editor como você a salvou, pronta para mudar e
publicar de novo. Em outro dispositivo, a página diz para mudá-la no
dispositivo em que você a construiu.

### Incorporando uma construção em uma página web

Uma construção cujo link a leva também pode ser mostrada dentro de um post
de blog ou de uma página web, onde os leitores a veem girando sem sair da
página:

1. Embaixo do link, escolha **Incorporar**. O código para colar aparece logo
   abaixo.
2. Escolha **Copiar código para incorporar** e cole onde a página aceita
   HTML ou conteúdo incorporado (um `<iframe>`).

Na página, a construção gira devagar, e arrastar para os lados a gira com a
mão. O título e quem a fez ficam embaixo, ao lado de **Remixar no ForkBuild**
(**Abrir no ForkBuild** quando a licença não permite cópias), que abre a
página da própria construção no ForkBuild em uma nova aba (veja
[O que um link abre](#o-que-um-link-abre)).

- **A construção viaja dentro do código**, como no link: nada precisa ser
  distribuído, e a incorporação confere a assinatura e a construção antes de
  mostrá-la.
- **Ela fica quieta.** A incorporação não inicia nenhuma das conexões do
  ForkBuild e não guarda nada no navegador de quem lê; veja
  [Privacidade](Privacy.md).
- **Sites que incorporam links sozinhos** (os que aceitam oEmbed, como Notion
  e Ghost) podem receber o link de **Copiar link** no lugar: eles pedem a
  incorporação ao servidor de links do ForkBuild.
- **Sites que removem código `<iframe>`**, como a maioria das redes sociais,
  não conseguem mostrá-la; compartilhe ali o link ou a imagem.

Copiar o código, e uma incorporação ser mostrada ou aberta no ForkBuild,
também são contados de forma anônima.

## Quem pode encontrá-la?

Na primeira vez que você clica em **Publicar**, a folha tem **Todo mundo
pode encontrá-la**, já marcado:

- **Marcado (todo mundo)**: cada construção que você publica também é enviada para
  todo mundo. Ela aparece em **Explorar**, no desafio da semana e na praça
  dele, e no Mundo, para qualquer pessoa que use o ForkBuild, sem link,
  carteira ou conta de nenhum dos lados. Logo depois de Publicar, o Editor
  diz "Publicada! Enviando para todo mundo…", depois "Publicada! Agora
  qualquer pessoa pode encontrá-la em Explorar, no desafio e no Mundo." Se
  não foi possível alcançar as redes, ele avisa e oferece **Tentar de
  novo**; o link funciona de qualquer jeito.
- **Desmarcado (só quem receber o seu link)**: a construção fica neste dispositivo e
  dentro do link dela. O aviso diz "Só quem receber o link pode vê-la." com
  **Deixar todo mundo encontrar**, que envia esta construção e torna
  **Todo mundo** a escolha daí em diante.

A resposta fica lembrada neste dispositivo. Depois que uma construção foi
enviada para todo mundo, **Daqui em diante, só por link** no mesmo aviso
mantém suas próximas construções só nos links delas.

Como funciona: a construção, assinada por você, é enviada como *nota de
construção* aos relays públicos do Nostr em **Configurações de rede**,
junto com as tags dela e o lugar onde ela fica no Mundo. A nota é assinada
com uma chave que este dispositivo cria para isso (a *chave portadora*
dele), não com a sua identidade, então não é preciso instalar nada. Quem
encontra a nota a abre exatamente como abriria o seu link: a sua assinatura
e o conteúdo da construção são conferidos primeiro, e uma nota que não
confere é ignorada. Uma construção grande demais para uma nota (uns 2.000
blocos) avisa isso; compartilhe o link dela, ou escolha para onde ela vai,
abaixo. Construções publicadas sem nome não podem ser enviadas. Veja
[Privacidade](Privacy.md).

### Onde uma construção fica

Uma construção publicada ganha um lugar só dela no Mundo compartilhado,
com espaço em volta, para que o Mundo pareça uma terra ampla e aberta:

- **Construir aqui** põe uma construção no lugar que você escolheu;
- **todo o resto**, um remix também, ganha seu próprio lugar na grade do
  Mundo, escolhido a partir da própria construção, então todo dispositivo a
  põe no mesmo lugar;
- publicar uma construção de novo nunca a move.

Uma participação no desafio é posicionada do mesmo jeito. Enquanto alguém
visita a [praça do desafio](#a-praça-do-desafio) da semana, ela também
aparece em volta da praça ao lado das outras participações da semana, sem
ser movida.

Para pôr um remix ao lado da construção que ele remixa, mova-o até lá:
**Mover…**, nas
[ferramentas avançadas](WorldViewAdvancedTools.md#posicionamentos) da
Visão do mundo.

Todos que encontram a construção a veem no mesmo lugar, já que o lugar dela
viaja com ela, assinado por você. As construções publicadas de 12 a 17 de
outubro de 2026 foram posicionadas, em vez disso, em volta da praça do
desafio, e ficam lá até quem as fez movê-las: **Mover para seu lugar na
grade**, em **Mover posicionamento**, leva uma ao seu lugar na grade (veja
[Posição no mundo](WorldViewAdvancedTools.md#posição-no-mundo)).

## Para onde vai — enviando uma construção ao publicar

**Publicar** mantém sua construção neste dispositivo e nos links dela até
você escolher para onde ela vai, fora o envio para todo mundo (acima). Logo
depois de um Publicar, o aviso oferece **Escolher para onde vai** (ou
**Mais redes**, depois que ela foi enviada para todo mundo) ao lado do
link, e **Dispensar**.

**Escolher para onde vai** abre o diálogo **Para onde vai**: escolha um
**Armazenamento** (onde a construção em si fica: Arweave, IPFS, ou Steem ou
Blurt quando seus escritores estão ligados) e um **Substrato de anúncio /
descoberta** (onde ela é anunciada: Nostr, Arweave, Steem ou Blurt) e clique
em **Enviar**. **Enviar para cá toda vez que eu publicar** começa marcado:
quando um envio funciona com a caixa marcada, este dispositivo guarda a
escolha, e **cada Publicar depois disso envia a construção para lá
sozinho**. O aviso diz então "Enviando para Nostr…", depois "Publicada e
enviada para Nostr: agora qualquer pessoa pode encontrá-la." ou, quando um
envio falha, o que deu errado, com **Tentar de novo** e **Mudar para onde
vai**. Desmarque a caixa (no diálogo, por **Mudar para onde vai**) para
parar, e Publicar volta a manter as construções neste dispositivo. O
pinning remoto nunca fica guardado, porque o token dele dura só a visita;
escolha-o no diálogo a cada vez.

Só uma construção assinada é enviada sozinha; **Publicar sem nome** não
envia nada. A carteira ou extensão do seu navegador para essa rede (uma
carteira Arweave como Wander, uma extensão Nostr como nos2x, Steem ou Blurt
Keychain) pede sua aprovação a cada envio, e Arweave e Blurt cobram uma
pequena taxa a cada vez. Sem nenhuma, o envio termina com um simples aviso
"…não pôde ser concluída" e a construção continua publicada aqui.

O diálogo é o mesmo que a Visão do mundo usa: os ajustes **Armazenamento** e
**Substrato de anúncio / descoberta** e os botões separados **Distribuir só
o Snapshot** / **Distribuir só a Declaração assinada** funcionam como
descrito em [Encontros no Mundo](WorldViewAdvancedTools.md#encontros-no-mundo--publicações-e-avatares-que-seus-pares-estão-compartilhando). Duas coisas mudam aqui: ele sempre
age sobre o Mundo compartilhado exato que seu clique em Publicar acabou de
produzir, e o **Snapshot** vai primeiro, então **Enviar** envia o Snapshot e
depois a Declaração assinada. Fechar o diálogo (**Fechar**, clicar fora ou
Escape) nunca perde nada do que ele produziu.

O resultado da Declaração assinada aparece na seção dela:

| Campo | Significado |
|---|---|
| **Mundo compartilhado** | O id do próprio Mundo compartilhado — confirma de qual Mundo compartilhado é este resultado. |
| **Material** | O local que o envio produziu, ou "Ainda não enviado" se ele não foi concluído. |
| **Descoberta** | O id do anúncio, ou "Ainda não anunciado" se ele não foi concluído — uma linha por relay quando vários estão configurados. |
| **Sua construção** | Um botão **Explorar** que leva direto à página desta publicação na Visão do mundo — mostrado sempre que a publicação tem algum lugar para explorar, o que na prática é sempre. |

**Construções grandes.** O armazenamento no Arweave aceita um Snapshot de
até 256 KB, uns oito mil blocos. Para qualquer coisa maior, escolha o
armazenamento IPFS (um nó IPFS local ou pinning remoto), que não tem limite
de tamanho; se você escolher o Arweave mesmo assim, a seção Snapshot diz o
tamanho da construção e pede que você escolha o IPFS, e nada é enviado. Os
pares conectados a você podem buscar construções de até 64 MB direto de
você, sem precisar de armazenamento.

O resultado do próprio Snapshot — um **Hash do conteúdo**, um
**Localizador** e um id de **Anúncio**, ou "Sem anúncio" para um
posicionamento que deu certo sem anúncio — é totalmente separado, já que os
Snapshots são posicionados e descobertos independentemente da distribuição
da Declaração assinada; veja
[Snapshot local](09-PublicationsAndEvidence.md#snapshot-local) para o que
essa diferença significa.

Publicar de novo troca o aviso inteiro por um novo para a nova publicação;
dispensá-lo, ou sair da página, o apaga. Nem o aviso nem o resultado de
qualquer seção ficam guardados em lugar nenhum; só para onde suas
construções vão.

## Compartilhando com pares conectados

Uma construção que você publica aparece só no *seu* **Explorar**, até ser
enviada a todo mundo (veja [Quem pode encontrá-la?](#quem-pode-encontrá-la))
ou você distribuí-la no Nostr, no Arweave, no Steem ou no Blurt (veja
[Distribuição](Distribution.md)): aí o **Explorar** de qualquer pessoa a
encontra (veja
[Construções que outras pessoas distribuíram](#construções-que-outras-pessoas-distribuíram)).
Para colocá-la no **Explorar** de alguém com quem você está conectado
(veja [Conexões entre pares e amigos](07-PeerConnectionsAndFriends.md)),
clique em **Compartilhar com pares** abaixo dela em **Explorar**. O botão só aparece nos
Mundos que você mesmo publicou.

- Compartilhar oferece o Mundo a todos que estão conectados agora e a quem se
  conectar depois. **Compartilhado ✓ · Compartilhar de novo** o anuncia de
  novo às pessoas conectadas agora.
- Do lado delas, um Mundo compartilhado por um dos **Amigos** ou **Pares
  conhecidos** delas é adicionado sozinho ao **Explorar**, junto com tudo o
  que é preciso para **Explorar**. Um Mundo compartilhado por qualquer outra
  pessoa espera em **Compartilhado com você**, no topo do **Explorar**, até
  elas clicarem em **Recuperar**. Nenhum dispositivo baixa o Mundo de um
  desconhecido sem que peçam. Cada um aparece com o título, para que
  possam escolher; o dispositivo delas garante que o Mundo que recuperam é
  o que esse título indica. Um Mundo que você compartilhou antes de os
  títulos serem incluídos aparece como "Um Mundo compartilhado por …" até
  você clicar em **Compartilhar de novo**.
- O Mundo é buscado só com você, e só enquanto você estiver conectado: se
  você estiver offline, **Recuperar** espera você voltar, e um Amigo ou Par
  conhecido o recebe assim que você se reconectar. O dispositivo da pessoa
  confere que o Mundo foi assinado por você antes de adicioná-lo, então
  ninguém consegue fazer passar uma cópia como se fosse sua.
- Como qualquer publicação, compartilhar não pode ser desfeito para quem já
  recebeu.

## Escolhendo uma licença

### Deixando outras pessoas remixarem

Na primeira vez que você publica uma construção sem licença, a folha de
Publicar tem **Outras pessoas podem remixá-la**, já marcado:

- **Marcado** define **CC BY 4.0**: qualquer pessoa pode copiar e mudar,
  desde que dê crédito a você, e cada remix mostra que veio da sua.
- **Desmarcado** define **Todos os direitos reservados**: dá para andar ao
  redor, mas não copiar.

Remixar é a razão de ser do ForkBuild, por isso começa ligado.
**Continuar construindo** fecha a folha e não publica nada.

Sua resposta é salva como a licença da construção, então a pergunta vem só
uma vez; mude quando quiser em **Propriedades da construção**. Um
remix já leva a licença do original, então publicar um nunca
pergunta.

### Todas as licenças

Uma construção publicada sempre aparece com uma licença, escolhida na caixa de
diálogo **Propriedades da construção**:

| Licença | Significado |
|---|---|
| **CC0 1.0 — Domínio público** | Nenhum direito reservado — qualquer pessoa pode fazer qualquer coisa com ela |
| **CC BY 4.0 — Atribuição** | Qualquer pessoa pode remixá-la e reutilizá-la, dando crédito a você |
| **CC BY-SA 4.0 — Atribuição, Compartilha Igual** | Os remixes precisam levar adiante a mesma licença |
| **CC BY-NC 4.0 — Atribuição, Não Comercial** | Remixar é permitido, uso comercial não |
| **CC BY-ND 4.0 — Atribuição, Sem Derivações** | Pode ser vista, mas **remixar não é permitido** |
| **Todos os direitos reservados** | Pode ser vista, mas remixar não é permitido |
| **Nenhuma licença especificada** | Remixar não é permitido até você definir uma |

Se você deixar uma construção sem licença, as pessoas ainda podem abri-la e
explorá-la — só não podem remixá-la até você escolher uma licença que
permita.

### Um remix mantém o seu crédito e as suas condições

Um remix da sua construção dá crédito a você, e mantém as condições da sua
licença, não importa como quem o fez mude a licença em **Propriedades da
construção**:

| A sua licença | Um remix dela pode ter |
|---|---|
| **CC0 1.0** | Qualquer licença |
| **CC BY 4.0** | Qualquer licença, menos CC0, que tiraria o seu crédito |
| **CC BY-SA 4.0** | Só CC BY-SA 4.0 |
| **CC BY-NC 4.0** | Só CC BY-NC 4.0, Todos os direitos reservados ou sem licença, então um remix de uma construção não comercial nunca é algo que alguém possa vender |

**Propriedades da construção** oferece a um remix só essas licenças, diz de
quem é a construção que ele remixa e mantém o seu crédito qualquer que seja
a escolhida. Remixar a sua própria construção não prende você a nada: a sua
cópia aceita qualquer licença. Imagens e vídeos salvos de uma construção
levam o nome de quem a construiu.

### Quando a sua construção se parece com a de outra pessoa

Quando você aperta **Publicar** no Editor, o ForkBuild compara a sua construção com
construções de outras pessoas que este aparelho já viu: as que você abriu,
encontrou em **Explorar** ou viu pelo mundo. Se a sua se parece muito com
alguma delas, ele avisa antes de publicar: qual construção, de quem e
quanto dela é igual. Se você começou a partir da construção dessa pessoa,
abra-a e escolha **Editar uma cópia** em vez disso, para que ela receba o
crédito e as condições dela sejam mantidas (veja
[Como remixar](#como-remixar)). Se a licença dela não permite cópias,
pergunte antes. Se é trabalho seu, escolha **É minha, publicar**. Ele
pergunta uma vez por visita e nunca impede você de publicar.

O que ele compara, e o que ele não tem como saber:

- Só contam os blocos que você mesmo colocou, então duas construções que
  começaram com a mesma casa pronta não ficam parecidas por isso. Também
  não contam, de nenhum dos lados, as estruturas prontas da Biblioteca de
  construção, estejam onde estiverem e giradas como estiverem, mesmo quando alguns dos seus blocos foram mudados: os blocos mudados contam como seus. Uma
  construção com menos de 20 blocos seus não é comparada: construções
  pequenas se parecem fácil demais.
- Um bloco conta como igual quando é o mesmo tipo de bloco no mesmo lugar,
  mesmo que a sua construção inteira esteja em outro lugar, girada um quarto de volta ou espelhada. As cores, e para onde cada bloco está virado, não
  contam.
- Duas construções se parecem quando a maior parte das duas é igual, ou quando
  quase toda uma delas (85% ou mais) está na outra, então uma cópia com blocos
  seus a mais também é notada. O que elas têm em comum precisa ser pelo menos
  20 blocos de pelo menos quatro tipos: paredes, um piso ou uma caixa de um ou
  dois tipos de bloco, ou as paredes e o telhado de duas casinhas, se parecem
  por acaso com frequência demais para dizer alguma coisa.
- Ficam de fora as suas próprias construções, todas as da árvore
  genealógica da sua (a construção da qual ela é remix, os remixes dela e
  qualquer outro remix da mesma família) e as construções publicadas depois
  que a sua foi publicada pela primeira vez.
- Uma construção refeita à mão a partir da de outra pessoa, ou feita com
  blocos copiados dela ou salvos dela em **Minhas estruturas**, não está na
  árvore da família dela: só **Editar uma cópia** guarda esse vínculo. Uma
  construção assim é comparada como qualquer outra, já que encontrá-la é
  justamente para isso que servem estas dicas.
- Ele só conhece as construções que este aparelho viu, então não encontrar
  nada não quer dizer que ninguém construiu algo parecido. É uma dica, não
  um julgamento: construções podem se parecer por acaso, e só você sabe
  como fez a sua. Nada é enviado nem salvo.

### Quando alguém usa a sua construção de um jeito que a licença dela não permite

O ForkBuild não tem uma empresa nem moderadores no meio: as construções
viajam de dispositivo em dispositivo, e um vídeo ou uma imagem é feito e
enviado pela pessoa que o publica, num site que o ForkBuild não administra.
O ForkBuild não pode tirar um vídeo do ar nem pagar você por ele. O que ele
faz é tornar as suas condições difíceis de ignorar e difíceis de remover:
toda construção publicada mostra a sua licença, todo remix e todo vídeo dão
crédito a você, e quem faz um vídeo da sua construção fica sabendo antes o
que a sua licença pede. Toda cópia do ForkBuild respeita isso, mas não é uma
tranca: alguém que mudasse o código do app poderia ignorar, e o que alguém
faz fora do ForkBuild depende dessa pessoa.

Se alguém publicar a sua construção ou ganhar dinheiro com ela contra a sua
licença:

1. **Pergunte primeiro.** Muita gente não conhece a licença e vai, com
   prazer, adicionar o seu nome e link, tirar um vídeo do ar ou dividir o
   que ele rende.
2. **Guarde as provas.** A Publicação da sua construção é uma reivindicação
   assinada pela sua identidade, com a licença dela, e pode ser ancorada no
   Arweave para ter uma data que ninguém consegue mudar depois (veja
   [Registros assinados e evidências externas](09-PublicationsAndEvidence.md)).
   Guarde também a sua cópia salva e um link para ela.
3. **Use o processo do próprio site.** YouTube, TikTok e os outros aceitam
   reclamações de direitos autorais da pessoa dona da obra. Só faça uma
   quando o uso realmente não for permitido: um vídeo *sobre* uma
   construção, como uma análise, pode ser permitido sem autorização em
   muitos países.
4. **Para algo sério, consulte um advogado.** Direitos autorais funcionam de
   um jeito diferente em cada país, e este guia não é aconselhamento
   jurídico.

No próprio ForkBuild você pode **Bloquear** alguém (veja
[Conexões entre pares e amigos](07-PeerConnectionsAndFriends.md)) para que
o seu dispositivo pare de se conectar a essa pessoa.

## Escolhendo quem pode posicioná-lo

Em geral, outras pessoas podem posicionar sua construção publicada nos Mundos
delas. Isso adiciona um posicionamento da sua construção, nunca uma cópia
dela, e nunca move nem muda a sua (veja
[Por que posso posicionar construções de outras pessoas?](WorldViewAdvancedTools.md#por-que-posso-posicionar-construções-de-outras-pessoas)).
Remixar é outra coisa, regida pela licença (veja
[Posicionar ou remixar](WorldViewAdvancedTools.md#posicionar-ou-remixar)).
Se você preferir que não a posicionem, abra **Propriedades da construção** e
defina **Quem pode posicioná-lo no Mundo**:

| Configuração | Significado |
|---|---|
| **Qualquer pessoa pode posicioná-lo** | O padrão. Qualquer pessoa pode posicioná-la onde quiser no próprio Mundo |
| **Só eu posso posicioná-lo** | Só você pode posicioná-la. Outras pessoas ainda podem encontrá-la, vê-la e (se a licença permitir) remixá-la, mas o ForkBuild não as deixa posicioná-la |

A configuração é assinada como parte da publicação quando você publica,
então ninguém pode removê-la nem mudá-la depois. Isso também significa que
ela só vale para o que você publicar depois de escolhê-la. Uma publicação
que já saiu mantém a configuração com que foi publicada, então publique de
novo se quiser que a nova valha.

Ela funciona do mesmo jeito que a permissão de remixar da licença: toda
cópia do ForkBuild a respeita, mas ela não é uma tranca. Alguém que mude o
código do app poderia ignorá-la, e ela não desfaz um posicionamento que
alguém fez antes de você escolhê-la.

De um jeito ou de outro, outras pessoas veem sua construção onde *você* a
pôs assim que você envia o Snapshot dela, como Publicar faz depois que você
escolhe para onde suas construções vão, ou com **Distribuir** na Visão do
mundo: o anúncio leva seu posicionamento assinado, e o ForkBuild delas
mostra a construção ali assim que conhece seu Mundo compartilhado. Mova-a e
distribua de novo, e ela se move para elas também.

## Editando uma construção publicada

Uma construção publicada é **imutável** — nunca pode mudar depois. Para
construir a partir dela, **Bifurque** (abaixo), ou use **Editar uma cópia**
na Visão do mundo. Na Visão do mundo, fazer sua primeira mudança num mundo
publicado — os metadados, o nome de um marco ou região, ou uma decoração de
animal — cria automaticamente sua própria cópia, com o título *"Remix
de &lt;nome original&gt;"*, e uma confirmação curta ("Sua própria cópia
editável foi criada; … não muda"); veja
[Salvar e publicar aqui também](03-WorldView.md#salvar-e-publicar-aqui-também).

O original nunca é tocado, por mais que você mude sua cópia.

## Explorar

**Explorar**, na barra superior (chamado de *Repositório* em versões
anteriores), é o catálogo pesquisável de
todas as construções publicadas que este dispositivo conhece: as suas, as que pares compartilharam com você
e as encontradas em redes descentralizadas. Ele foi feito para continuar
prático tenha dez construções ou dez mil.

### Construções prontas

No topo, **Comece com uma construção pronta** mostra as construções que vêm
com o ForkBuild: um castelo, uma ilha do porto, uma praça da vila, uma
casa, um moinho e uma ponte. Elas estão lá mesmo antes de algo ser
publicado ou encontrado. Clique em uma (**Remixar**) para abrir sua própria
cópia no Editor; nada é publicado até você publicar. Clique no título para
recolher a fileira.

Abaixo delas, **Como os remixes crescem** mostra três famílias de exemplo
que vêm com o ForkBuild, cada uma uma cadeia de remixes de uma construção
pronta: a Casa, remixada em Casa com varanda, que foi remixada mais duas
vezes (Casa com jardim e Casa com torre); a Torre de vigia, remixada em
Farol e depois em Farol e casa do faroleiro; e o Moinho, remixado em Moinho
e celeiro e depois em Sítio. Cada uma é a anterior com algo a mais, como
seria um remix seu. Clique num nome para abrir sua própria cópia. São
exemplos do app, nunca publicações de alguém; também estão em
**Estruturas** na Biblioteca de construção, em *coleção*.

### Construções que outras pessoas distribuíram

Toda vez que você abre o **Explorar** (ou a página de um autor), ele procura
no Nostr, no Arweave, no Steem e no Blurt construções que outras pessoas distribuíram lá
e adiciona as que consegue verificar. Uma linha acima da lista diz o que
ele está fazendo e depois quantas construções novas encontrou; **Verificar de
novo** procura mais uma vez.

- Só é adicionada uma construção cujo registro assinado confere: assinado pela
  chave que ele indica e exatamente a construção que foi anunciada. Qualquer
  outra coisa é ignorada, e um registro que falhou não é buscado de novo.
- Ele verifica até 20 construções novas por vez. Se houver mais, a linha diz
  quantas ficaram para a próxima vez.
- Uma construção encontrada assim continua no seu **Explorar** depois de
  recarregar a página.
- O build dela ainda não está no seu dispositivo. **Explorar** busca o build
  de onde ele foi armazenado e o confere, depois o abre na Visão do mundo,
  como ao abrir um link compartilhado.

```
Buscar [________________]  ☐ Incluir descrições  [Buscar]

Ordenar: [Publicadas recentemente ▾]   Agrupar: [Nenhum ▾]   [Cartões] [Lista]

1.248 publicações

┌─────────────────────────────────────────┐
│  [prévia]  Cidade antiga                 │
│            Uma reconstrução de uma       │
│            cidade romana mostrando…      │
│            🔒 Publicado  de alice        │
│            16/08/2026 · CC BY 4.0        │
│            [Abrir] [Bifurcar] [Explorar] │
└─────────────────────────────────────────┘

        [← Anterior]  1 2 3 4 5 … 125  [Próxima →]
```

- **Buscar** olha o título e o autor por padrão. Marque **Incluir
  descrições** para pesquisar também dentro das descrições — isso pode levar
  um pouco mais de tempo, porque precisa ler mais do que a listagem
  normalmente precisa.
- **Ordenar** oferece cinco ordens: Publicadas recentemente, Publicadas há
  mais tempo, Título A–Z, Título Z–A e Autor A–Z.
- **Agrupar** junta os resultados da página atual por Autor, Data ou
  Licença — só para navegar; não muda o que é encontrado nem quantas páginas
  há.
- **Cartões** é melhor para navegar visualmente; **Lista** é uma tabela
  compacta — passe para ela quando estiver percorrendo muitos resultados
  depressa.
- A paginação é explícita, página por página, em vez de rolagem infinita —
  então "página 5" sempre quer dizer a mesma coisa se você voltar depois.

Toda construção oferece três ações:

| Botão | O que faz |
|---|---|
| **Abrir** | Carrega aquela construção no Editor |
| **Remixar** | Copia para uma construção editável sua |
| **Explorar** | Voa até ela na Visão do mundo |

(O botão **Continuar explorando** de **Meus mundos** — veja
[Meus mundos](03-WorldView.md#meus-mundos--os-mundos-em-que-você-realmente-esteve)
— faz o mesmo que **Explorar** aqui, só com outro nome, para um Mundo que
você já visitou em vez de um que está encontrando pela primeira vez.)

Clique no **nome de qualquer autor** para visitar a **página do autor** — um
portfólio de tudo o que a pessoa fez, incluindo os originais e todas as
remixes que nasceram deles, com exatamente o mesmo catálogo de
busca/ordenação/paginação do **Explorar**, só que restrito àquele autor.

Um cartão cuja assinatura confere também tem um botão **Seguir**, e uma
página do autor mostra **Assinado por …** com **Seguir** para cada
identidade que publicou com aquele nome. Seguir alguém coloca os trabalhos
novos dessa pessoa na sua página **Seguindo** e nas suas notificações; veja
[Seguindo pessoas](07-PeerConnectionsAndFriends.md#seguindo-pessoas).

O **Explorar** também não se limita ao que foi publicado deste dispositivo ou
descoberto diretamente: uma construção descentralizada que um par
mostrou a você no mapa de
[Encontros no Mundo](WorldViewAdvancedTools.md#encontros-no-mundo--publicações-e-avatares-que-seus-pares-estão-compartilhando)
da Visão do mundo, depois que o conteúdo dela de fato se resolve, também
entra nesta mesma busca e na página do autor dela, e continua lá depois de
recarregar. Ela aparece igual a qualquer outra coisa aqui.

## Remixar: torne-a sua

**Remixar** é o que torna o ForkBuild especial. Quando você remixa uma
construção:

- Você recebe uma **cópia nova e independente** para editar à vontade.
- O **original não é tocado** — suas mudanças nunca o afetam.
- A cópia **lembra de onde veio**, então o crédito nunca se perde.

Funciona exatamente como fazer um fork de um projeto no Git: você abre um
ramo, faz suas coisas, e a árvore genealógica acompanha todo mundo. (Na
Visão do mundo isso também acontece automaticamente no momento em que você
muda um mundo publicado — veja
[Editando uma construção publicada](#editando-uma-construção-publicada) acima.)

> **Na Visão do mundo, também se chama "Editar uma cópia".** É a mesma
> operação nos dois casos, com as mesmas regras de licença e o mesmo
> tratamento de
> [Não dá para fazer uma cópia](#quando-um-remix-não-pode-ser-concluído).
> Veja
> [Editar uma cópia](03-WorldView.md#editar-uma-cópia--levando-algo-para-o-editor)
> para o passo a passo na própria Visão do mundo.

### Como remixar

1. Encontre uma construção no **Explorar** (ou na Visão do mundo).
2. Clique em **Remixar**.
3. A cópia abre no Editor, com o título *"Remix de &lt;nome
   original&gt;"*.
4. Continue a construção, depois salve e publique como sua.

Seu remix publicado aparece com uma nota **Remix de “…”, de …**, que a
liga de volta ao original.

### Contagem de remixes

A página de uma construção e o cartão dela no **Explorar** dizem quantas
vezes ela foi remixada (**Remixada 3 vezes**): quantas construções
diferentes, remixadas dela e publicadas, este dispositivo encontrou. Um
remix publicado duas vezes conta uma vez, e uma construção que ninguém
remixou não mostra nada. A contagem é só o que este dispositivo conhece,
então outro dispositivo pode mostrar um número diferente, e ela nunca
decide o que aparece primeiro.

Quando este dispositivo encontra o remix que outra pessoa fez de uma das
suas construções, seu 🔔 ganha uma entrada **… remixou sua construção**,
uma vez por remix (e seu dispositivo também a mostra, se você ativou
[Notificações neste dispositivo](03-WorldView.md#notificações-neste-dispositivo)).

### Curtidas

Toque em **♡** numa construção que você adora: no painel **Sobre esta
construção** da Visão do Mundo ou no cartão dela em **Explorar**. Ele vira
**♥** e diz quem curtiu: **Curtido por você e mais 11**. Clique nessa linha
para ver todo mundo, cada nome um link para a página da pessoa. Toque em
**♥** de novo para retirar sua curtida.

Uma curtida é pública. Ela é assinada com o nome com que você entrou,
enviada às pessoas conectadas a você e à rede escolhida para curtidas em
**Configurações → Anúncio / Descoberta → Curtidas** (Nostr, se você não
mudar, onde outros apps do Nostr a mostram como um like), e quem construiu
recebe no 🔔 a entrada **… curtiu sua construção**. Na primeira vez, o
ForkBuild avisa antes de enviar. Como a contagem de remixes, o número é só o
que este dispositivo encontrou, e nunca decide o que aparece primeiro.

### Quando um remix não pode ser concluído

De vez em quando um remix não dá certo — na maioria das vezes ao
remixar um Mundo compartilhado encontrado por um par ou por uma rede
descentralizada (veja
[Registros assinados e evidências externas](09-PublicationsAndEvidence.md)), e não
uma construção comum do **Explorar**. Em vez de largar você numa construção
vazio e sem relação no Editor, o ForkBuild mostra uma caixa de diálogo
**Não dá para fazer uma cópia** dizendo exatamente o que deu errado:

- **A licença desta construção não permite cópias.** — veja
  [Escolhendo uma licença](#escolhendo-uma-licença) acima.
- **Não dá para buscar esta construção agora.** — a licença permite
  cópias, mas a construção em si ainda não está neste dispositivo (nem
  acessível por um par conectado).

De todo modo, o único botão da caixa de diálogo, **Voltar à construção**,
leva você de volta a onde o encontrou — o Mundo em que ele
estava posicionado, ou o próprio Mundo compartilhado —, em vez de deixar
você preso no Editor sem nada para construir.

## O desafio de construção semanal

Toda semana o ForkBuild propõe um tema para construir (um farol, uma
ponte, uma casa minúscula, …), de segunda-feira até o fim do domingo
(UTC). O Início o mostra, e **Desafio** na barra do topo abre a página
dele.

São 26 temas, então meio ano passa antes que um se repita, cada um com ideias para começar e um detalhe que deixa as participações
da semana diferentes, como *“Faça-a larga o bastante para a carroça de
feno passar.”* Uma em cada quatro semanas é uma semana de remix (veja
abaixo).

1. **Participar do desafio** abre no Editor um terreno vazio só seu, com o
   nome do tema e já com a tag da semana (uma tag como
   `#lighthouse-20261012`: o tema e a segunda-feira em que começou), com as
   estruturas da semana fixadas no topo das **Estruturas** da Biblioteca de
   construção. O desafio também é a primeira opção de **Novo** no Editor, e
   as **Ideias para começar** da página abrem uma dessas construções como
   sua própria cópia.
2. Construa do seu jeito: coloque uma ideia se quiser e faça dela a sua.
   Seja o que for que você construir, participa enquanto mantiver a tag da
   semana (adicione-a em **Propriedades da construção → Tags** se começou de
   outro jeito).
3. Publique antes do fim da semana e compartilhe o link. O texto do link
   cita o desafio e a tag, pronto para um post.

**Temas da estação.** Alguns temas pertencem a uma estação: um jardim na
primavera, uma festa de verão, um celeiro no outono, uma cabana de inverno
ou um lago de patinação. Eles ficam espalhados entre os outros temas, então
um deles aparece mais ou menos a cada seis semanas, uma estação de cada vez. O mundo da Visão do mundo fica nessa estação a semana inteira, de segunda a
segunda, para todos, então as participações são vistas como devem ser vistas;
a página do desafio diz isso enquanto a semana dura. Para uma semana de
estação anterior ou posterior, ela sugere escolher essa estação em
**Estação** na Visão do mundo.

**Semanas de remix.** Uma em cada quatro semanas, a partir da semana de
2 de novembro de 2026, é uma semana de remix (`#remix-20261102`): em vez de
um tema, uma participação começa como sua própria cópia de uma das
participações da semana anterior. **Participar** leva à página do desafio,
que lista as participações da semana passada; **Remixar** numa delas abre
sua cópia no Editor, com a tag da semana. Sua cópia lembra de quem era,
então quem a construiu aparece na árvore genealógica. Se a semana passada
não teve participações, as famílias de remixes de exemplo são oferecidas no
lugar.

A página do desafio lista as participações que este dispositivo conhece:
suas próprias construções publicadas com a tag e as de outras pessoas
encontradas nas redes. Quando uma construção é distribuída no Nostr, no Arweave, no Steem ou no Blurt, o anúncio dela (no Blurt, o post) lista as tags, e a página pergunta a essas redes
pela tag da semana sempre que abre (**Verificar de novo** pergunta outra
vez). Cada participação encontrada é verificada como tudo o que o
**Explorar** encontra, e aparece também no **Explorar**. Uma construção compartilhada só pelo link não é encontrada assim, nem uma anunciada só no Steem antes de 8 de outubro de 2026, quando os anúncios no Steem passaram a listar as tags. As semanas anteriores continuam abertas pela
segunda-feira delas (**Semana passada: …**), sem **Participar**.

As participações aparecem das mais novas para as mais antigas, com as
contagens de remixes. Ninguém as julga e nada é classificado: o desafio é
um motivo para construir algo nesta semana e ver o que outras pessoas
fizeram com a mesma ideia.

Quando há participações remixadas umas das outras, ou de outras
construções, **Árvores genealógicas** abaixo das participações mostra de
onde vieram, uma árvore para cada cadeia de remixes.
Uma semana ainda sem participações mostra as famílias de exemplo no lugar (veja [Construções prontas](#construções-prontas)).

### A praça do desafio

**Passear**, no menu principal, leva você à praça desta semana, e
**Passear pela praça** na página do desafio também, assim que uma semana
tem participações. Ela é a praça da vila do mundo compartilhado: as seis
construções prontas ficam ao redor dela para todo mundo, sempre, cada uma
com **Remixar**, e as participações da semana ficam logo do lado de fora
delas. Passeie entre elas ou escolha uma no painel: **Navegar** voa até ela,
**Abrir** a abre como **Explorar** faria, e **Editar uma cópia** começa a
sua própria cópia.

- Só as participações da semana ficam em volta da praça: a praça da
  semana passada mostra as participações da semana passada, e a desta
  semana, as desta semana.
- Cada participação é mostrada, enquanto você está na praça, num lugar em
  volta da praça. É uma cópia para a exposição: o lugar próprio da
  construção, lá fora no Mundo, continua onde está. Uma participação que
  foi posicionada em volta da praça (como as construções publicadas de 12 a
  17 de outubro de 2026) fica lá ela mesma.
- Outras construções posicionadas perto da praça ficam de fora enquanto
  você está na praça, para que a praça mostre só a sua semana. Nada
  acontece com elas: voltam quando você sai.
- O painel lista as primeiras 24 participações publicadas. As demais estão
  na página do desafio.
- Participações encontradas nas redes são buscadas e conferidas como ao
  abrir o link delas. Uma que não pode ser buscada fica de fora, e o painel
  diz quantas foram.
- Uma participação cujo autor escolheu **Só eu posso posicioná-lo** não
  fica na praça, já que colocá-la lá seria posicioná-la. Ela continua na
  página do desafio.
- Uma participação mostrada no lugar dela é uma peça exposta, não um
  posicionamento: nada é assinado nem guardado para ninguém, e ela some
  quando você sai. Como o
  resto da visão do mundo, a praça mostra o que este dispositivo conhece,
  então dois visitantes podem ver conjuntos diferentes.

## A árvore genealógica

Como todo remix registra o pai, o ForkBuild consegue desenhar a
linhagem inteira de uma construção. Numa **página do autor**, você vê uma
**árvore de remixes**:

```
Casa medieval (original)
└─ Remix de Casa medieval (de Bob)
   └─ Remix de Remix de… (de Carol)
```

Isso quer dizer que uma ótima construção pode inspirar todo um ecossistema de
variações — e todos na cadeia recebem crédito.

A página própria de uma construção, aberta de um link compartilhado,
mostra a mesma linhagem como **Árvore genealógica**: de que ela é remix,
até a original, depois a própria construção e depois os remixes feitos
dela, até onde este dispositivo sabe. A página do desafio mostra uma para
cada cadeia de participações. Cada construção da árvore traz o nome do autor
e dos amigos que a construíram com ele; o título abre a construção, e cada
nome abre a página dessa pessoa.

Abaixo de cada remix da árvore, uma linha diz o que ele mudou em relação à
construção acima (*Adicionou 2 arbustos, 4 pedaços de grama e mais 6
blocos*), quando este dispositivo consegue ler as duas. As famílias
prontas da página do desafio mostram o mesmo.

### Construções parecidas publicadas antes

Abaixo da árvore genealógica, a página de uma construção lista construções
de outras pessoas publicadas antes dela que se parecem muito com ela, entre
as que este aparelho já viu: o título e o autor de cada uma, quanto dela é
igual e quando foi publicada. É assim que você pode encontrar uma cópia da
sua construção: abra a página da cópia e, se a sua foi publicada antes e se
parece com ela, a sua aparece ali. As construções são comparadas como na
hora de publicar (veja
[Quando a sua construção se parece com a de outra pessoa](#quando-a-sua-construção-se-parece-com-a-de-outra-pessoa)),
só que conta todo bloco que não faz parte de uma estrutura pronta da Biblioteca de construção (mesmo mudada em parte), já que só o aparelho de quem construiu sabe
quais blocos colocou.

Ficam de fora as construções do mesmo autor (e de quem a construiu com
ele), a árvore genealógica inteira e as construções publicadas depois.
"Antes" segue a data com que cada construção foi assinada ao ser publicada. Essa data é escolhida por quem a construiu, então este aparelho a confere com quando viu cada construção pela primeira vez: uma construção apenas datada antes desta, mas vista aqui pela primeira vez depois, aparece como "datada de … por quem a construiu, vista aqui pela primeira vez em …", e uma datada depois desta que este aparelho viu primeiro aparece como "vista aqui antes desta". Uma cópia não pode ficar em primeiro só assinando uma data anterior, e o 🔔 avisa você de uma construção datada antes da sua que este aparelho só vê agora, dizendo que ela é datada antes da sua.

Construções podem se parecer por acaso ou por terem mudado a mesma
estrutura pronta de um jeito parecido, então uma construção nesta lista não quer dizer que
alguém copiou. Se você acha que alguém usou a sua construção de um jeito que
a licença dela não permite, veja
[Quando alguém usa a sua construção de um jeito que a licença dela não permite](#quando-alguém-usa-a-sua-construção-de-um-jeito-que-a-licença-dela-não-permite).
Nada aparece quando este aparelho não viu nenhuma construção assim, o que
não quer dizer que não existam.

O painel **Sobre esta construção** da Visão do mundo também as lista, abaixo
dos detalhes da construção. E quando este aparelho encontra uma construção
de outra pessoa muito parecida com uma das suas e publicada depois dela, o
seu 🔔 recebe uma entrada **… publicou uma construção parecida com a sua**,
uma vez por construção, dizendo quanto é igual; ela abre essa construção,
cuja página lista a sua (o seu aparelho também mostra, se você ligou as
[Notificações neste dispositivo](03-WorldView.md#notificações-neste-dispositivo)).
Remixes das suas construções não contam aqui: eles dão crédito a você e têm
[uma notificação própria](#contagem-de-remixes).

Nas suas próprias construções, e só nelas, o seu cartão
em **Explorar** também diz quantas construções de outras pessoas,
publicadas depois da sua, se parecem muito com ela
(**2 construções publicadas depois da sua se parecem com ela**); clique
para vê-las. As suas próprias construções são as que você publicou deste
aparelho e, dos seus outros aparelhos, as assinadas com um nome cuja chave
este aparelho tem. Só você vê isto: nenhum cartão de outra pessoa é marcado na
lista que todo mundo percorre.

## Um ciclo criativo típico

Aqui está a jornada inteira num só fluxo:

1. **Construa** algo no Editor.
2. **Salve**.
3. **Publique**, e envie para todo mundo ou compartilhe o link.
4. Alguém o **encontra** — pesquisando, explorando por perto na Visão do
   mundo ou navegando pela sua página de autor — e o **remixa**.
5. Essa pessoa **publica** o remix.
6. Outras pessoas **exploram** as duas na Visão do mundo, e a árvore cresce.

Esse é o ecossistema aberto de construção para o qual o ForkBuild foi feito.

## E agora?

Tenha a [Referência de controles](ControlsReference.md) à mão enquanto
constrói, ou volte e explore a [Visão do mundo](03-WorldView.md) mais a
fundo.
