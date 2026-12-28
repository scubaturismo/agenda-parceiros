/**
 * Agenda Scuba – Parceiros (backend)
 *
 * Roda dentro da conta Google da Scuba, ligado à planilha "Reservas Scuba".
 * - Lê as saídas direto do Google Agenda (que continua privado).
 * - Calcula vagas: lotação do barco − vagas já ocupadas pela Scuba − pré-reservas ativas.
 * - Recebe pré-reservas dos parceiros e grava na aba "Reservas".
 *
 * Na descrição de cada evento da agenda, linhas opcionais:
 *   Barco: Terra Matter        (sem essa linha, usa BARCO_PADRAO)
 *   Ocupadas: 8                (vagas vendidas por parceiros de fora, marcadas direto na agenda)
 *   Lotação: 12                (só se quiser fugir do padrão do barco nesta saída)
 *   Valor: R$ 850
 *   Acertado: R$ 1.620         (quanto os parceiros já repassaram das vagas "Ocupadas")
 */

const CONFIG = {
  // Planilha "Reservas Scuba" no Google Drive (o ID está no endereço dela).
  PLANILHA_ID: '1UJZ_syteXx7ZYz8kM2kusmlEaXRr4Z8GaT_NkmaOfr0',
  CALENDARIO: 'scuba.caravelas@gmail.com',
  MESES_A_FRENTE: 6,
  // Vagas de turistas por barco. Pernoite = limite de camas; bate-volta (mesmo dia) leva mais.
  BARCOS: {
    'Terra Matter': { pernoite: 10, bateVolta: 17 },
    'Nega do Leite': { pernoite: 20, bateVolta: 20 },
  },
  BARCO_PADRAO: 'Terra Matter',
  // Saídas de pesquisa levam pesquisadores a bordo: lotação fixa, mesmo no bate-volta.
  LOTACAO_PRODUTO: { tamar: 10, coral: 10 },
  EMAIL_AVISO: 'scuba.caravelas@gmail.com', // recebe um e-mail a cada pré-reserva ('' para desligar)
  // Ordem importa: o primeiro que bater vence.
  PRODUTOS: [
    ['canoa', ['canoa']],
    ['imd', ['imd', 'expedicao']],
    ['tamar', ['tamar', 'tartaruga']],
    ['coral', ['coral cidada', 'ciencia cidada']],
    ['abrolhos', ['abrolhos']],
    ['parcel', ['parcel']],
  ],
  IGNORAR: ['manutencao', 'pesca sub', 'yemanja', 'reuniao', 'fechado', 'privado'],
};

const ABA_RESERVAS = 'Reservas';
const CAB_RESERVAS = ['Criada em', 'ID saída', 'Data', 'Saída', 'Barco', 'Parceiro', 'Qtd', 'Clientes', 'Contato', 'Observação', 'Status', 'Opcionais', 'Pagamento', 'Valor total', 'Recebido Scuba'];
const STATUS_LIVRES = ['cancelada', 'cancelado', 'recusada'];
const STATUS_EDITAVEIS = ['pendente', 'confirmada', 'cancelada'];
// Quem agenda com "Scuba" no nome/empresa é vendedor da casa: o sinal já cai no Pix da Scuba.
// Os demais são parceiros: recebem do cliente e acertam com a Scuba depois.
const VENDEDOR_INTERNO = 'scuba';
// Preço dos opcionais por pessoa quando a descrição da saída não diz (null = sem preço definido).
// Só no Parcel criança menor de 10 anos paga meia; em Abrolhos e nos outros passeios é inteira.
const MEIA_CRIANCA = ['parcel'];
const PRECO_OPCIONAIS = { batismo: 300, credenciado: null, fotoSub: null, drone: null, canoa: 400 };
const DIAS_PASSADOS_CONTROLE = 90; // o controle mostra saídas passadas para acertar o que falta receber

// Opcionais que o parceiro marca na pré-reserva (chave enviada pelo site → texto na planilha).
const OPCIONAIS = [
  ['crianca', 'Criança menor de 10 anos (meia)'],
  ['batismo', 'Batismo'],
  ['credenciado', 'Mergulho credenciado'],
  ['fotoSub', 'Foto sub'],
  ['drone', 'Drone'],
  ['canoa', 'Canoa havaiana'],
];

/* ---------- Entrada HTTP ---------- */

