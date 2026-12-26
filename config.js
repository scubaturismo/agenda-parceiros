// Configurações que a Scuba edita à mão.
window.CONFIG = {
  // URL do Apps Script publicado (termina em /exec). Vazio = modo demonstração.
  apiUrl: "https://script.google.com/macros/s/AKfycbz7VciqtjPFnoO7oLMotwcc5qKhHfc4EyZE4eqPPjWLIqfdr411Aj0RcNYbXVHCkatT/exec",

  mostrarValor: true,

  // Aparece no fim de cada ficha de passeio.
  contato: "WhatsApp de vendas da Scuba: (73) 98854-5222 · Instagram @scuba.turismo",

  // Textos de cada produto (editar à vontade).
  // A "ficha" aparece no botão "Sobre o passeio". Todas as partes são opcionais:
  //   embarque: texto · valores, inclui, opcionais, levar, avisos: listas de frases.
  produtos: {
    abrolhos: {
      nome: "Pernoite Abrolhos", cor: "#0b6e99",
      resumo: "Noite a bordo no arquipélago de Abrolhos, com mergulhos e passeio.",
      ficha: {
        sobre: "Vida a bordo no Parque Nacional Marinho dos Abrolhos: mergulho livre, mergulho com cilindro, naufrágios e desembarque nas ilhas para a trilha, entre recifes de corais, peixes, tartarugas, raias e aves marinhas.",
        embarque: "Saída de Caravelas (BA). Saídas de 2, 3 ou 4 dias.",
        valores: [
          "Não mergulhadores: 2 dias R$ 1.702 · 3 dias R$ 2.634 · 4 dias R$ 3.456",
          "Mergulhadores credenciados: 2 dias R$ 2.252 · 3 dias R$ 3.404 · 4 dias R$ 4.556 (mergulhos com guia Dive Master ou Instrutor autorizado pelo ICMBio, cilindro e lastro inclusos)"
        ],
        inclui: [
          "Ingresso do Parque Nacional Marinho dos Abrolhos",
          "Todas as refeições e bebidas não alcoólicas",
          "Roupa de cama e toalha",
          "Kit de mergulho livre (máscara, snorkel e nadadeiras)",
          "Condutores experientes o tempo todo"
        ],
        opcionais: [
          "Batismo (mergulho com cilindro acompanhado de Instrutor), com equipamento completo: R$ 300",
          "Aluguel de colete e regulador para credenciados: R$ 50 a peça",
          "Remada de canoa havaiana com instrutor: + R$ 400"
        ],
        avisos: ["Só 10 vagas por saída.", "Junho a novembro é temporada de baleias; no verão não prometer baleia."]
      }
    },
    parcel: {
      nome: "Bate-volta Parcel", cor: "#1a9c8c",
      resumo: "Saída de um dia para mergulho no Parcel das Paredes.",
      ficha: {
        sobre: "Um dia inteiro no Parcel das Paredes, um dos maiores complexos recifais do Brasil, bem pertinho da costa: mergulho livre nas piscinas naturais e, para quem quiser, mergulho com cilindro. Nas marés de Lua Cheia e Lua Nova aparecem as prainhas no meio do mar.",
        embarque: "Embarque entre 6h e 7h no Píer Jarbas Caetano, em Caravelas, ao lado da agência da Scuba, com estacionamento. Retorno às 16h.",
        valores: ["R$ 300 por pessoa", "Crianças menores de 10 anos pagam metade (R$ 150)"],
        inclui: [
          "Café da manhã, almoço, lanche da tarde e frutas",
          "Água mineral, suco e refrigerante",
          "Wi-Fi disponível",
          "Kit de mergulho livre (máscara, snorkel e nadadeiras)"
        ],
        opcionais: [
          "Batismo (1 mergulho com cilindro acompanhado de Instrutor, equipamento completo): + R$ 300",
          "Mergulho para credenciados (guia Dive Master ou Instrutor, cilindro e lastro): + R$ 200",
          "Aluguel de colete e regulador: R$ 50 a peça",
          "Imagens GoPro e imagens de drone",
          "Remada de canoa havaiana com instrutor: + R$ 400"
        ],
        avisos: ["As prainhas só aparecem em dia de Lua Cheia ou Nova: confira a lua antes de prometer."]
      }
    },
    canoa: {
      nome: "Canoa Havaiana", cor: "#d9822b",
      resumo: "Pernoite em Abrolhos com remada de canoa havaiana.",
      ficha: {
        sobre: "Remadas de canoa havaiana com instrutor em mar aberto no Parque Nacional Marinho dos Abrolhos, dormindo a bordo. A saída é só em Abrolhos: chegada no primeiro dia e os outros dias no arquipélago.",
        embarque: "Saída de Caravelas (BA) direto para Abrolhos. 3 dias e 2 noites a bordo (29 a 31/01); saídas com 3 noites sob consulta.",
        valores: [
          "R$ 3.639,90 por pessoa",
          "À vista (Pix ou dinheiro): R$ 3.275,91, com 10% de desconto",
          "3x de R$ 1.213,30 sem juros no cartão · de 4x a 12x com a taxa do cartão"
        ],
        inclui: [
          "Canoa havaiana e instrutor",
          "Ingresso do Parque Nacional Marinho dos Abrolhos",
          "Café da manhã, almoço, lanche da tarde e frutas",
          "Água mineral, suco e refrigerante",
          "Wi-Fi disponível",
          "Máscara de snorkel e nadadeira",
          "Roupa de cama e toalha"
        ],
        opcionais: ["Pacote opcional: mergulho com cilindro, imagens GoPro e imagens de drone"],
        avisos: ["Só 10 vagas.", "Também há remada na Barra de Caravelas para grupos de até 10 pessoas, com data e valor sob consulta."]
      }
    },
    imd: {
      nome: "Expedição Tartaruga · IMD", cor: "#2f7d32",
      resumo: "Expedição de vários dias em Abrolhos com o IMD.",
      ficha: {
        sobre: "Turismo científico a bordo com os pesquisadores do Projeto Chelonia mydas, do Instituto Marcos Daniel (IMD). O cliente acompanha de perto a captura e a biometria das tartarugas, faz mergulho livre nos recifes e desembarca em ilha no Parque Nacional Marinho dos Abrolhos.",
        embarque: "Saída de Caravelas (BA). 4 dias e 3 noites a bordo. Roteiro: 1º dia Recife de Areia (captura e biometria, snorkel); 2º dia navegação até Abrolhos, mergulho livre e ilha; 3º dia tartarugas com os pesquisadores, ilha e mergulho; 4º dia Abrolhos e retorno.",
        valores: [
          "R$ 4.464,90 por pessoa",
          "À vista (Pix ou dinheiro): R$ 4.018,41, com 10% de desconto",
          "3x de R$ 1.488,30 sem juros no cartão · de 4x a 12x com a taxa do cartão"
        ],
        inclui: [
          "3 noites a bordo e todas as refeições",
          "Acompanhamento científico e palestra com os pesquisadores",
          "Mergulho livre (snorkel) com máscara e nadadeira, e desembarque em ilha",
          "Remada de canoa havaiana com instrutor em Abrolhos",
          "Fotos dos procedimentos feitas pela equipe",
          "Seguro"
        ],
        opcionais: ["Pacote opcional: mergulho com cilindro, imagens GoPro e imagens de drone"],
        avisos: [
          "O cliente observa e aprende: quem manuseia os animais é só a equipe de pesquisa licenciada.",
          "Só 10 vagas. A saída é confirmada com 10 participantes. Vendas até 15/01."
        ]
      }
    },
    tamar: {
      nome: "Tartaruga · Centro Tamar", cor: "#5b8c2a",
      resumo: "Bate-volta para conhecer o trabalho com tartarugas, com o Centro Tamar.",
      ficha: {
        sobre: "Bate-volta para conhecer de perto o trabalho com tartarugas marinhas, em parceria com o Centro TAMAR.",
        valores: ["Bate-volta: R$ 400 por pessoa"],
        opcionais: ["Remada de canoa havaiana com instrutor: + R$ 400"],
        avisos: [
          "Local e horário de embarque e o que está incluso: em definição. Consulte a Scuba antes de vender.",
          "Não divulgue em redes sociais ainda: o texto de divulgação está aguardando aprovação do Centro TAMAR.",
          "Saída de pesquisa: 10 vagas, inclusive no bate-volta."
        ]
      }
    },
    coral: {
      nome: "Projeto Coral Ciência Cidadã", cor: "#c2477a",
      resumo: "Saída de ciência cidadã nos recifes do Parcel das Paredes.",
      ficha: {
        sobre: "Turismo científico no Recife da Pedra Grande, no Parcel das Paredes, com a equipe de pesquisa da Scuba. O cliente acompanha o monitoramento das colônias de coral, conhece o coral-cérebro (que só existe no Brasil) e o coral-de-fogo, faz o próprio registro do ponto fotográfico e mergulho livre nas piscinas naturais.",
        embarque: "Saída de Caravelas (BA). Há datas em bate-volta e em pernoite a bordo.",
        valores: ["Bate-volta: R$ 400 por pessoa", "Pernoite: valor sob consulta com a Scuba"],
        opcionais: ["Remada de canoa havaiana com instrutor: + R$ 400"],
        avisos: [
          "Os corais de Abrolhos sofrem com as ondas de calor no mar; acompanhar os corais mês a mês ajuda a entender quais resistem.",
          "Saída de pesquisa: 10 vagas, inclusive no bate-volta."
        ]
      }
    }
  }
};
