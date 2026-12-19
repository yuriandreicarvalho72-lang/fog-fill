# Vigilância (extensão do Owlbear Rodeo)

Câmeras, guardas e torretas com cone de visão, e a camada de Realidade Aumentada da Matriz, numa extensão só.

- Instalar: https://yuriandreicarvalho72-lang.github.io/fog-fill/vigilancia/manifest.json

## Câmeras

- Botão direito no item (câmera, guarda, torreta) → **Virar câmera (Vigilância)**. No painel: abertura, alcance (quadrados),
  direção, varredura (vai e volta, com o tempo de uma ida e volta), quem ela não vê (aliados), ver tokens escondidos.
- A direção gira junto com o item: girar o token gira o cone.
- O cone aparece só para o mestre; marque "Jogadores também veem o cone" se quiser mostrar.
- A visão para nas paredes da névoa dinâmica do Owlbear (itens WALL que bloqueiam) e nas linhas de visão do Smoke & Spectre.
- Quando um token entra no cone e a câmera vê o centro dele: o cone fica vermelho, o mestre recebe um aviso
  (os jogadores também, se marcado) e o evento vai para o Gatilhos.
- Toda câmera é também um nó da Matriz. Só câmera **ativa** vê: desativada, em loop ou hackeada não vê nem avisa.

## Câmera só para quem tem commlink (1.10)

No painel da câmera: **📡 Só quem tem commlink vê esta câmera**. A imagem do item na cena vira um PNG transparente
(`transparente.png`), então quem não tem commlink não vê nada (nem o cone, mesmo com "Jogadores também veem o cone").
A imagem de verdade fica guardada em `vigilancia/imagem-real` e cada navegador com RA (mestre, jogadores liberados e donos
de tokens com commlink/cyberdeck) desenha uma **cópia local** dela, presa ao item.
- **Através da névoa:** quando um commlink/cyberdeck do jogador está ao alcance, a cópia sobe para a camada POINTER (acima da névoa).
  Alcance: o campo "acima da névoa a até N quadrados" da câmera; 0 = o "Alcance do seu commlink" do jogador (padrão 12).
  Fora do alcance (ou sem token de commlink) a cópia fica na camada do item e a névoa cobre.
- **A câmera continua igual:** cone, alerta, Gatilhos, hack, ruído, ronda e Ver pela câmera não dependem da imagem.
- Item escondido ou nó oculto na Matriz: jogador não vê. O mestre sempre vê a cópia.
- Imagem trocada depois (Trocador, Gatilhos): o mestre líder guarda a nova como real e volta a transparente. Desmarcar a caixa
  ou "deixar de ser câmera" devolve a imagem original.
- **1.10.1:** a cópia passou a ser montada com o construtor de imagem do SDK (`buildImage`), presa à câmera (anda, gira e espelha junto), em vez de um clone do item; é criada separada das outras, e se o Owlbear recusar a versão presa ela é criada solta (a posição é atualizada no lugar). Se nem assim der, o mestre recebe um aviso com o erro.
- Testes: `test/core.mjs` (`soRAFix`, `soRAView`), `tools/emulador/exemplos/vigilancia-camera-so-commlink.cjs` e `vigilancia-painel-so-commlink.cjs`.

## Matriz (RA)

- Botão direito → **Virar nó da Matriz** (porta, painel, arquivo...). Cada nó tem nome, tipo e estado
  (ativo, desativado, em loop, hackeado) e pode ficar oculto na Matriz.
- Quem vê a Matriz: o mestre, os jogadores marcados no painel e os donos de tokens com commlink/cyberdeck
  (botão direito no token → Dar commlink/cyberdeck; vale o criador do token ou o "jogador que usa este token" do Arsenal).
- O decker abre o painel (ou botão direito no nó → Hackear) e pede: hackear, pôr em loop, desativar ou reativar.
  O mestre recebe um popover para aprovar ou negar (ou liga "aprovar sozinho"); aprovado, o nó muda de estado.
- Porta: hackeada ou desativada fica destravada; ativa trava de novo.

## Visão especial (térmica / baixa luz)

- Mestre: selecione o token e marque no painel os modos que ele tem (cyberolhos, óculos, metatipo).
  Em itens: "Este item só aparece em: Térmica / Baixa luz" (rastro de calor, marca na parede, inimigo camuflado).
  O item fica escondido; quem está com o modo ligado vê uma cópia local só na tela dele (térmica ganha um brilho de calor).