function doGet(e) {
  try {
    const parceiro = parceiro_(e.parameter.nome);
    return json_({ ok: true, parceiro: parceiro.nome, atualizadoEm: new Date().toISOString(), saidas: saidas_(parceiro) });
  } catch (err) {
    return json_({ ok: false, erro: err.message });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const d = JSON.parse(e.postData.contents);
    // Área de controle da Scuba: lista completa (telefones incluídos), só com a chave.
    // Vem por POST para a chave não ficar no endereço.
    if (d.acao === 'controle') return json_(controle_(d.chave));
    if (d.acao === 'editar') { lock.waitLock(20000); return json_(editar_(d)); }
    const parceiro = parceiro_(d.nome);
    const clientes = (d.clientes || []).map(c => String(c).trim()).filter(Boolean).slice(0, 30);
    if (!clientes.length) throw new Error('Informe o nome de pelo menos um cliente.');
    const contato = String(d.contato || '').trim().slice(0, 80);
    if (!contato) throw new Error('Informe um telefone de contato.');

    lock.waitLock(20000);
    const saida = saidas_(parceiro).find(s => s.id === d.saidaId);
    if (!saida) throw new Error('Saída não encontrada ou não está mais aberta.');
    if (clientes.length > saida.vagasLivres) {
      throw new Error('Só restam ' + saida.vagasLivres + ' vaga(s) nesta saída.');
    }
    if (d.opcionais && !MEIA_CRIANCA.includes(saida.produto)) d.opcionais.crianca = 0;
    const opcionais = opcionaisTexto_(d.opcionais, clientes.length);
    // O valor sai da tabela da saída; vendedor da Scuba pode ajustar (desconto) e informar o sinal do Pix.
    const interno = interno_(parceiro.nome);
    const estimado = estimar_(saida.valor, saida.produto, d.opcionais, clientes.length).total;
    // Cortesia: só vendedor da Scuba marca; a vaga fica ocupada e o valor é zero.
    const cortesia = interno && d.cortesia === true;
    const valorTotal = cortesia ? 0 : interno && numero_(d.valorTotal) > 0 ? numero_(d.valorTotal) : estimado;
    const recebido = interno && !cortesia ? Math.min(numero_(d.recebido), valorTotal || Infinity) : 0;
    const pagamento = pagamentoTexto_(valorTotal, recebido, interno, cortesia);
    aba_(ABA_RESERVAS, CAB_RESERVAS).appendRow([
      new Date(), saida.id, saida.inicio, saida.titulo, saida.barco, texto_(parceiro.nome),
      clientes.length, texto_(clientes.join('\n')), texto_(contato), texto_(String(d.obs || '').trim().slice(0, 300)), 'pendente',
      texto_(opcionais), texto_(pagamento), valorTotal || '', recebido || '',
    ]);
    SpreadsheetApp.flush();
    avisar_(parceiro, saida, clientes, contato, d.obs, opcionais, pagamento + (valorTotal ? ' (total ' + reais_(valorTotal) + ')' : ''));
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, erro: err.message });
  } finally {
    lock.releaseLock();
  }
}

/* ---------- Regras ---------- */

function saidas_(parceiro, diasAtras) {
  const agora = new Date();
  if (diasAtras) agora.setDate(agora.getDate() - diasAtras);
  const ate = new Date(); ate.setMonth(ate.getMonth() + CONFIG.MESES_A_FRENTE);
  const eventos = CalendarApp.getCalendarById(CONFIG.CALENDARIO).getEvents(agora, ate);
  const reservas = reservas_();
  const tz = Session.getScriptTimeZone();
  const dia = d => Utilities.formatDate(d, tz, 'yyyy-MM-dd');

  return eventos.map(ev => {
    const titulo = ev.getTitle().trim();
    const t = semAcento_(titulo);
    if (CONFIG.IGNORAR.some(p => t.includes(p))) return null;
    const produto = (CONFIG.PRODUTOS.find(([, chaves]) => chaves.some(c => t.includes(c))) || [])[0];
    if (!produto) return null;

    const desc = ev.getDescription() || '';
    const barco = campo_(desc, 'barco') || CONFIG.BARCO_PADRAO;
    const ocupadasScuba = parseInt(campo_(desc, 'ocupadas'), 10) || 0;
    const fim = ev.isAllDayEvent() ? new Date(ev.getAllDayEndDate().getTime() - 864e5) : ev.getEndTime();
    const inicioDia = dia(ev.isAllDayEvent() ? ev.getAllDayStartDate() : ev.getStartTime());
    const vagasBarco = CONFIG.BARCOS[barco] || CONFIG.BARCOS[CONFIG.BARCO_PADRAO];
    const lotacao = parseInt(campo_(desc, 'lota[cç][aã]o'), 10) ||
      CONFIG.LOTACAO_PRODUTO[produto] ||
      (inicioDia === dia(fim) ? vagasBarco.bateVolta : vagasBarco.pernoite);
    const id = ev.getId() + '@' + dia(ev.getStartTime());

    const daSaida = reservas.filter(r => r.id === id && !STATUS_LIVRES.includes(r.status));
    const reservadas = daSaida.reduce((n, r) => n + r.qtd, 0);
    const base = {
      id,
      inicio: inicioDia,
      fim: dia(fim),
      produto,
      titulo,
      barco,
      lotacao,
      ocupadasScuba,
      vagasLivres: Math.max(0, lotacao - ocupadasScuba - reservadas),
      valor: campo_(desc, 'valor'),
    };
    // Parceiro vê só as próprias pré-reservas; a área de controle (parceiro null) vê todas.
    // "Acertado: R$ 1.620" = quanto os parceiros já repassaram das vagas marcadas na linha "Ocupadas".
    if (!parceiro) return Object.assign(base, { reservas: reservas.filter(r => r.id === id), acertado: campo_(desc, 'acertado') });
    return Object.assign(base, {
      minhasReservas: daSaida
        .filter(r => chaveNome_(r.parceiro) === parceiro.chave)
        .map(r => ({ qtd: r.qtd, clientes: r.clientes, status: r.status, criadaEm: r.criadaEm, opcionais: r.opcionais, pagamento: r.pagamento })),
    });
  }).filter(Boolean).sort((a, b) => a.inicio.localeCompare(b.inicio));
}

