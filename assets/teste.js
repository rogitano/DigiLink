"use strict";

const DIGI_TESTE = (() => {
  const sinais = {
    explorar: "Investigar", agir: "Tomar a iniciativa", acompanhar: "Fazer companhia",
    proteger: "Proteger", brincar: "Brincar", perseverar: "Insistir",
    expressar: "Falar abertamente", construir: "Criar e consertar"
  };
  const afinidades = {
    voar: "Voo", agua: "Água", terra: "Terra", maquina: "Máquinas",
    floresta: "Floresta", misterio: "Mistérios", luta: "Combate", arte: "Expressão artística"
  };
  const grupos = {
    gesto: "Você com seus amigos", parceria: "O que você espera do parceiro", gosto: "O que você quer fazer com ele"
  };
  const questoes = [
    { grupo: "gesto", titulo: "Você e seus amigos chegaram cedo pro show. O que você faz enquanto espera os portões abrirem?", opcoes: [
      ["explorar", "Vou olhar os cartazes perto da entrada pra ver que outras bandas vão tocar ali."],
      ["acompanhar", "Sento do lado do meu amigo que tá mais quieto e ofereço um dos meus fones."],
      ["brincar", "Chamo o pessoal pra adivinhar qual vai ser a primeira música."],
      ["construir", "Escrevo o nome da minha música favorita bem grande no celular pra mostrar pra banda."]
    ]},
    { grupo: "gesto", titulo: "Uma amiga cai de patins, se levanta e diz que quer tentar a manobra de novo. O que você faz?", opcoes: [
      ["perseverar", "Fico por ali com ela, mesmo que a gente passe a tarde toda nessa manobra."],
      ["proteger", "Se alguém estiver filmando, peço pra guardar o celular."],
      ["expressar", "Pergunto como ela se sentiu na hora do tombo."],
      ["agir", "Entro na pista com ela pra dar a próxima volta."]
    ]},
    { grupo: "gesto", titulo: "Você e seus amigos vão apresentar uma dança. Faltam dez minutos e a caixa de som parou de tocar. Como você ajuda?", opcoes: [
      ["construir", "Pego outra caixa de som emprestada e ligo a música nela pelo celular."],
      ["explorar", "Testo o cabo e a tomada pra descobrir por que a caixa parou."],
      ["proteger", "Peço a quem vai anunciar o grupo que segure a nossa entrada por uns minutos."],
      ["perseverar", "Continuo ensaiando com o grupo. Dá pra marcar o ritmo batendo palmas."]
    ]},
    { grupo: "gesto", titulo: "Um amigo chega na festa e só conhece você. O que você faz pra ele se sentir à vontade?", opcoes: [
      ["brincar", "Chamo ele pra escolher comigo uma música que pegue todo mundo de surpresa."],
      ["agir", "Chamo uma amiga que também curte o jogo favorito dele e apresento os dois."],
      ["acompanhar", "Guardo um lugar do meu lado e fico ali conversando com ele."],
      ["expressar", "Digo ali mesmo, na frente da turma, que eu tava torcendo pra ele vir."]
    ]},
    { grupo: "parceria", titulo: "Você e seu parceiro estão acampados na praia. De madrugada, o telefone de uma cabine toca uma vez e para. Você perde o sono. O que gostaria que ele fizesse?", opcoes: [
      ["acompanhar", "Que ele fique encostado em mim até eu pegar no sono de novo."],
      ["expressar", "Que ele me conte se também ficou com medo. Aí fica mais fácil falar do meu susto."],
      ["brincar", "Que ele imite o toque do telefone de um jeito que me faça rir."],
      ["proteger", "Que ele dê uma olhada lá fora e fique de guarda enquanto eu descanso."]
    ]},
    { grupo: "parceria", titulo: "Uma criaturinha caiu numa vala. Você chama e ela se esconde. Seu parceiro imita o chiado dela e, dessa vez, ela põe a cabeça pra fora. Como você gostaria que ele ajudasse?", opcoes: [
      ["agir", "Que ele desça até lá e tente trazer a criatura de volta com ele."],
      ["construir", "Que ele me ajude a apoiar um galho na beirada pra ela subir sozinha."],
      ["perseverar", "Que ele fique ali comigo, chamando baixinho até ela criar coragem pra sair."],
      ["explorar", "Que ele repare por onde ela tentou subir. Pode ter um jeito de ajudar que eu ainda não vi."]
    ]},
    { grupo: "parceria", titulo: "Do alto de um morro, você e seu parceiro veem o vale inteiro. Vocês têm a tarde livre. O que você ia gostar de ouvir dele?", opcoes: [
      ["explorar", "“Tá vendo aquele brilho perto das pedras? Vamos descobrir o que é?”"],
      ["brincar", "“Será que aqui tem eco? Ganha quem fizer o barulho mais esquisito.”"],
      ["acompanhar", "“Vamos ficar aqui mais um pouco? Eu gostei da vista.”"],
      ["agir", "“Olha, tão acenando pra gente lá embaixo! Vem comigo dar um oi?”"]
    ]},
    { grupo: "parceria", titulo: "Uma criatura enorme guarda a ponte. Quando você pisa na primeira tábua, ela rosna e você recua. O que gostaria que seu parceiro fizesse?", opcoes: [
      ["proteger", "Que ele fique entre mim e a criatura, pronto pra me defender se ela avançar."],
      ["perseverar", "Que ele tente ganhar a confiança dela aos poucos, mesmo que a gente precise voltar amanhã."],
      ["construir", "Que ele me ajude a improvisar uma jangada pra atravessar o rio por outro ponto."],
      ["expressar", "Que ele fale com ela por nós. Quero que ela saiba que a gente só quer passar."]
    ]},
    { grupo: "gosto", titulo: "Qual destas habilidades você ia adorar descobrir que seu parceiro tem?", opcoes: [
      ["voar", "Pegar uma corrente de ar e planar por cima das árvores."],
      ["agua", "Mergulhar até o fundo de um lago e nadar por entre as pedras."],
      ["terra", "Cavar um túnel por baixo de uma rocha enorme."],
      ["maquina", "Desmontar um aparelho e me mostrar pra que serve cada peça."]
    ]},
    { grupo: "gosto", titulo: "O que você ia querer fazer com seu parceiro já no dia seguinte?", opcoes: [
      ["arte", "Ver de perto o que ele anda criando, seja uma música, uma dança ou um desenho."],
      ["floresta", "Seguir pela mata com ele por uma trilha que só ele conhece."],
      ["luta", "Assistir ao treino daquele golpe que ele vive tentando acertar."],
      ["misterio", "Descobrir com ele de onde vem um sinal que aparece e some."]
    ]}
  ];

  const collator = new Intl.Collator("pt-BR", { sensitivity: "base", numeric: true });
  const modos = { geral: "Digimon e Appmon", digimon: "Só Digimon", appmon: "Só Appmon" };
  const familias = { digimon: "Digimon", appmon: "Appmon" };
  function familia(d) {
    return d.base === "appmon" || d.base === "appmon_registro" ? "appmon" : "digimon";
  }
  function participa(d, modo) {
    return Boolean(d) && (modo === "geral" || familia(d) === modo);
  }
  function vazio() {
    const guardados = Object.fromEntries(Object.keys(modos).map(m => [m, { pista: null, escolhido: null }]));
    return { versao: 2, modo: null, respostas: questoes.map(() => []), etapa: 0, completo: false, revisaoPendente: false, guardados };
  }
  function chavesValidas(q, lista) {
    if (!Array.isArray(lista)) return [];
    const possiveis = q.opcoes.map(([k]) => k);
    if (q.grupo === "gosto" && lista.includes("neutro")) return ["neutro"];
    return [...new Set(lista.filter(k => possiveis.includes(k)))].slice(0, 2);
  }
  function restaurar(raw, catalogo) {
    const estado = vazio();
    if (!raw || ![1, estado.versao].includes(raw.versao) || !Array.isArray(raw.respostas)) return estado;
    estado.respostas = questoes.map((q, i) => chavesValidas(q, raw.respostas[i]));
    if (Object.hasOwn(modos, raw.modo)) estado.modo = raw.modo;
    else if (estado.respostas.some(r => r.length)) estado.modo = "geral";
    const aberta = estado.respostas.findIndex(a => a.length === 0);
    const limite = aberta < 0 ? questoes.length - 1 : aberta;
    estado.etapa = Math.min(limite, Math.max(0, Number.isInteger(raw.etapa) ? raw.etapa : 0));
    estado.completo = raw.completo === true && aberta === -1;
    estado.revisaoPendente = raw.revisaoPendente === true && !estado.completo;
    if (estado.completo || raw.versao === 2) {
      const guardados = raw.versao === 1 ? { geral: raw } : raw.guardados;
      for (const modo of Object.keys(modos)) {
        for (const campo of ["escolhido", "pista"]) {
          const id = guardados?.[modo]?.[campo];
          if (id && catalogo.some(d => d.id === id && participa(d, modo))) estado.guardados[modo][campo] = id;
        }
      }
    }
    return estado;
  }
  function retomarCenas(raw, catalogo) {
    const estado = restaurar(raw, catalogo);
    const mudou = questoes.some((q, i) => q.grupo === "parceria" && estado.respostas[i].length);
    if (mudou) {
      estado.respostas = estado.respostas.map((r, i) => questoes[i].grupo === "parceria" ? [] : r);
      estado.etapa = estado.respostas.findIndex(r => !r.length);
      estado.completo = false;
      estado.revisaoPendente = true;
    }
    return estado;
  }
  function classificar(digimons, respostas) {
    const pontos = new Map(), gostos = new Map();
    for (const [i, q] of questoes.entries()) {
      const marcadas = chavesValidas(q, respostas[i]);
      const tabela = q.grupo === "gosto" ? gostos : pontos;
      const peso = q.grupo === "parceria" ? 2 : 1;
      for (const k of marcadas) if (k !== "neutro") tabela.set(k, (tabela.get(k) || 0) + peso / marcadas.length);
    }
    const pesos = [4, 3, 2];
    const tamanhoRespostas = Math.hypot(...pontos.values());
    const ordem = digimons.map(d => {
      const soma = d.sinais.reduce((s, k, i) => s + (pontos.get(k) || 0) * pesos[i], 0);
      const tamanhoFicha = Math.hypot(...pesos.slice(0, d.sinais.length));
      const afinidade = tamanhoRespostas ? soma / (tamanhoRespostas * tamanhoFicha) : 0;
      return { d, valor: Math.round(100000 * afinidade), gosto: d.afinidades.reduce((v, k) => v + (gostos.get(k) || 0), 0) };
    }).sort((a, b) => b.valor - a.valor || b.gosto - a.gosto || collator.compare(a.d.nome, b.d.nome));
    const niveis = [];
    for (const item of ordem) {
      const anterior = niveis.at(-1);
      if (anterior && item.valor === anterior[0].valor && item.gosto === anterior[0].gosto) anterior.push(item);
      else niveis.push([item]);
    }
    let posicao = 1;
    for (const [indice, nivel] of niveis.entries()) {
      for (const item of nivel) {
        item.posicao = posicao;
        item.nivel = indice + 1;
        item.empatados = nivel.length;
      }
      posicao += nivel.length;
    }
    return ordem;
  }
  function evidencias(d, respostas) {
    const achados = [];
    for (const [i, q] of questoes.entries()) {
      const conjunto = q.grupo === "gosto" ? d.afinidades : d.sinais;
      const marcadas = chavesValidas(q, respostas[i]);
      const op = q.opcoes.find(([k]) => marcadas.includes(k) && conjunto.includes(k));
      if (op) achados.push({ indice: i, grupo: q.grupo, chave: op[0], texto: op[1] });
    }
    return achados;
  }
  function resultados(catalogo, respostas, modo) {
    const gruposAtivos = modo === "geral" ? Object.keys(familias) : [modo];
    // Um mesmo conjunto de respostas sempre revela o mesmo representante de um empate.
    const assinatura = questoes.map((q, i) => chavesValidas(q, respostas[i]).sort().join(",")).join("|");
    let semente = 2166136261;
    for (const letra of assinatura) semente = Math.imul(semente ^ letra.charCodeAt(0), 16777619) >>> 0;
    return gruposAtivos.filter(grupo => Object.hasOwn(familias, grupo)).flatMap(grupo => {
      const ordem = classificar(catalogo.filter(d => familia(d) === grupo), respostas);
      if (!ordem.length) return [];
      const principal = ordem[semente % ordem[0].empatados];
      const alternativas = ordem.filter(item => item !== principal).slice(0, 3);
      return [{ grupo, ordem, principal, alternativas }];
    });
  }
  return { questoes, grupos, sinais, afinidades, modos, familias, familia, participa, vazio, restaurar, retomarCenas, classificar, evidencias, resultados };
})();
globalThis.DIGI_TESTE = DIGI_TESTE;