- Jogador: no painel, liga e desliga os modos dos tokens dele (criador do token ou "jogador que usa este token" do Arsenal).
  Com um modo ligado, a tela dele ganha um filtro de cor (dá para desligar o filtro no painel).
- O mestre sempre vê os itens originais (escondidos, translúcidos), sem filtro.
- Andares (Estados 1.4+): a câmera só vê quem está no mesmo andar do prédio. Um token escondido só porque o andar dele
  não é o mostrado continua sendo visto pelas câmeras do andar dele.

## Otimizador
Se o jogador escolher um perfil na extensão Otimizador, a Vigilância obedece só no computador dele:
o cone das câmeras que giram é redesenhado a cada 0,25 s (Equilibrado), 0,5 s (Leve) ou 1 s (Apresentação), e o
Apresentação desliga o filtro de cor da visão térmica/baixa luz. Quem a câmera vê continua sendo conferido no ritmo normal
pelo mestre. "Limpar sobras" apaga e redesenha cones, nós e filtros.

## Ruído (1.2)

- Painel → **Ruído**: a caixa **Ruído ligado** é a chave geral (desmarcada, ninguém ouve nada). Alcance em quadrados do tiro (15), do corpo a corpo (4), dos passos da Régua (0 = sem ruído de passos) e quanto do alcance sobra a cada parede no caminho (0,5 = metade).
- Quem ouve: câmeras/guardas com **Ouve ruídos** marcado (e ativas). Tiros do Arsenal fazem barulho sozinhos; "fazer no item selecionado" cria um barulho à mão.
- O mestre vê um círculo do alcance por alguns segundos e recebe o aviso "👂 Guarda ouviu…". O barulho de um andar não chega ao outro (Estados).
- Se o guarda está em ronda e "Vai investigar ruídos" está ligado, ele deixa a rota, anda até o local, espera e volta.

## Painel sem piscar (1.3.2)

O painel só se redesenha quando algo que ele mostra muda (câmeras, nós, rondas, nomes, seleção, jogadores). Mover ou girar itens (a ronda dos guardas, tokens) não o redesenha mais. Antes, cada movimento de qualquer item do mapa refazia o painel inteiro e ele piscava sem parar. Teste: `tools/emulador/exemplos/vigilancia-painel-sem-piscar.cjs`.

## Ronda de guardas (1.2)

- Selecione o guarda → **Criar ronda**. **＋ Ponto** põe um marcador de rota (o primeiro na posição do guarda, os outros no centro da tela); arraste os marcadores. Os pontos e a rota (linha laranja com números) só o mestre vê.
- Marque **Em ronda**: o mestre líder move o token pela rota (velocidade em quadrados/s, pausa em cada ponto, ciclo ou vai e volta). (1.2.1) A imagem do token **não gira**: o guarda só guarda para onde olha (metadado `vigilancia/olhar`, o cone segue isso) e a imagem é **espelhada** (esquerda/direita) quando ele olha para a esquerda; a arte deve estar virada para a direita. Deixe a direção da câmera em 0°. Sem "gira", o cone usa a rotação do token como antes.
- **Portas (1.3.1):** o guarda abre a porta (Smoke & Spectre, linha com Enable Door) ao chegar a 1 quadrado e, depois de passar (a mais de 1,6 quadrado), a **fecha** ou a **deixa aberta**, conforme a opção "Portas" da ronda (ou **ignora**). Ele faz uma pausa curta ao abrir. Porta trancada ele não abre; porta que já estava aberta ele não fecha. A névoa do próprio Owlbear ainda não é aberta pela ronda.
- **Para ao ver alguém** por alguns segundos (0 = não para) e **investiga ruídos**.
- Só um mestre move os guardas (o líder). Desmarcar "Em ronda" para o guarda onde está.

## Verdade por jogador (1.2)

- Selecione o item → **Ativar** em "Verdade por jogador". O original fica escondido para os jogadores (você continua vendo); cada jogador vê a **primeira versão que cita ele**, senão a de "todos os outros", senão nada.
- Cada versão pode trocar a imagem (link direto), o texto, ou esconder o item de quem cair nela. Serve para disfarce, ilusão, aura ou alucinação.
- A cópia é local, na tela de cada jogador, e acompanha o original (posição, giro, tamanho). **Desfazer a verdade** mostra o item de novo.

## Etiquetas de RA (1.3)

- Botão direito em qualquer item → **Etiqueta de RA (Vigilância)** (ou painel → "🏷 Etiqueta de RA"). Escreva um título e uma informação por linha
  (nome do aparelho, dono, nível de segurança...). A etiqueta aparece embaixo do item, na camada de texto, **só para quem tem RA**:
  você, os jogadores marcados no painel e os donos de tokens com commlink/cyberdeck. O jogador pode desligar a RA no painel dele.