function reservas_() {
  const v = aba_(ABA_RESERVAS, CAB_RESERVAS).getDataRange().getValues();
  return v.map((r, i) => ({ r, linha: i + 1 })).slice(1).filter(x => x.r[1]).map(({ r, linha }) => ({
    linha,
    criadaEm: r[0] instanceof Date ? r[0].toISOString() : String(r[0]),
    id: String(r[1]),
    parceiro: String(r[5]),
    qtd: Number(r[6]) || 0,
    clientes: String(r[7]).split('\n').filter(Boolean),
    contato: String(r[8] || ''),
    obs: String(r[9] || ''),
    status: String(r[10] || 'pendente').trim().toLowerCase(),
    opcionais: String(r[11] || ''),
    pagamento: String(r[12] || ''),
    valorTotal: numero_(r[13]),
    recebido: numero_(r[14]),
    interno: interno_(r[5]),
    cortesia: /^cortesia/i.test(String(r[12] || '')),
  }));
}

function checarChave_(chave) {
  const certa = PropertiesService.getScriptProperties().getProperty('CHAVE_ADMIN');
  if (!certa) throw new Error('A chave da Scuba ainda não foi criada: rode a função criarChaveAdmin no Apps Script.');
  if (String(chave || '').trim() !== certa) {
    Utilities.sleep(1500); // atrasa quem tenta adivinhar
    throw new Error('Chave inválida.');
  }
}

/** Lista completa para a Scuba: saídas (inclusive as dos últimos meses) com todas as reservas e telefones. */
function controle_(chave) {
  checarChave_(chave);
  return {
    ok: true,
    controle: true,
    atualizadoEm: new Date().toISOString(),
    planilha: SpreadsheetApp.openById(CONFIG.PLANILHA_ID).getUrl(),
    precoOpcionais: PRECO_OPCIONAIS,
    saidas: saidas_(null, DIAS_PASSADOS_CONTROLE),
  };
}

