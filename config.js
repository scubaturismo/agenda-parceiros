// Configurações que a Scuba edita à mão.
window.CONFIG = {
  // URL do Apps Script publicado (termina em /exec). Vazio = modo demonstração.
  apiUrl: "https://script.google.com/macros/s/AKfycbyCD-54mAOXS7x-ii98VbFQsL_FiKL1vqQY_JYbO1BYII8-RLqiBhvfjK1Xjc7yTAh6/exec",

  mostrarValor: true,

  // Textos de cada produto (editar à vontade).
  produtos: {
    abrolhos: { nome: "Pernoite Abrolhos",         cor: "#0b6e99", resumo: "Noite a bordo no arquipélago de Abrolhos, com mergulhos e passeio." },
    parcel:   { nome: "Bate-volta Parcel",         cor: "#1a9c8c", resumo: "Saída de um dia para mergulho no Parcel das Paredes." },
    canoa:    { nome: "Canoa Havaiana",            cor: "#d9822b", resumo: "Pernoite em Abrolhos com remada de canoa havaiana." },
    imd:      { nome: "Expedição Tartaruga · IMD", cor: "#2f7d32", resumo: "Expedição de vários dias em Abrolhos com o IMD." },
    tamar:    { nome: "Tartaruga · Centro Tamar",  cor: "#5b8c2a", resumo: "Bate-volta para conhecer o trabalho com tartarugas, com o Centro Tamar." },
    coral:    { nome: "Coral Cidadã",              cor: "#c2477a", resumo: "Saída de ciência cidadã nos recifes do Parcel das Paredes." }
  },

  // Só para o modo demonstração: código do link (?p=...) → nome do parceiro.
  demoParceiros: { demo: "Parceiro Demonstração", agencia1: "Agência Exemplo" }
};