- `{estado}` no texto vira o estado do nó da Matriz do próprio item (ativo, em loop, hackeado...). Hackear o painel muda a etiqueta sozinho.
- **Só aparece a até N quadrados:** usa os tokens com commlink do jogador; quem foi só marcado pelo mestre, sem token, vê sempre. 0 = sempre.
- **Só para:** lista de jogadores; nenhum marcado = todos com RA.
- **Aparece mesmo com o item escondido:** aparelho que só existe na RA (escuta, antena, host). O mestre vê todas, também as de itens escondidos.
- Metadado do item: `vigilancia/etiqueta` = `{ on, titulo, linhas, cor, alcance, para: [ids], mesmoOculto }`. A etiqueta é local (cada navegador desenha a sua).

## Integração

- **Gatilhos** (1.7+): causas "Uma câmera vê alguém" (quem ativou = quem foi visto) e "Nó da Matriz muda de estado"
  (qualquer estado ou um estado certo); efeitos "Ligar/desligar câmera", "Mudar estado do nó da Matriz" e (1.8+)
  "Ligar/desligar modo de visão" (granada de luz desliga a baixa luz de quem ativou, por exemplo).
- **Estados** (1.3+): propriedade "Câmera e nó da Matriz": cada estado guarda a câmera (direção, varredura...) e o estado do nó.
  (1.4+): propriedade "Visão especial": cada estado guarda os modos do token e o "só aparece em" do item.
- **Arsenal**: torreta = token com arma no Arsenal + câmera. Gatilho "Uma câmera vê alguém" (a torreta) →
  efeito "Disparo (Arsenal)" com atirador = torreta e alvo "+ quem ativou".
- Canais (destino ALL; só um mestre, o de menor connectionId, executa):
  `vigilancia/viu` { camera, name, tokens (novos), all } · `vigilancia/no-mudou` { id, name, type, state, prev } ·
  `vigilancia/mudar` { targets, state, from? } · `vigilancia/pedido` { node, action } ·
  `vigilancia/visao` { targets, mode: "termica" | "baixa" | "todos", on, from? } (jogador só mexe nos tokens dele) ·
  `vigilancia/ruido` { x, y, raio (quadrados), origem?, quem? } (um barulho; o líder calcula quem ouve) · `vigilancia/ouviu` { camera, name, x, y, origem, raio }.
  Ouve também `arsenal/disparo` e `regua/caminho` (passos, se ligados).
- Dados: `metadata["vigilancia/camera"]`, `metadata["vigilancia/no"]`, `metadata["vigilancia/commlink"]`,
  `metadata["vigilancia/visao"]` { modes, on } e `metadata["vigilancia/so-em"]` nos itens;
  `vigilancia/ronda` { on, speed, pausa, modo, girar, parar, investiga, espera }, `vigilancia/ponto` { g, n } (marcador de rota) e `vigilancia/verdade` { on, versoes: [{ para: [id] | "*", imagem?, texto?, esconder? }] } nos itens;
  `vigilancia/ruido` { on, tiro, corpo, passos, paredes } na cena; `vigilancia/acesso` e `vigilancia/pedidos` na cena. Cones e etiquetas da Matriz são itens locais (nada é salvo na cena).

Testes: `node test/core.mjs` e `node test/extra.mjs`

## Ronda: o guarda usa o gatilho da porta (1.6)

Se a porta tem um gatilho **Interagir** do Gatilhos (Porta animada, Porta com imagem ou Porta da névoa que usa essa linha como alvo), o guarda **dispara esse gatilho** em vez de mexer na linha: toca o vídeo, troca a imagem e abre a linha, tudo junto. Depois de passar, dispara o gatilho de novo para fechar.
- O guarda espera a animação (o "a porta muda N s depois do vídeo" do efeito) antes de seguir.
- Vale o gatilho **armado**; desarme-o para o guarda não usar (volta a abrir a linha direto). Efeito só "abrir" ou só "fechar" serve só para aquela direção; "alternar" serve para as duas.
- O guarda aparece como "quem ativou". As condições e o Restrito do gatilho não barram o guarda (é como o ⚡ do painel); porta trancada no Smoke continua sem abrir.
- Sem gatilho, tudo como antes (a ronda abre e fecha a linha). Precisa do Gatilhos 1.25+ instalado.

## Obstrução do Smoke em caminho e retângulo (1.5.1)