/** A Scuba corrige uma reserva pelo controle: saída (data), nomes, telefone, vendedor, status, valores, opcionais, observação. */
function editar_(d) {
  checarChave_(d.chave);
  const a = aba_(ABA_RESERVAS, CAB_RESERVAS);
  const linha = parseInt(d.linha, 10);
  if (!(linha >= 2 && linha <= a.getLastRow())) throw new Error('Reserva não encontrada.');
  const r = a.getRange(linha, 1, 1, CAB_RESERVAS.length).getValues()[0];
  // Confere se a linha ainda é a mesma reserva (alguém pode ter apagado ou ordenado a planilha).
  if (String(r[1]) !== String(d.id) || String(r[7]).split('\n')[0] !== String(d.cliente || '')) {
    throw new Error('A planilha mudou desde que você abriu o controle. Atualize e tente de novo.');
  }
  const status = String(d.status || '').toLowerCase();
  if (!STATUS_EDITAVEIS.includes(status)) throw new Error('Status inválido.');
  const clientes = (Array.isArray(d.clientes) ? d.clientes : String(r[7]).split('\n'))
    .map(c => String(c).trim().slice(0, 80)).filter(Boolean).slice(0, 30);
  if (!clientes.length) throw new Error('A reserva precisa de pelo menos um nome.');
  const parceiro = String(d.parceiro != null ? d.parceiro : r[5]).trim().slice(0, 80);
  if (!parceiro) throw new Error('Diga quem vendeu.');
  const contato = String(d.contato != null ? d.contato : r[8]).trim().slice(0, 40);

  // Trocar de saída, aumentar o grupo ou reativar uma cancelada precisa de vaga livre.
  const saidaId = String(d.saidaId || r[1]);
  const mudouSaida = saidaId !== String(r[1]);
  const ativaAntes = !STATUS_LIVRES.includes(String(r[10]).trim().toLowerCase());
  const qtdAntes = Number(r[6]) || 0;
  let destino = null;
  if (mudouSaida || (status !== 'cancelada' && (clientes.length > qtdAntes || !ativaAntes))) {
    destino = saidas_(null, DIAS_PASSADOS_CONTROLE).find(s => s.id === saidaId);
    if (!destino) throw new Error('Essa saída não está mais na agenda.');
    const livres = destino.vagasLivres + (!mudouSaida && ativaAntes ? qtdAntes : 0);
    if (status !== 'cancelada' && clientes.length > livres) {
      throw new Error('Essa saída só tem ' + livres + ' vaga(s) para esta reserva.');
    }
  }
  const cortesia = d.cortesia === true;
  const valorTotal = cortesia ? 0 : numero_(d.valorTotal);
  const recebido = cortesia ? 0 : numero_(d.recebido);
  const nova = mudouSaida ? [destino.id, destino.inicio, destino.titulo, destino.barco] : [r[1], r[2], r[3], r[4]];
  a.getRange(linha, 2, 1, 14).setValues([nova.concat([
    texto_(parceiro), clientes.length, texto_(clientes.join('\n')), texto_(contato),
    texto_(String(d.obs || '').trim().slice(0, 500)), status,
    texto_(String(d.opcionais || '').trim().slice(0, 200)),
    texto_(pagamentoTexto_(valorTotal, recebido, interno_(parceiro), cortesia)),
    valorTotal || '', recebido || '',
  ])]);
  SpreadsheetApp.flush();
  return { ok: true };
}

function interno_(nome) {
  return semAcento_(String(nome || '')).includes(VENDEDOR_INTERNO);
}

/** "1.702", "4.464,90", 1201.2 → número. */
function numero_(v) {
  if (typeof v === 'number') return isFinite(v) && v > 0 ? Math.round(v * 100) / 100 : 0;
  let s = String(v || '').replace(/[^\d.,]/g, '');
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  else if (/\.\d{3}$/.test(s)) s = s.replace(/\./g, '');
  const n = parseFloat(s);
  return isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : 0;
}

/**
 * Valor da reserva a partir da linha "Valor:" da saída, ex.:
 *   "R$ 300 por pessoa · batismo + R$ 300 · mergulhador credenciado + R$ 200"
 *   "R$ 1.702 não mergulhador · R$ 2.252 mergulhador credenciado · batismo + R$ 300"
 */
function estimar_(valorTxt, produto, opc, qtd) {
  const t = semAcento_(String(valorTxt || ''));
  const preco = re => { const m = t.match(re); return m ? numero_(m[1]) : 0; };
  const base = preco(/r\$\s*([\d.,]+)/);
  const precos = Object.assign({}, PRECO_OPCIONAIS);
  precos.batismo = preco(/batismo\s*\+\s*r\$\s*([\d.,]+)/) || precos.batismo;
  const cred = preco(/credenciado\s*\+\s*r\$\s*([\d.,]+)/) || Math.max(0, preco(/r\$\s*([\d.,]+)\s*mergulhador credenciado/) - base);
  if (cred) precos.credenciado = cred;
  if (produto === 'canoa') precos.canoa = 0; // a remada já faz parte do pacote
  precos.crianca = MEIA_CRIANCA.includes(produto) ? -base / 2 : 0;
  let total = base * qtd;
  const semPreco = [];
  OPCIONAIS.forEach(([k, nome]) => {
    const n = Math.min(Math.max(parseInt((opc || {})[k], 10) || 0, 0), qtd);
    if (!n) return;
    if (precos[k] == null) semPreco.push(nome); else total += n * precos[k];
  });
  return { total: Math.round(total * 100) / 100, semPreco };
}

function opcionaisTexto_(o, max) {
  if (!o || typeof o !== 'object') return '';
  return OPCIONAIS.map(([k, nome]) => {
    const n = Math.min(Math.max(parseInt(o[k], 10) || 0, 0), max);
    return n ? nome + (n > 1 ? ' ×' + n : '') : '';
  }).filter(Boolean).join(' · ');
}

