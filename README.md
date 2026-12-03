# DigiLink

Teste de fãs em português para descobrir um parceiro entre 151 Digimon no estágio Criança e 77 Appmon de grau Standard.

## Experimentar

Abra `index.html` no navegador ou rode `python3 -m http.server 8000` na raiz do projeto e abra `http://localhost:8000`. O site usa HTML, CSS e JavaScript e guarda as respostas no navegador do visitante. Os textos, a interface, as fontes tipográficas e o fotograma das cabines na praia acompanham o projeto. As miniaturas acompanham o site. As fichas com retrato oficial também carregam a arte do guia da espécie.

## Publicar no GitHub Pages

O ponto de entrada fica na raiz e todos os caminhos de arquivos locais são relativos. No repositório, abra **Settings → Pages → Build and deployment**, escolha **Deploy from a branch** e selecione **main** e **/(root)**. O arquivo `.nojekyll` acompanha a publicação.

[Documentação do GitHub Pages](https://docs.github.com/pt/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Como o resultado funciona

Nas quatro primeiras perguntas, a pessoa conta como age com os amigos da vida real. Nas quatro seguintes, imagina uma aventura com seu parceiro Digimon ou Appmon e escolhe o que gostaria que ele fizesse. Essas escolhas têm peso dois. Cada pergunta divide seu peso entre as opções marcadas. O cálculo usa a similaridade do cosseno entre o conjunto de respostas e as pistas de cada espécie, com pesos 4, 3 e 2. As duas perguntas finais, sobre habilidades e atividades com o parceiro, desempatam a ordem. Espécies com a mesma pontuação e os mesmos pontos de atividade ficam na mesma posição.

A pessoa escolhe entre Digimon e Appmon, só Digimon ou só Appmon. Cada grupo apresenta um parceiro de maior compatibilidade e três alternativas por ordem de pontuação. A explicação usa trechos das respostas e dos perfis. Quem muda de modo reaproveita as dez respostas e pode guardar um parceiro em cada modo. Espécies empatadas dividem o lugar. A combinação de respostas seleciona um representante entre os primeiros empatados de cada grupo. Todas as 228 formas podem chegar ao primeiro lugar pelas dez respostas, inclusive em empate. Os exemplos reproduzíveis de cobertura ficam em `tests/respostas-de-cobertura.txt`. O visitante pode comparar o ranking completo, reconhecer uma descrição ou guardar a escolha de parceiro. As duas escolhas pessoais aparecem separadamente da posição calculada. A página **Sobre** detalha a curadoria e as referências.

As perguntas e o cálculo ficam em [teste.js](assets/teste.js). Os 228 perfis e suas fontes ficam em [catalogo.js](assets/catalogo.js). Para conferir o catálogo e o cálculo, rode `node --test tests/parceria.test.cjs` com Node.js 20 ou posterior.

## Fontes e créditos

O recorte consultou a [categoria Criança da Wikimon](https://wikimon.net/Category:Child_Level) o [Appmon Zukan](https://digimon.net/appmon/) e a [Digimon Encyclopedia](https://digimon.net/reference/). As situações do questionário são autorais. A capa usa o fotograma das cabines escolhido para o projeto. A cena faz referência a [Digimon Adventure (1999), episódio 2](https://wikimon.net/Digimon_Adventure_-_Episode_02). A interpretação da parceria em Beatbreak se apoia na [entrevista do diretor](https://www.toei-anim.co.jp/tv/digimon_beatbreak/special/interview/03/). Barlow Condensed e DM Sans acompanham suas licenças na pasta [fontes](assets/fontes/).

A página `#perguntas` reúne as dez questões com todas as alternativas. Em `#imagens`, oito Digimon usam imagens de referência aprovadas, e dois Appmon estão identificados apenas nos dados do Appli Drive.