As câmeras agora também param em linhas de visão do Smoke & Spectre desenhadas como **caminho (PATH)** e **retângulo**, além de linha e curva.

## Lasers (1.5)

Feixe vermelho que dispara quando alguém o corta (alarme de cofre, corredor com sensores).

- **Criar:** painel Vigilância → **🔴 Criar laser** (uma linha de 3 quadrados no meio da tela; arraste as pontas para posicionar), ou desenhe uma linha/curva/caminho de retas e use o botão direito → **Virar laser**.
- **Dispara** quando um token encosta no feixe ou o atravessa (mesmo andando rápido). Disparar = aviso para o mestre, o evento "Uma câmera vê alguém" do **Gatilhos** (use o laser como "câmera" do gatilho; "quem ativou" = quem cortou) e o efeito abaixo. Botão direito no laser → Gatilhos: "esta câmera ou laser sobe o alerta" cria o gatilho pronto.
- **Guardas e câmeras não disparam** (padrão); dá para escolher na lista quem mais não dispara. **Pausa entre disparos** (s) evita repetir; ficar parado em cima não repete. **Desativa depois de disparar** liga o modo "uma vez".
- **Nó da Matriz:** o laser é um nó do tipo laser. Só laser **ativo** dispara; desativado, em loop ou **hackeado** (o decker) fica inofensivo e o brilho some.
- **Efeito ao disparar:** o feixe pisca em branco e abre um anel vermelho em todas as telas. Opcional: um **vídeo .webm** por link ou um **visual do Arsenal** (ex.: `sparkles`), no ponto do feixe ou em cima de quem cortou, com o tamanho que quiser. **🧪 Testar o efeito** dispara sem avisar o Gatilhos.
- Laser escondido (item escondido) só o mestre vê; combine com "só aparece em Térmica/Baixa luz" para lasers que só quem tem o modo enxerga. Jogadores veem o laser como qualquer desenho da cena.
- Limites: dispara pelo centro do token com uma pequena margem; só o mestre líder detecta (precisa de um mestre na sala); o vídeo/visual precisa do Arsenal; testado só no emulador.

## Ignorar por lista e ícone do comlink (1.4.2)

- **Não vê (aliados):** agora há uma **lista para escolher** (e × para voltar a ver) no painel da câmera. Antes só dava com "usar seleção", que trocava a seleção e fechava o painel da câmera. "usar seleção" continua existindo.
- **Ícone do comlink** na barra lateral de ferramentas do Owlbear (só para jogadores): um toque abre o painel da Matriz (nós ao redor, hackear, ver pela câmera).

## Guardas não ativam a câmera (1.4.1)

- Antes, uma câmera que via um guarda (um token que também é câmera) disparava o aviso e os gatilhos "câmera vê alguém". Agora ela ignora guardas e outras câmeras.
- Para uma câmera específica ver guardas de novo (ex.: vigiar guardas inimigos), marque **Vê guardas e outras câmeras** no painel dela.
- Guarda que não foi transformado em câmera continua sendo visto; use "Não vê (aliados)" para ignorá-lo.

## Ver pela câmera e nós ao redor (1.4.0)

- **Painel Matriz (só quem tem commlink/cyberdeck):** o painel lateral lista os **nós ao redor**, ordenados pela distância (em quadrados) até o commlink mais perto do jogador. O campo **Alcance do seu commlink** (padrão 12; 0 = todos) esconde o que está longe e diz quantos ficaram de fora. Jogador liberado pelo mestre sem token com commlink vê todos, sem distância. Quem não tem acesso continua vendo só o aviso.
- **Ver pela câmera:** o botão **👁 Ver pela câmera** aparece só para câmeras **hackeadas** (o hack já passa pela aprovação do mestre). A tela do jogador é **enquadrada na câmera** e tudo fora do cone fica **escuro** (máscara local na camada Pointer, só nesta tela; o cone respeita as paredes e acompanha a varredura). **■ Parar de ver a câmera** devolve o enquadramento. Se o mestre desfaz o hack (ou a câmera some), a visão cai sozinha. O mestre pode ver por qualquer câmera, para testar.
- **Limite:** o Owlbear não deixa um jogador ver o mapa que o fog dele esconde. A máscara escurece o resto, mas dentro do cone continua valendo o fog do jogador: para ele ver a área, ela precisa estar revelada.
- Testes: `node test/core.mjs`; `tools/emulador/exemplos/vigilancia-ver-pela-camera.cjs`.

## Ver pela câmera revela o cone sozinho (1.9)