function reais_(n) {
  return 'R$ ' + n.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+,)/g, '.').replace(/,00$/, '');
}

/** Resumo legível para a coluna Pagamento (os números ficam nas colunas Valor total e Recebido Scuba). */
function pagamentoTexto_(total, recebido, interno, cortesia) {
  if (cortesia) return 'Cortesia (por conta da Scuba)';
  if (!recebido) return interno ? 'Não pagou' : 'Acerto com o parceiro';
  if (total && recebido >= total) return 'Pago integral · ' + reais_(recebido);
  return 'Sinal pago · ' + reais_(recebido) + (total ? ' · falta ' + reais_(total - recebido) : '');
}

/** Parceiro = nome informado na tela de entrada do site (ex.: "Ana (Agência Mar Azul)"). */
function parceiro_(nome) {
  const limpo = String(nome || '').replace(/\s+/g, ' ').trim().slice(0, 100);
  if (limpo.length < 2) throw new Error('Informe seu nome para acessar a agenda.');
  return { nome: limpo, chave: chaveNome_(limpo) };
}

/** Compara nomes sem diferenciar maiúsculas, acentos e espaços extras. */
function chaveNome_(s) {
  return semAcento_(String(s).replace(/\s+/g, ' ').trim());
}

function avisar_(parceiro, saida, clientes, contato, obs, opcionais, pagamento) {
  if (!CONFIG.EMAIL_AVISO) return;
  MailApp.sendEmail(CONFIG.EMAIL_AVISO,
    'Pré-reserva: ' + parceiro.nome + ' – ' + clientes.length + ' vaga(s) – ' + saida.titulo + ' ' + saida.inicio,
    'Parceiro: ' + parceiro.nome + '\nSaída: ' + saida.titulo + ' (' + saida.inicio + ')\nBarco: ' + saida.barco +
    '\nClientes:\n- ' + clientes.join('\n- ') + '\nContato: ' + contato +
    (opcionais ? '\nOpcionais: ' + opcionais : '') + (pagamento ? '\nPagamento: ' + pagamento : '') +
    (obs ? '\nObs.: ' + obs : '') +
    '\n\nVagas livres após esta pré-reserva: ' + (saida.vagasLivres - clientes.length) +
    '\nConfirme ou cancele na aba "Reservas" da planilha.');
}

/* ---------- Utilitários ---------- */

function aba_(nome, cabecalho) {
  const pl = SpreadsheetApp.openById(CONFIG.PLANILHA_ID);
  let a = pl.getSheetByName(nome);
  if (!a) {
    a = pl.insertSheet(nome);
    a.appendRow(cabecalho);
    a.setFrozenRows(1);
    a.getRange(1, 1, 1, cabecalho.length).setFontWeight('bold');
  } else if (a.getLastColumn() < cabecalho.length) {
    // Planilha antiga: acrescenta as colunas novas (Opcionais, Pagamento) no cabeçalho.
    a.getRange(1, 1, 1, cabecalho.length).setValues([cabecalho]).setFontWeight('bold');
  }
  return a;
}

/** Grava como texto puro: sem isso, um telefone como "+55 73..." vira fórmula e aparece #ERROR!. */
function texto_(s) {
  s = String(s);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function campo_(texto, nome) {
  const limpo = String(texto).replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '');
  const m = limpo.match(new RegExp('^\\s*' + nome + '\\s*:\\s*(.+)$', 'im'));
  return m ? m[1].trim() : null;
}

function semAcento_(s) {
  return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/**
 * Rode uma vez pelo editor: cria a chave da área de controle e mostra no Registro de execução.
 * Se já existir, só mostra a atual. Para trocar: Configurações do projeto → Propriedades do script → CHAVE_ADMIN.
 */
function criarChaveAdmin() {
  const props = PropertiesService.getScriptProperties();
  let chave = props.getProperty('CHAVE_ADMIN');
  if (!chave) {
    chave = Utilities.getUuid().replace(/-/g, '').slice(0, 12);
    props.setProperty('CHAVE_ADMIN', chave);
  }
  Logger.log('Chave da área de controle da Scuba: ' + chave);
}

/** Rode uma vez pelo editor para criar as abas e autorizar o acesso à agenda. */
function configurar() {
  aba_(ABA_RESERVAS, CAB_RESERVAS);
  Logger.log(saidas_(parceiro_('teste')).length + ' saídas abertas encontradas na agenda.');
}
