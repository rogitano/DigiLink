(() => {
  "use strict";
  const T = globalThis.DIGI_TESTE;
  const acervo = globalThis.DIGI_CATALOGO;
  const principal = document.querySelector("main");
  const chave = "digilink.parceria.cenas2";
  const paginas = 16;
  const bases = {
    reference: "Criança no Reference Book",
    documentado: "Criança em outras obras",
    misto: "Nível varia entre obras",
    appmon: "Appmon Standard no guia oficial",
    appmon_registro: "Appmon Standard no Appli Drive"
  };
  const ehAppmon = d => T.familia(d) === "appmon";
  const numeroAppmon = acervo.filter(ehAppmon).length;
  const porId = new Map(acervo.map(d => [d.id, d]));
  const h = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const norm = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "");
  const filtroInicial = () => ({ busca: "", base: "", pagina: 0 });
  const filtros = { catalogo: filtroInicial(), afinidades: filtroInicial() };
  let estado;
  try {
    const salvo = localStorage.getItem(chave);
    estado = salvo === null
      ? T.retomarCenas(JSON.parse(localStorage.getItem("digisinal.parceria.v1")), acervo)
      : T.restaurar(JSON.parse(salvo), acervo);
  } catch { estado = T.vazio(); }
  function salvar() { try { localStorage.setItem(chave, JSON.stringify(estado)); } catch { /* A sessão continua em memória. */ } }
  let paginaPistas=0, temaPistas="", grupoComparado="digimon";
  function guardado() { return estado.guardados[estado.modo || "geral"]; }
  function grupoNaLista() { return estado.modo === "geral" ? grupoComparado : estado.modo; }
  function rank(modo = estado.modo) { return T.classificar(acervo.filter(d => T.participa(d, modo)), estado.respostas); }
  function navegar(destino) {
    if (location.hash === "#" + destino) render();
    else location.hash = destino;
  }
  function externo(titulo, url) {
    return /^https:\/\//.test(url || "") ? `<a href="${h(url)}" target="_blank" rel="noopener noreferrer">${h(titulo)}</a>` : "";
  }
  function cor(d) { return acervo.indexOf(d) % 6; }
  function imagem(d, classe = "") {
    const arte = d.arte || d.proposta?.arte;
    const miniatura = "./assets/retratos/" + d.id + ".webp";
    const fonte = classe === "portrait" && arte ? arte : miniatura;
    return `<div class="artbox wash${cor(d)} ${classe}"><span class="placeholder"><img alt="" src="./assets/icone.png">${arte ? "Arte da espécie" : "Sem retrato"}</span>
      ${arte ? `<img data-official data-alternativa="${h(fonte === miniatura ? arte : miniatura)}" src="${h(fonte)}" alt="${d.proposta ? "Imagem de referência de" : "Ilustração oficial de"} ${h(d.nome)}" loading="lazy" referrerpolicy="no-referrer">` : ""}</div>`;
  }
  function citacao(texto) {
    return h(texto.startsWith("“") && texto.endsWith("”") ? texto : "“" + texto + "”");
  }
  function lugar(r) {
    return `${r.posicao}º lugar${r.empatados > 1 ? " · empate" : ""}`;
  }
  function cartao(d, origem = "catalogo", item = null) {
    const url = "ficha/" + encodeURIComponent(d.id) + "/" + origem;
    return `<a class="card" href="#${url}">${imagem(d)}<div class="card-body">${item ? `<span class="rank-label">${lugar(item)}</span>` : ""}<h3>${h(d.nome)}</h3><small>${h(T.sinais[d.sinais[0]])} · ${h(T.afinidades[d.afinidades[0]])}</small></div></a>`;
  }
  function capa() {
    const destino = estado.completo ? "encontros" : estado.modo ? "teste" : "modos";
    const texto = estado.completo ? "Ver meus encontros" : estado.modo ? "Continuar teste" : "Começar teste";
    const destaques = ["pteromon", "agumon", "lunamon", "dorumon"].map(k=>porId.get(k)).filter(Boolean);
    return `<section class="landing"><div class="wrap hero"><div class="hero-copy">
      <p class="overline">Teste de parceria</p>
      <h1>Quem é seu<br><em>parceiro</em><br class="last-break"><span class="last-word">Digimon?</span></h1>
      <p>Primeiro, pense em como você age com seus amigos da vida real. Depois, imagine uma aventura ao lado do seu Digimon ou Appmon. Que parceiro você ia querer por perto quando as coisas apertassem? E quando o dia fosse só de vocês?</p>
      <div class="actions"><a class="btn" href="#${destino}">${texto}</a>${estado.modo ? '<a class="link" href="#modos">Trocar modo</a>' : '<a class="link" href="#catalogo">Explorar catálogo</a>'}</div>
      <div class="intro-meta"><span>10 perguntas</span><span aria-hidden="true">/</span><span>Cerca de 5 min</span></div></div>
      <figure class="monitor"><div class="monitor-head"><span><i class="screen-indicator" aria-hidden="true"></i>Monitor de campo</span><i class="monitor-vents" aria-hidden="true"></i></div>
      <div class="screen"><img src="./assets/praia.webp" width="1536" height="864" fetchpriority="high" alt="Os escolhidos e seus parceiros diante das cabines telefônicas na praia. A última cabine está vazia."></div>
      <figcaption><span class="screen-label">As cabines na praia</span><a href="#fontes">Digimon Adventure</a></figcaption></figure></div></section>
      <section class="wrap band"><div class="section-heading"><h2>Encontros possíveis</h2><a class="link" href="#catalogo">Ver os ${acervo.length} perfis</a></div>
      <div class="deck home-deck">${destaques.map(d=>cartao(d,"inicio")).join("")}</div></section>`;
  }
  function cabecalho(rotulo,titulo,detalhe="") {
    return `<div class="page-head"><p class="overline">${h(rotulo)}</p><h1 class="page-title">${h(titulo)}</h1>${detalhe ? `<p class="dek">${h(detalhe)}</p>` : ""}</div>`;
  }
  function opcoesDaPergunta(q) {
    return q.grupo === "gosto" ? [...q.opcoes, ["neutro", "Tanto faz pra mim."]] : q.opcoes;
  }
  function quemEstaNaCena(q) {
    if (q.grupo === "gesto") return "Você e seus amigos";
    return T.familias[estado.modo] ? `Você e seu ${T.familias[estado.modo]}` : "Você e seu parceiro (Digimon ou Appmon)";
  }
  function escolherModo() {
    const descricoes = {
      geral: "Descubra seu Digimon e seu Appmon mais compatíveis, com alternativas de cada grupo.",
      digimon: `Encontre seu parceiro entre ${acervo.length-numeroAppmon} Digimon no estágio Criança.`,
      appmon: `Encontre seu parceiro entre ${numeroAppmon} Appmon de grau Standard.`
    };
    const instrucao = estado.completo ? "Suas dez respostas já estão salvas. Escolha um modo para ver os encontros." :
      estado.respostas.some(r => r.length) ? "Continue de onde parou. As respostas que você já marcou valem para os três modos." :
      "Escolha quem pode vir ao seu encontro. Nos três modos, você responde às mesmas dez perguntas.";
    return `<section class="wrap page-body mode-page">${cabecalho("Teste de parceria","Quem você quer encontrar?",instrucao)}
      <div class="mode-grid">${Object.entries(T.modos).map(([modo,nome]) => `<button type="button" class="mode-card" data-modo="${modo}">
        <strong>${nome}</strong><span>${descricoes[modo]}</span>${estado.modo === modo ? '<small>Modo atual</small>' : ""}</button>`).join("")}</div></section>`;
  }
  function todasAsPerguntas() {
    return `<article class="wrap page-body docs">${cabecalho("Teste de parceria","As dez perguntas","Nas quatro primeiras, pense nos seus amigos da vida real. A partir da quinta, imagine que você já encontrou seu parceiro digital. Pode marcar uma ou duas respostas em cada cena.")}
      ${T.questoes.map((q,i)=>`<section><p class="overline">${h(quemEstaNaCena(q))} · ${i+1}/${T.questoes.length}</p><h2>${h(q.titulo)}</h2><ol class="opcoes-leitura" type="A">${opcoesDaPergunta(q).map(([,txt])=>`<li>${h(txt)}</li>`).join("")}</ol></section>`).join("")}
      <div class="actions"><a class="btn" href="#teste">Abrir meu teste</a></div></article>`;
  }
  function proximaPergunta() {
    if (estado.revisaoPendente) return estado.respostas.findIndex((r, i) => i !== estado.etapa && !r.length);
    return estado.etapa + 1 < T.questoes.length ? estado.etapa + 1 : -1;
  }
  function teste() {
    if (estado.completo) return encontros();
    const i=estado.etapa, q=T.questoes[i], opcoes=opcoesDaPergunta(q);
    return `<section class="quiz"><div class="quiz-mode"><span>${h(T.modos[estado.modo])}</span><a class="link" href="#modos">Trocar modo</a></div>
      ${estado.revisaoPendente && i===4 ? '<p class="notice">As quatro cenas com seu parceiro mudaram. As outras respostas que você já deu estão salvas.</p>' : ""}
      <div class="quiz-status"><span>${h(quemEstaNaCena(q))}</span><span>Pergunta ${i+1}/${T.questoes.length}</span></div>
      <div class="meter" aria-hidden="true">${T.questoes.map((_,j)=>`<i class="${i===j?"now":estado.respostas[j].length?"seen":""}"></i>`).join("")}</div>
      <h1 class="quiz-title" id="pergunta">${h(q.titulo)}</h1><p class="quiz-hint">${i===0 ? "Pense nos seus amigos da vida real. " : i===4 && estado.modo==="geral" ? "Imagine um parceiro por vez, Digimon ou Appmon. " : ""}Escolha uma ou duas respostas.</p>
      <div class="choices" role="group" aria-labelledby="pergunta">${opcoes.map(([k,txt],j)=>`<button class="choice" data-op="${k}" aria-pressed="${estado.respostas[i].includes(k)}"><span class="letter" aria-hidden="true">${String.fromCharCode(65+j)}</span><span>${h(txt)}</span></button>`).join("")}</div>
      <p class="selection-status" role="status">${selecaoTexto()}</p>
      <div class="quiz-bottom"><button class="btn secondary" data-action="anterior">${i ? "Voltar" : "Voltar aos modos"}</button>
      <button class="btn" data-action="continuar" ${estado.respostas[i].length?"":"disabled"}>${proximaPergunta()===-1?"Ver meus encontros":"Continuar"}</button></div></section>`;
  }
  function selecaoTexto() {
    const n=estado.respostas[estado.etapa].length;
    return n===0 ? "" : n===1 ? "1 resposta marcada." : "2 respostas marcadas.";
  }
  function marcar(k) {
    if (estado.completo) return;
    const i=estado.etapa;
    let ativas=estado.respostas[i].slice();
    if (ativas.includes(k)) ativas=ativas.filter(a=>a!==k);
    else if (k==="neutro") ativas=["neutro"];
    else {
      ativas=ativas.filter(a=>a!=="neutro");
      if (ativas.length>=2) {
        principal.querySelector(".selection-status").textContent="Já há duas respostas marcadas. Desmarque uma para trocar.";
        return;
      }
      ativas.push(k);
    }
    estado.respostas[i]=ativas;salvar();
    principal.querySelectorAll("[data-op]").forEach(b=>b.setAttribute("aria-pressed",String(ativas.includes(b.dataset.op))));
    principal.querySelector(".selection-status").textContent=selecaoTexto();
    principal.querySelector("[data-action=continuar]").disabled=!ativas.length;
  }
  function pistaExtra() {
    const todas=rank().map(r=>r.d);
    const lista=todas.filter(d=>!temaPistas||d.afinidades.includes(temaPistas));
    const tamanho=6, ultima=Math.max(0,Math.ceil(lista.length/tamanho)-1);
    paginaPistas=Math.max(0,Math.min(ultima,paginaPistas));
    const amostra=lista.slice(tamanho*paginaPistas,tamanho*(paginaPistas+1));
    return `<section class="wrap page-body">${cabecalho("Reconhecimento · opcional","Quem você gostaria de conhecer?","Leia as descrições antes de abrir as fichas. Se gostar de uma, marque para descobrir quem é e ver como se saiu nas dez perguntas.")}
      <div class="actions"><a class="btn secondary" href="#encontros">Voltar ao resultado</a></div>
      <div class="filters"><div class="field narrow"><label for="tema-pistas">Repensar por atividade</label><select id="tema-pistas"><option value="">Todas as atividades</option>${Object.entries(T.afinidades).map(([k,v])=>`<option value="${k}" ${k===temaPistas?"selected":""}>${h(v)}</option>`).join("")}</select></div></div>
      <p class="results-n" role="status">Pistas ${paginaPistas*tamanho+1}–${paginaPistas*tamanho+amostra.length} de ${lista.length}.</p>
      <div class="clue-grid">${amostra.map(d=>`<button class="clue" data-pista="${h(d.id)}"><span>${h(d.perfil)}</span><small>Escolher esta pista</small></button>`).join("")}</div>
      <div class="pager"><button class="btn secondary" data-clue-page="-1" ${paginaPistas===0?"disabled":""}>Anteriores</button><span>Página ${paginaPistas+1} de ${ultima+1}</span><button class="btn secondary" data-clue-page="1" ${paginaPistas===ultima?"disabled":""}>Outras pistas</button></div></section>`;
  }
  function recomendacao(item, grupo) {
    const d = item.d;
    const evidencias = T.evidencias(d, estado.respostas);
    const pista = evidencias.find(e => e.grupo === "parceria" && e.chave === d.sinais[0])
      || evidencias.find(e => e.grupo === "parceria") || evidencias[0];
    const titulo = pista && { parceria: "O que você queria do seu parceiro", gesto: "O que você faria com seus amigos", gosto: "O que você queria fazer com ele" }[pista.grupo];
    return `<article class="main-match">
      <div class="main-match-title"><h2>Seu ${T.familias[grupo]} mais compatível</h2></div>
      ${imagem(d)}<div class="match-copy"><h3><a href="#ficha/${h(d.id)}/encontros">${h(d.nome)}</a></h3><p>${h(d.perfil)}</p>
      ${pista ? `<p class="match-reason"><span>${h(titulo)}</span>${citacao(pista.texto)}</p>` : ""}
      ${item.empatados > 1 ? `<p class="tie-note">Divide o 1º lugar com mais ${item.empatados-1} ${item.empatados===2?"parceiro":"parceiros"}.</p>` : ""}
      <div class="actions"><button class="btn" data-escolher="${h(d.id)}">Escolher ${h(d.nome)}</button><a class="link" href="#ficha/${h(d.id)}/encontros">Ver ficha</a></div></div></article>`;
  }
  function alternativasDoGrupo({ grupo, alternativas }) {
    return `<section class="match-tier"><div class="tier-title"><h2>Outros ${T.familias[grupo]} para conhecer</h2></div>
      <div class="deck alternativas">${alternativas.map(r => cartao(r.d, "encontros", r)).join("")}</div></section>`;
  }
  function encontros() {
    const grupos = T.resultados(acervo, estado.respostas, estado.modo);
    const instrucao = estado.modo === "geral" ? "Suas respostas apontam para um Digimon e um Appmon. Veja o que aproximou vocês e escolha quem você quer por perto." :
      "Veja quem mais combina com os gestos que você gostaria de receber. Você também pode conhecer as alternativas e escolher seu parceiro.";
    const escolhido = porId.get(guardado().escolhido);
    const pista = porId.get(guardado().pista);
    return `<section class="wrap page-body">${cabecalho(T.modos[estado.modo],"Quem veio ao seu encontro?",instrucao)}
      ${escolhido ? `<p class="notice">Seu parceiro escolhido neste modo é <a class="link" href="#resultado/${h(escolhido.id)}">${h(escolhido.nome)}</a>.</p>` : ""}
      ${pista ? `<p class="notice">Você reconheceu a descrição de <a class="link" href="#ficha/${h(pista.id)}/encontros">${h(pista.nome)}</a>.</p>` : ""}
      <div class="primary-matches">${grupos.map(g => recomendacao(g.principal,g.grupo)).join("")}</div>
      ${grupos.map(alternativasDoGrupo).join("")}
      <div class="actions result-nav"><a class="btn secondary" href="#afinidades">Comparar todos os encontros</a><a class="link" href="#pistas">Escolher pela descrição</a><a class="link" href="#modos">Trocar modo</a><button class="link" data-action="revisar">Revisar respostas</button></div></section>`;
  }
  function catalogo(modo) {
    const ranked=modo==="afinidades", f=filtros[modo];
    const grupo = grupoNaLista();
    const classificacoes = Object.entries(bases).filter(([base]) => !ranked || T.familia({base}) === grupo);
    const descricao = ranked ? `Os ${T.familias[grupo]} aparecem em ordem de compatibilidade com suas respostas. Abra uma ficha para escolher seu parceiro.` :
      `Conheça ${acervo.length-numeroAppmon} Digimon no estágio Criança e ${numeroAppmon} Appmon no grau Standard. Cada ficha mostra as fontes e as pistas de parceria.`;
    return `<section class="wrap page-body">${cabecalho(ranked?T.modos[estado.modo]:"Arquivo de espécies",ranked?"Todos os seus encontros":"Catálogo de parceiros",descricao)}
      ${ranked?'<a class="top-return" href="#encontros">Voltar aos primeiros encontros</a>':'<a class="top-return" href="#imagens">Imagens do catálogo</a>'}
      ${ranked && estado.modo==="geral" ? `<nav class="group-switch" aria-label="Comparar por grupo">${Object.entries(T.familias).map(([k,v]) => `<a href="#afinidades/${k}" ${grupo===k?'aria-current="page"':""}>${v}</a>`).join("")}</nav>` : ""}
      <div class="filters"><div class="field"><label for="busca">Buscar pelo nome</label><input id="busca" data-mode="${modo}" type="search" placeholder="Nome da espécie" value="${h(f.busca)}" autocomplete="off"></div>
      <div class="field narrow"><label for="base">Classificação do estágio</label><select id="base" data-mode="${modo}"><option value="">Todas as fontes</option>${classificacoes.map(([k,v])=>`<option value="${k}" ${k===f.base?"selected":""}>${h(v)}</option>`).join("")}</select></div></div>
      <div id="listagem"></div></section>`;
  }
  function atualizarLista(modo) {
    const f=filtros[modo], ranked=modo==="afinidades";
    const ordem=ranked?rank(grupoNaLista()):null;
    const posicoes=ordem && new Map(ordem.map(r=>[r.d.id,r]));
    const dados=ordem?ordem.map(r=>r.d):acervo;
    const procurada=norm(f.busca);
    const lista=dados.filter(d=>(!f.base||d.base===f.base)&&norm(d.nome).includes(procurada));
    const ultima=Math.max(0,Math.ceil(lista.length/paginas)-1);
    f.pagina=Math.max(0,Math.min(f.pagina,ultima));
    const inicio=f.pagina*paginas, itens=lista.slice(inicio,inicio+paginas);
    const contagem=itens.length?`Exibindo ${inicio+1}–${inicio+itens.length} de ${lista.length} ${lista.length===1?"forma":"formas"}.`:"Nenhuma forma encontrada. Tente uma parte do nome ou outra classificação.";
    document.getElementById("listagem").innerHTML=`<p class="results-n" role="status">${h(contagem)}</p><div class="deck">${itens.map(d=>cartao(d,modo,posicoes?.get(d.id))).join("")}</div>
      ${ultima?`<div class="pager" aria-label="Páginas do catálogo"><button class="btn secondary" data-pag="-1" data-mode="${modo}" ${f.pagina===0?"disabled":""}>Anterior</button><span>Página ${f.pagina+1} de ${ultima+1}</span><button class="btn secondary" data-pag="1" data-mode="${modo}" ${f.pagina===ultima?"disabled":""}>Próxima</button></div>`:""}`;
    imagensProntas();
  }
  function pistas(d) {
    const itens=T.evidencias(d,estado.respostas);
    const grupos=["parceria","gesto","gosto"];
    const mostradas=grupos.map(g=>itens.find(r=>r.grupo===g)).filter(Boolean);
    if (!mostradas.length) return '<p class="notice">Esta ficha entrou pela sua escolha. Os gestos e as atividades que você marcou nas dez perguntas apontaram para outras fichas.</p>';
    return `<div class="evidence">${mostradas.map(r=>`<article><small>${h(T.grupos[r.grupo])} · ${r.indice+1}/10</small><p>${citacao(r.texto)}</p><small>Pista em comum · ${h(T.sinais[r.chave]||T.afinidades[r.chave])}</small></article>`).join("")}</div>`;
  }
  function ficha(d,resultado,origem) {
    const retorno=resultado?"encontros":origem;
    const elegivel=T.participa(d,estado.modo);
    const grupo=T.familia(d);
    const item=estado.completo && elegivel && rank(grupo).find(r=>r.d.id===d.id);
    const voltas={inicio:"Voltar ao início",catalogo:"Voltar ao catálogo",encontros:"Voltar aos encontros",afinidades:"Voltar à comparação"};
    return `<section class="wrap page-body"><div class="page-head"><a href="#${retorno}" class="top-return">${voltas[retorno]}</a></div>
      <div class="detail-grid">${imagem(d,"portrait")}<div class="detail-text"><p class="eyebrow">${resultado?(ehAppmon(d)?"Seu parceiro Appmon":"Seu parceiro Digimon"):"Ficha de espécie"}</p><h1 class="detail-title">${h(d.nome)}</h1>
      <span class="base-label">${h(bases[d.base])}</span>${item ? `<p class="detail-rank">${lugar(item)} entre os ${T.familias[grupo]}</p>` : ""}<p>${h(d.perfil)}</p>
      <div class="source-links">${[externo("Wikimon",d.wiki),externo(ehAppmon(d)?"Appmon Zukan":"Digimon Reference Book",d.book),d.extra?externo(d.extra.nome,d.extra.url):"",d.proposta?externo("Fonte da imagem",d.proposta.fonte):""].filter(Boolean).join("")}</div>
      <div class="actions">${resultado ? `<a class="btn secondary" href="#afinidades/${grupo}">Comparar com outros</a>` : item ? `<button class="btn" data-escolher="${h(d.id)}">Escolher ${h(d.nome)}</button>` : estado.completo ? `<a class="link" href="#modos">Ver modos com ${T.familias[grupo]}</a>` : '<a class="btn" href="#teste">Fazer o teste</a>'}</div></div></div>
      <div class="subsection"><h2>${item?"O que aproximou vocês":"Pistas de parceria"}</h2>
      <p class="faint">São interpretações da ficha para este teste. A descrição da espécie vem das fontes acima.</p>
      <div class="tags">${[...d.sinais.map(k=>T.sinais[k]),...d.afinidades.map(k=>T.afinidades[k])].map(s=>`<span class="tag">${h(s)}</span>`).join("")}</div>
      ${guardado().pista===d.id?'<p class="notice">Você reconheceu esta espécie pela descrição na rodada de pistas.</p>':""}${item?pistas(d):""}</div>${resultado?'<div class="actions"><a class="link" href="#modos">Trocar modo</a><button class="link" data-action="revisar">Revisar respostas</button><button class="link" data-action="reiniciar">Refazer do início</button></div>':""}</section>`;
  }
  function sobre() {
    return `<article class="wrap page-body docs">${cabecalho("DigiLink","Como funciona o teste","Este é um projeto de fãs em português. Cada obra aparece com o seu próprio contexto.")}
      <section><h2>Uma parceria tem dois lados</h2><p>As quatro primeiras perguntas mostram como você age perto dos seus amigos da vida real. Nas quatro seguintes, você já está viajando com seu parceiro digital. O que gostaria que ele fizesse quando você sente medo, precisa de ajuda ou tem uma tarde livre? Essas escolhas valem o dobro. Cada espécie tem duas ou três atitudes associadas ao seu perfil. Marcar duas respostas na mesma pergunta divide o peso entre elas.</p>
      <p>O teste compara a importância relativa de cada atitude nas suas respostas e na ficha da espécie. A primeira pista da ficha tem peso 4, a segunda 3 e a terceira, quando existe, 2. As últimas duas perguntas desempatam por preferências de atividade. Se o empate continuar, as espécies dividem o lugar. Se duas formas dividem o primeiro, a próxima ocupa o terceiro. Dentro de um empate os nomes aparecem em ordem alfabética.</p>
      <p>Você pode fazer o teste com Digimon, com Appmon ou com os dois. Cada grupo tem uma indicação principal e três alternativas, em ordem de compatibilidade. Em um empate pelo primeiro lugar, as respostas determinam qual dos empatados ganha destaque. Todos mantêm sua posição na comparação completa. Você pode trocar de modo com as mesmas respostas e guardar um parceiro em cada modo.</p></section>
      <section><h2>De onde vêm os perfis</h2><p>São ${acervo.length-numeroAppmon} Digimon no estágio Criança e ${numeroAppmon} Appmon de grau Standard (並). Cada ficha usa o nome japonês romanizado e indica a obra ou o guia que documenta a classificação.</p>
      <p>O catálogo inclui DORUmon, Ryudamon e Shoutmon. As variantes X, as combinações de Shoutmon e as famílias Tapmon, Flickmon e Swipemon ficaram fora da seleção. Gugumon e Jumpplusmon aparecem pelos registros do Appli Drive. As pistas dessas duas fichas vêm das funções dos aplicativos.</p>
      <div class="source-links">${externo("Criança na Wikimon","https://wikimon.net/Category:Child_Level")}${externo("Digimon Reference Book","https://digimon.net/reference/")}${externo("Appmon Zukan","https://digimon.net/appmon/")}${externo("Standard na Wikimon","https://wikimon.net/Category:Standard_Grade")}</div>
      <div class="actions"><a class="link" href="#perguntas">Ler as dez perguntas e alternativas</a><a class="link" href="#imagens">Ver as imagens do catálogo</a></div></section>
      <section id="obras"><h2>As obras por trás do site</h2>
      <h3>A praia de Digimon Adventure (1999)</h3><p>No episódio 2, as crianças ouvem um telefone tocar e encontram uma fileira de cabines na areia. O fotograma escolhido para a capa retoma essa imagem. A cena aparece por inteiro tanto no celular quanto no computador.</p><div class="source-links">${externo("Episódio 2 na Toei","https://lineup.toei-anim.co.jp/ja/tv/dejimon/episode/2/")}${externo("Resumo na Wikimon","https://wikimon.net/Digimon_Adventure_-_Episode_02")}</div>
      <h3>O vínculo em Digimon Beatbreak</h3><p>O diretor Hiroaki Miyamoto descreve Gekkomon como expressão de impulsos que Tomoro guardava. Essa leitura do parceiro inspirou as perguntas sobre o que você gostaria de receber de outra criatura. As situações do questionário foram escritas para o teste.</p><div class="source-links">${externo("Entrevista oficial da Toei","https://www.toei-anim.co.jp/tv/digimon_beatbreak/special/interview/03/")}</div>
      <h3>Referências visuais</h3><p>A consulta por espécie se inspira no Digimon Web e a interface de jogo no portal de Digimon Story Time Stranger. As ilustrações identificadas como oficiais são carregadas dos guias oficiais de Digimon e Appmon. A ficha de cada espécie identifica a fonte.</p><div class="source-links">${externo("Digimon Web","https://digimon.net/reference/")}${externo("Digimon Story Time Stranger","https://digimonstory-ts.bn-ent.net/")}</div></section></article>`;
  }
  function imagensDoCatalogo() {
    const especiais = acervo.filter(d => !d.arte);
    return `<section class="wrap page-body">${cabecalho("Galeria","Imagens do catálogo","Oito espécies usam imagens de jogos ou ilustrações documentadas na Wikimon. Gugumon e Jumpplusmon aparecem com o ícone do site até localizarmos um retrato.")}
      <div class="deck gallery-pending">${especiais.map(d=>`<article class="card">${imagem(d)}<div class="card-body"><h3>${h(d.nome)}</h3><p>${d.proposta?h(d.proposta.descricao):"Registro do Appli Drive. Ainda sem arte localizada."}</p>
      <div class="source-links">${d.proposta?externo("Examinar a imagem",d.proposta.fonte):externo("Ver o registro",d.wiki)}</div></div></article>`).join("")}</div>
      <div class="actions"><a class="link" href="#catalogo">Ver todo o catálogo</a></div></section>`;
  }
  function imagensProntas() {
    for (const el of principal.querySelectorAll("img[data-official]")) {
      const caixa=el.closest(".artbox");
      const atualizar=() => {
        if (el.naturalWidth>0) caixa.classList.add("has-art");
        else {
          if (el.dataset.alternativa) {
            const proxima = el.dataset.alternativa;
            delete el.dataset.alternativa;
            el.src = proxima;
            return;
          }
          const legenda=caixa.querySelector(".placeholder");
          if(legenda) legenda.lastChild.textContent="Arte na ficha da fonte";
          el.hidden=true;el.style.display="none";
        }
      };
      el.onload=atualizar;el.onerror=atualizar;
      if(el.complete) atualizar();
    }
  }
  function resetDialog() {
    const dlg=document.createElement("dialog");
    dlg.setAttribute("aria-labelledby","reset-title");
    dlg.innerHTML='<h2 id="reset-title">Refazer o teste?</h2><p>Isso apaga as respostas e as escolhas dos três modos neste navegador.</p><div class="actions"><button class="btn secondary" data-cancel>Continuar aqui</button><button class="btn" data-reset>Refazer</button></div>';
    document.body.append(dlg);
    dlg.addEventListener("close",()=>dlg.remove(),{once:true});
    dlg.querySelector("[data-cancel]").onclick=()=>dlg.close();
    dlg.querySelector("[data-reset]").onclick=()=>{estado=T.vazio();salvar();dlg.close();navegar("teste");};
    dlg.showModal();
  }
  function render() {
    const [rota="", id="", de=""] = location.hash.slice(1).split("/");
    let tipo=rota||"inicio", conteudo="", listaModo="", titulo="Seu parceiro Digimon";
    if (tipo==="conteudo") tipo="inicio";
    if (tipo==="teste"&&estado.completo) tipo="encontros";
    if (["resultado","meu","encontros","afinidades","pistas"].includes(tipo)&&!estado.completo) tipo="teste";
    if (tipo==="teste"&&!estado.modo) tipo="modos";
    if (tipo==="afinidades" && estado.modo==="geral" && Object.hasOwn(T.familias,id) && id!==grupoComparado) {
      grupoComparado=id;
      filtros.afinidades=filtroInicial();
    }
    if (tipo==="catalogo"||tipo==="afinidades"){listaModo=tipo;conteudo=catalogo(tipo);titulo=tipo==="catalogo"?"Catálogo de parceiros":"Todos os seus encontros";}
    else if(tipo==="modos"){conteudo=escolherModo();titulo="Escolher modo";}
    else if(tipo==="teste"){conteudo=teste();titulo="Teste de parceria";}
    else if(tipo==="perguntas"){conteudo=todasAsPerguntas();titulo="As dez perguntas";}
    else if(tipo==="imagens"){conteudo=imagensDoCatalogo();titulo="Imagens do catálogo";}
    else if(tipo==="encontros"){conteudo=encontros();titulo="Seus encontros";}
    else if(tipo==="pistas"){conteudo=pistaExtra();titulo="Reconhecer uma pista";}
    else if(tipo==="ficha"||tipo==="resultado"||tipo==="meu"){
      const registro=porId.get(tipo==="meu"?guardado().escolhido:id);
      const modoResultado=(tipo==="meu"||tipo==="resultado")&&registro&&registro.id===guardado().escolhido&&T.participa(registro,estado.modo);
      if(registro){const origem=(["inicio","catalogo"].includes(de)||(estado.completo&&["encontros","afinidades"].includes(de)))?de:"catalogo";conteudo=ficha(registro,modoResultado,origem);titulo=registro.nome;}
      else {tipo="catalogo";listaModo="catalogo";conteudo=catalogo(tipo);titulo="Catálogo de parceiros";}
    } else if(tipo==="sobre"||tipo==="fontes"){conteudo=sobre();titulo="Método e fontes";}
    else {tipo="inicio";conteudo=capa();}
    document.title=titulo+" · DigiLink";
    const ativo=["modos","teste","encontros","afinidades","resultado","meu","pistas"].includes(tipo)?"teste":["ficha","imagens"].includes(tipo)?"catalogo":["fontes","perguntas"].includes(tipo)?"sobre":tipo;
    document.querySelectorAll("[data-nav]").forEach(a=>{if(a.dataset.nav===ativo)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");});
    principal.innerHTML=conteudo;
    if(listaModo) atualizarLista(listaModo); else imagensProntas();
    principal.focus({preventScroll:true});
    if(tipo==="fontes") document.getElementById("obras").scrollIntoView(); else window.scrollTo({top:0,behavior:"instant"});
  }
  principal.addEventListener("click",ev=>{
    const b=ev.target.closest("button");if(!b||b.disabled)return;
    if(Object.hasOwn(T.modos,b.dataset.modo)){
      estado.modo=b.dataset.modo;
      paginaPistas=0;temaPistas="";grupoComparado="digimon";filtros.afinidades=filtroInicial();
      salvar();navegar(estado.completo?"encontros":"teste");return;
    }
    if(b.dataset.op){marcar(b.dataset.op);return;}
    if(b.dataset.pista&&estado.completo&&T.participa(porId.get(b.dataset.pista),estado.modo)){guardado().pista=b.dataset.pista;salvar();navegar("encontros");return;}
    if(b.dataset.cluePage){paginaPistas+=Number(b.dataset.cluePage);render();return;}
    if(b.dataset.escolher&&estado.completo&&T.participa(porId.get(b.dataset.escolher),estado.modo)){guardado().escolhido=b.dataset.escolher;salvar();navegar("resultado/"+b.dataset.escolher);return;}
    if(b.dataset.pag){const modo=b.dataset.mode;filtros[modo].pagina+=Number(b.dataset.pag);atualizarLista(modo);const busca=document.getElementById("busca");busca.focus({preventScroll:true});busca.scrollIntoView({block:"start"});return;}
    switch(b.dataset.action){
      case "anterior": if(estado.etapa===0)navegar("modos");else{estado.etapa--;salvar();render();} break;
      case "continuar": {
        if(!estado.respostas[estado.etapa].length)break;
        const proxima = proximaPergunta();
        if(proxima>=0){estado.etapa=proxima;salvar();render();}
        else{estado.completo=true;estado.revisaoPendente=false;paginaPistas=0;temaPistas="";salvar();navegar("encontros");}break;
      }
      case "revisar": estado.completo=false;estado.revisaoPendente=false;estado.etapa=0;salvar();navegar("teste");break;
      case "reiniciar": resetDialog();break;
    }
  });
  function mudarFiltro(e) {
    if(!["busca","base"].includes(e.target.id))return;
    const m=e.target.dataset.mode;filtros[m][e.target.id]=e.target.value;filtros[m].pagina=0;atualizarLista(m);
  }
  principal.addEventListener("input",e=>{if(e.target.id==="busca")mudarFiltro(e);});
  principal.addEventListener("change",e=>{
    if(e.target.id==="base")mudarFiltro(e);
    if(e.target.id==="tema-pistas"){temaPistas=e.target.value;paginaPistas=0;render();document.getElementById("tema-pistas").focus({preventScroll:true});}
  });
  document.querySelector(".skip").addEventListener("click",e=>{e.preventDefault();principal.focus();});
  window.addEventListener("hashchange",render);
  render();
})();