Ao assistir uma câmera, o jogador vê **o que está dentro do cone** (que já respeita as paredes e acompanha a varredura) **mesmo sob a névoa dele**, e o resto fica **preto**. Funciona sem o Smoke: a extensão copia, só na tela do jogador, os itens visíveis ao alcance da câmera (mapa, props, tokens, desenhos, textos) para a camada acima da névoa e cobre o que está fora do cone com uma máscara opaca. Itens escondidos do mestre não aparecem. Não vê a luz do Smoke nem os efeitos, só as imagens e formas. Muitos itens grandes ao alcance pesam mais.

## Ver pela câmera segue a varredura (1.8.1, só para a opção do Smoke)

A visão do Smoke segue a **rotação do token**; a varredura da Vigilância só girava o desenho do cone, então a área revelada ficava parada. Agora, em câmera com a opção do Smoke **e** varredura, o token **gira junto** com a varredura enquanto alguém assiste (mestre líder, ~8 vezes por segundo). A direção-base fica guardada em `vigilancia/olhar` e volta ao parar. Deixe "direção" da câmera em 0° e configure o cone do Smoke virado para a frente do token.

## Ver pela câmera revela o cone na névoa (1.8, Smoke & Spectre)

Opcional por câmera: no painel da câmera, **🌫 Revelar o cone na névoa (Smoke & Spectre) enquanto alguém assiste**. Enquanto um jogador assiste a câmera (só **hackeada**; o mestre pode em qualquer uma), a extensão liga a visão do Smoke nesse token; ao parar, desliga. Quem escreve é o mestre líder.
- **Configure antes no Smoke:** botão direito na câmera → **Enable Vision**, ajuste alcance, ângulo (cone) e falloff. O Smoke não documenta como outra extensão cria essas configurações, então a Vigilância só mexe na chave `com.battle-system.smoke/hasVision` (liga/desliga) e deixa o resto como você deixou.
- **Dono do token = mestre:** pelas regras do Smoke, a visão de um token do mestre é vista por **todos os jogadores**; a área fica revelada para a mesa inteira enquanto alguém assiste.
- Ao marcar a opção, a visão do Smoke da câmera passa a ficar **desligada** quando ninguém assiste.
- Testes: `test/core.mjs` (`smokeChanges`) e `tools/emulador/exemplos/vigilancia-smoke-camera.cjs`. Não testado com o Smoke de verdade.

## Varredura do cyberdeck (1.7)

O jogador com **cyberdeck/commlink** (token marcado pelo mestre) vê, **através da névoa**, tudo o que dá para hackear ao alcance dele: nós da Matriz (portas, painéis, arquivos, câmeras, lasers, guardas) com o anel e o rótulo, e a etiqueta de RA dos que são nós.
- **Alcance:** o mesmo "Alcance do seu commlink" do painel (padrão 12 quadrados; 0 = todos). Mede do centro de cada deck do jogador (vale o mais perto) até o nó. Um círculo tracejado mostra o alcance; ele fica **preso ao token do deck** e anda junto enquanto você o arrasta (1.7.1).
- **Clicar no nó (1.7.2):** o anel e o rótulo dos nós da varredura são clicáveis (o item de verdade fica sob a névoa e não dá para clicar nele). Clicar abre o painel da Matriz já com aquele nó destacado, onde estão os botões de hackear, loop, desativar e reativar. Nós fora do alcance continuam sem clique.
- **Desligar:** caixa "Varredura: ver os nós ao alcance através da névoa" no painel do jogador (só neste navegador).
- Só aparecem nós que o jogador já veria na lista: o item precisa estar visível e o nó **não** pode estar "oculto na Matriz". Para um nó escondido de verdade, mantenha-o oculto na Matriz.
- Acesso liberado só pelo mestre (sem token de cyberdeck) não tem varredura: não há de onde medir.
- O mestre não muda nada. Nós fora do alcance continuam como antes (a névoa os cobre).
- Técnica: dentro do alcance, o desenho passa para a camada POINTER, acima da névoa. Teste: `tools/emulador/exemplos/vigilancia-varredura-cyberdeck.cjs`.

## Cone fluido (1.6.1)
O contorno dos cones que giram (varredura) ou andam (ronda) é atualizado ~25 vezes por segundo por um laço leve, separado do redesenho completo (cores, alertas). A ronda dos guardas anda ~8 passos por segundo (antes 4), sem mudar a velocidade. Os perfis do Otimizador espaçam o laço (varredura/4: 62, 125, 250 ms).
