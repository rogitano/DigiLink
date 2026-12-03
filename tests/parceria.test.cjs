const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
require("../assets/catalogo.js");
require("../assets/teste.js");
const catalogo = globalThis.DIGI_CATALOGO;
const teste = globalThis.DIGI_TESTE;
const respostas = teste.questoes.map(q => [q.opcoes[0][0]]);

test("as 228 formas têm identificadores, fontes e pistas válidas", () => {
  assert.equal(catalogo.length, 228);
  assert.equal(new Set(catalogo.map(d => d.id)).size, 228);
  assert.equal(new Set(catalogo.map(d => d.nome)).size, 228);
  const grupos = { reference: 0, documentado: 0, misto: 0, appmon: 0, appmon_registro: 0 };
  for (const d of catalogo) {
    grupos[d.base]++;
    assert.match(d.id, /^[a-z0-9-]+$/);
    assert.match(d.wiki, /^https:\/\/wikimon\.net\//);
    assert.ok(d.sinais.length >= 2 && d.sinais.length <= 3);
    assert.ok(d.sinais.every(k => Object.hasOwn(teste.sinais, k)));
    assert.ok(d.afinidades.every(k => Object.hasOwn(teste.afinidades, k)));
    assert.ok(d.perfil.length > 20);
  }
  assert.deepEqual(grupos, { reference: 141, documentado: 8, misto: 2, appmon: 75, appmon_registro: 2 });
});

test("cada uma das 228 formas pode alcançar o primeiro lugar pelas dez respostas", () => {
  const cobertas = new Set();
  const principais = new Set();
  const casos = fs.readFileSync(path.join(__dirname, "respostas-de-cobertura.txt"), "utf8").trim().split("\n");
  for (const linha of casos) {
    const alternativas = linha.split(" ");
    assert.equal(alternativas.length, teste.questoes.length);
    const respostasDoCaso = alternativas.map((letras, i) => {
      assert.match(letras, /^[A-E]{1,2}$/);
      return [...letras].map(letra => {
        if (letra === "E") {
          assert.equal(teste.questoes[i].grupo, "gosto");
          return "neutro";
        }
        return teste.questoes[i].opcoes[letra.charCodeAt(0) - 65][0];
      });
    });
    for (const item of teste.classificar(catalogo, respostasDoCaso)) {
      if (item.posicao === 1) cobertas.add(item.d.id);
    }
    for (const r of teste.resultados(catalogo, respostasDoCaso, "geral")) principais.add(r.principal.d.id);
  }
  assert.deepEqual(cobertas, new Set(catalogo.map(d => d.id)));
  assert.deepEqual(principais, cobertas);
});

test("o peso de uma pergunta é compartilhado por duas respostas, e gostos desempatam", () => {
  const opcoes = teste.questoes.map(() => []);
  opcoes[0] = ["explorar", "brincar"];
  opcoes[6] = ["explorar"];
  opcoes[8] = ["agua"];
  const registros = [
    { nome:"Alfa", id:"a", sinais:["explorar","brincar"], afinidades:["terra"] },
    { nome:"Beta", id:"b", sinais:["explorar","brincar"], afinidades:["agua"] }
  ];
  const ordem=teste.classificar(registros,opcoes);
  assert.deepEqual(ordem.map(r=>r.d.id),["b","a"]);
  assert.equal(ordem[0].valor,Math.round(100000*(4*2.5+3*.5)/(Math.hypot(2.5,.5)*5)));
  assert.deepEqual(teste.evidencias(registros[1],opcoes).map(e=>e.grupo),["gesto","parceria","gosto"]);
});

test("nomes empatados dividem a posição e uma preferência pessoal preserva a classificação", () => {
  const modelos = [
    { nome: "Beta", id: "b", sinais: ["explorar","brincar"], afinidades: ["agua"] },
    { nome: "Alfa", id: "a", sinais: ["explorar","brincar"], afinidades: ["agua"] },
    { nome: "Gama", id: "c", sinais: ["explorar","brincar"], afinidades: ["terra"] }
  ];
  const opcoes = teste.questoes.map(() => []);
  opcoes[0] = ["explorar"];
  opcoes[8] = ["agua"];
  const antes = teste.classificar(modelos, opcoes);
  assert.deepEqual(antes.map(r => [r.d.id,r.posicao,r.nivel,r.empatados]),[
    ["a",1,1,2],["b",1,1,2],["c",3,2,1]
  ]);
  const sessao = teste.restaurar({versao:1, respostas, etapa:9, completo:true, pista:"c", escolhido:"c"}, modelos);
  const ordem = teste.classificar(modelos, sessao.respostas);
  sessao.guardados.geral.pista = "a";
  assert.deepEqual(teste.classificar(modelos, sessao.respostas), ordem);
});

test("uma sessão interrompida retoma na primeira etapa disponível e descarta dados inválidos", () => {
  const dado={versao:1,respostas:[["explorar","inventado","explorar"]],etapa:350,completo:true,escolhido:"pteromon"};
  const s=teste.restaurar(dado,catalogo);
  assert.equal(s.etapa,1);
  assert.deepEqual(s.respostas[0],["explorar"]);
  assert.equal(s.completo,false);
  assert.equal(s.guardados.geral.escolhido,null);
  assert.equal(s.modo,"geral");
  assert.deepEqual(teste.restaurar(null,catalogo),teste.vazio());
});

test("a sessão antiga migra com as mesmas respostas e escolhas no modo geral", () => {
  const dado={versao:1,respostas,etapa:9,completo:true,pista:"pteromon",escolhido:"lunamon"};
  const s=teste.restaurar(dado,catalogo);
  assert.equal(s.modo,"geral");
  assert.equal(s.versao,2);
  assert.equal(s.completo,true);
  assert.equal(s.etapa,9);
  assert.deepEqual(s.respostas,respostas);
  assert.deepEqual(s.guardados.geral,{pista:"pteromon",escolhido:"lunamon"});
  assert.deepEqual(teste.restaurar(s,catalogo),s);
});

test("a revisão das cenas retoma apenas as respostas afetadas e guarda os parceiros escolhidos", () => {
  const anterior = teste.vazio();
  Object.assign(anterior, { modo: "appmon", completo: true, etapa: 9, respostas });
  anterior.guardados.geral.escolhido = "pteromon";
  anterior.guardados.appmon.escolhido = "appmon-gatchmon";
  const revisao = teste.retomarCenas(anterior, catalogo);
  assert.equal(revisao.etapa, 4);
  assert.equal(revisao.completo, false);
  assert.equal(revisao.revisaoPendente, true);
  assert.equal(revisao.modo, "appmon");
  assert.deepEqual(revisao.respostas, [...respostas.slice(0, 4), [], [], [], [], ...respostas.slice(8)]);
  assert.deepEqual(revisao.guardados, anterior.guardados);
  revisao.respostas[4] = ["proteger"];
  revisao.etapa = 5;
  assert.deepEqual(teste.restaurar(revisao, catalogo), revisao);

  const parcial = { versao: 1, respostas: respostas.slice(0, 3), etapa: 3 };
  assert.deepEqual(teste.retomarCenas(parcial, catalogo), teste.restaurar(parcial, catalogo));
  assert.deepEqual(teste.retomarCenas(null, catalogo), teste.vazio());
});

test("cada modo tem os mesmos resultados do respectivo grupo, com três alternativas elegíveis", () => {
  const invertidas=respostas.map(r => [...r].reverse());
  const geral=teste.resultados(catalogo,respostas,"geral");
  assert.deepEqual(geral.map(r=>r.grupo),["digimon","appmon"]);
  for (const grupo of geral) {
    const unico=teste.resultados(catalogo,invertidas,grupo.grupo);
    assert.deepEqual(unico,[grupo]);
    assert.equal(grupo.ordem.length,grupo.grupo==="appmon"?77:151);
    assert.equal(grupo.principal.posicao,1);
    assert.equal(grupo.alternativas.length,3);
    assert.deepEqual(grupo.alternativas,grupo.ordem.filter(r=>r.d.id!==grupo.principal.d.id).slice(0,3));
    assert.ok(grupo.ordem.every(item => teste.familia(item.d)===grupo.grupo));
  }
});

test("os modos guardam escolhas independentes e rejeitam parceiros de outro grupo", () => {
  const s=teste.vazio();
  assert.equal(s.modo,null);
  Object.assign(s,{respostas,modo:"appmon",completo:true,etapa:9});
  s.guardados.geral.escolhido="pteromon";
  s.guardados.digimon.escolhido="dorumon";
  s.guardados.appmon.escolhido="appmon-gatchmon";
  s.guardados.appmon.pista="agumon";
  const lido=teste.restaurar(s,catalogo);
  assert.equal(lido.guardados.appmon.pista,null);
  assert.deepEqual(Object.values(lido.guardados).map(v=>v.escolhido),["pteromon","dorumon","appmon-gatchmon"]);
});

test("o catálogo distingue portadores naturais, variantes e espécies homônimas", () => {
  const ids = new Set(catalogo.map(d => d.id));
  for (const id of ["dorumon","ryudamon","shoutmon","huckmon","appmon-hackmon","appmon-cardmon-appmon"]) assert.ok(ids.has(id), id);
  for (const id of ids) assert.doesNotMatch(id, /-x-antibody$|^dot-|^shoutmon-|^sistermon-|^appmon-(tapmon|flickmon|swipemon)/);
  assert.ok(catalogo.every(d => !d.alias));
  assert.equal(catalogo.filter(d => !d.arte && d.proposta).length, 8);
  assert.deepEqual(catalogo.filter(d => !d.arte && !d.proposta).map(d => d.id), ["appmon-gugumon","appmon-jumpplusmon"]);
});
