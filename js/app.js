/* =====================================================================
   Missão PMPR — organização de estudos, revisões, TAF e relatórios BI
   Tudo roda no próprio aparelho (offline). Os dados ficam salvos no
   navegador (localStorage). Use Configurações > Backup para levar os
   dados de um aparelho para outro.
   ===================================================================== */
'use strict';
(() => {
  const KEY = 'missao_pmpr_v1';
  const VERSION = '1.0.0';

  /* ---------------- utilidades ---------------- */
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-5);
  const z = n => String(n).padStart(2, '0');
  const ds = d => `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
  const pd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const today = () => ds(new Date());
  const addDays = (s, n) => { const d = pd(s); d.setDate(d.getDate() + n); return ds(d); };
  const diffDays = (a, b) => Math.round((pd(b) - pd(a)) / 86400000);
  const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const SEMANA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
  const fmtD = s => { const d = pd(s); return `${d.getDate()} ${MESES[d.getMonth()]}`; };
  const fmtDW = s => { const d = pd(s); return `${SEMANA[d.getDay()]}, ${d.getDate()} ${MESES[d.getMonth()]}`; };
  const fmtDFull = s => { const d = pd(s); return `${z(d.getDate())}/${z(d.getMonth() + 1)}/${d.getFullYear()}`; };
  const fmtMin = m => { m = Math.round(m || 0); if (m < 60) return `${m}min`; const h = Math.floor(m / 60), r = m % 60; return r ? `${h}h${z(r)}` : `${h}h`; };
  const fmtH = m => `${(m / 60).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}h`;
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
  const fmtN = n => Math.round(n).toLocaleString('pt-BR');
  const fmtTime = sec => { if (sec == null || sec === '' || isNaN(sec)) return '—'; sec = Math.round(sec); return sec < 60 ? `${sec}s` : `${Math.floor(sec / 60)}:${z(sec % 60)}`; };
  const parseTime = v => { v = String(v ?? '').trim().replace(',', '.'); if (!v) return null; if (v.includes(':')) { const [m, s] = v.split(':'); return (+m || 0) * 60 + (+s || 0); } const n = +v; return isNaN(n) ? null : n; };
  const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return isNaN(n) ? 0 : n; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------------- ícones ---------------- */
  const P = {
    home: '<path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
    pulse: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
    chart: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    check: '<path d="M5 12l5 5L20 7"/>',
    repeat: '<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    trash: '<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    play: '<path d="M7 4l13 8-13 8z" fill="currentColor"/>',
    pause: '<rect x="6" y="4" width="4" height="16" rx="1" fill="currentColor"/><rect x="14" y="4" width="4" height="16" rx="1" fill="currentColor"/>',
    stop: '<rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor"/>',
    download: '<path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M5 21h14"/>',
    upload: '<path d="M12 21V9"/><path d="M7 14l5-5 5 5"/><path d="M5 3h14"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    alert: '<path d="M12 3L2 20h20L12 3z"/><path d="M12 10v4"/><path d="M12 17h.01"/>',
    flame: '<path d="M12 22c4 0 7-3 7-7 0-5-5-7-5-12-3 2-6 5-6 9-1-1-2-2-2-4-1 2-1 4-1 7 0 4 3 7 7 7z"/>',
    cards: '<rect x="3" y="6" width="14" height="15" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v12"/>',
    video: '<rect x="2" y="5" width="15" height="14" rx="2"/><path d="M17 10l5-3v10l-5-3z"/>',
    law: '<path d="M12 3v18"/><path d="M7 21h10"/><path d="M5 7h14"/><path d="M5 7l-3 7a3 3 0 0 0 6 0z"/><path d="M19 7l-3 7a3 3 0 0 0 6 0z"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8M8 17h6"/>',
    questoes: '<path d="M10 6h11M10 12h11M10 18h11"/><path d="M3 6l1.5 1.5L7 5M3 12l1.5 1.5L7 11M3 18l1.5 1.5L7 17"/>',
    x: '<path d="M18 6L6 18M6 6l12 12"/>',
    chev: '<path d="M6 9l6 6 6-6"/>',
    trophy: '<path d="M8 21h8M12 17v4"/><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
    erros: '<path d="M6 2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H6z"/><path d="M9 2v20"/><path d="M13 8l4 4M17 8l-4 4"/>',
    flag: '<path d="M4 22V4"/><path d="M4 4h13l-2 4 2 4H4"/>',
    bulb: '<path d="M9 18h6M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7V16h8v-1.3A7 7 0 0 0 12 2z"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    printer: '<path d="M6 9V2h12v7"/><rect x="6" y="14" width="12" height="8"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/>',
    dumbbell: '<path d="M6 6v12M18 6v12M3 9v6M21 9v6M6 12h12"/>',
    phone: '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M12 18h.01"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-5M12 8h.01"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/>',
  };
  const ic = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ''}</svg>`;

  /* ---------------- tipos de estudo ---------------- */
  const TIPOS = {
    questoes: { nome: 'Questões', ic: 'questoes', cor: 'var(--s1)' },
    aula: { nome: 'Videoaula', ic: 'video', cor: 'var(--s2)' },
    lei: { nome: 'Lei seca / PDF', ic: 'law', cor: 'var(--s3)' },
    anki: { nome: 'Anki', ic: 'cards', cor: 'var(--s4)' },
    revisao: { nome: 'Revisão', ic: 'repeat', cor: 'var(--s5)' },
    discursiva: { nome: 'Discursiva', ic: 'file', cor: 'var(--s6)' },
  };
  const TEM_QUESTOES = ['questoes', 'revisao'];

  /* ---------------- matérias padrão (base: edital Soldado PMPR 2025; novo concurso: FGV — confira o novo edital) ---------------- */
  const mk = (nome, grupo, peso, topics) => ({ id: uid(), nome, grupo, peso, topics: topics.map(t => ({ id: uid(), nome: t, done: false })) });
  const defaultSubjects = () => [
    mk('Língua Portuguesa', 'gerais', 1, ['Interpretação e compreensão de texto', 'Tipologia e gêneros textuais', 'Ortografia e acentuação gráfica', 'Classes de palavras', 'Concordância verbal e nominal', 'Regência verbal e nominal', 'Crase', 'Pontuação', 'Colocação pronominal', 'Sintaxe: termos da oração', 'Período composto (coordenação e subordinação)', 'Semântica: sinônimos, antônimos e sentido']),
    mk('Raciocínio Matemático', 'gerais', 1, ['Operações com números reais', 'Frações e decimais', 'Razão e proporção', 'Regra de três simples e composta', 'Porcentagem', 'Juros simples e compostos', 'Equações e sistemas do 1º grau', 'Equação do 2º grau', 'Geometria plana (áreas e perímetros)', 'Lógica proposicional', 'Sequências e padrões', 'Análise combinatória e probabilidade']),
    mk('Geografia (Paraná e Brasil)', 'gerais', 1, ['Geografia do Paraná: relevo e planaltos', 'Clima, vegetação e hidrografia do PR', 'População e urbanização do PR', 'Economia do Paraná', 'Regiões e divisão política do Brasil', 'Questões ambientais e atualidades']),
    mk('História (Paraná e Brasil)', 'gerais', 1, ['Ocupação do território paranaense', 'Emancipação política do Paraná (1853)', 'Ciclos econômicos do Paraná', 'Brasil Colônia', 'Brasil Império', 'Brasil República']),
    mk('Noções de Informática', 'gerais', 1, ['Sistema operacional Windows', 'Editor de texto e planilhas', 'Internet, navegadores e e-mail', 'Segurança da informação (vírus, golpes, backup)', 'Redes e computação em nuvem']),
    mk('Direito Constitucional', 'especificos', 2, ['Princípios fundamentais (arts. 1º a 4º)', 'Direitos e deveres individuais e coletivos (art. 5º)', 'Direitos sociais e nacionalidade', 'Organização do Estado', 'Administração Pública (arts. 37 a 41)', 'Militares dos Estados (art. 42)', 'Segurança Pública (art. 144)']),
    mk('Direito Administrativo', 'especificos', 2, ['Princípios da Administração Pública', 'Poderes administrativos (poder de polícia)', 'Atos administrativos', 'Agentes públicos', 'Responsabilidade civil do Estado', 'Improbidade administrativa']),
    mk('Direito Penal', 'especificos', 2, ['Princípios e aplicação da lei penal', 'Fato típico, ilicitude e culpabilidade', 'Excludentes de ilicitude (legítima defesa etc.)', 'Tentativa, consumação e concurso de pessoas', 'Crimes contra a pessoa', 'Crimes contra o patrimônio', 'Crimes contra a Administração Pública']),
    mk('Direito Processual Penal', 'especificos', 2, ['Inquérito policial', 'Prisão em flagrante', 'Prisão preventiva e temporária', 'Provas e busca e apreensão', 'Ação penal']),
    mk('Direitos Humanos', 'especificos', 2, ['Conceito e características', 'Declaração Universal dos Direitos Humanos', 'Direitos humanos na Constituição', 'Uso progressivo da força']),
    mk('Legislação Especial', 'especificos', 2, ['Lei de Drogas (11.343/06)', 'Estatuto do Desarmamento (10.826/03)', 'Abuso de Autoridade (13.869/19)', 'Lei Maria da Penha (11.340/06)', 'ECA (8.069/90)', 'Crimes hediondos (8.072/90)', 'Crimes de trânsito (CTB)', 'Lei de Tortura (9.455/97)']),
    mk('Legislação PMPR', 'especificos', 2, ['Estatuto dos Policiais Militares do PR', 'Código/Regulamento disciplinar', 'Constituição do Estado do PR (segurança pública)', 'Hierarquia e disciplina militar']),
  ];

  const ETAPAS = [
    { g: 'Etapas do concurso', items: ['Ler o edital completo (conteúdo, TAF e exames)', 'Inscrição realizada e boleto pago', 'Prova objetiva', 'Prova discursiva', 'TAF / ECAFI (exame de capacidade física)', 'Exame de sanidade física (exames médicos)', 'Avaliação psicológica', 'Investigação social', 'Curso de formação de praças'] },
    { g: 'Preparação para o TAF', items: ['Tênis de corrida adequado', 'Simular o TAF completo cronometrado', 'Treinar a execução correta da barra (como o edital exige)', 'Treinar abdominal no ritmo de prova', 'Avaliação com educador físico'] },
    { g: 'Documentos (confira a lista do edital)', items: ['RG e CPF', 'Título de eleitor e quitação eleitoral', 'Certificado de reservista (homens)', 'Comprovante de escolaridade', 'CNH (se exigida no edital)', 'Certidões de antecedentes criminais', 'Comprovante de residência'] },
  ];

  const QUOTES = [
    'Disciplina é fazer o que precisa ser feito, mesmo quando não há vontade.',
    'A farda se conquista antes, na mesa de estudos e na pista de corrida.',
    'Uma questão a mais hoje é um concorrente a menos amanhã.',
    'Constância vence intensidade. Estude todos os dias.',
    'Erro registrado é ponto garantido na prova.',
    'Quem treina o TAF desde o início não perde a vaga no fim.',
    'A aprovação é a soma de dias comuns bem feitos.',
    'Revisar é o que transforma estudo em memória.',
    'Cansado? Descanse. Desistir não está no edital.',
    'Faça hoje o que o você aprovado agradeceria.',
    'Sem atalhos: teoria, questões, revisão. Repita.',
    'Seu concorrente está estudando agora. E você?',
    'Lei seca lida com atenção vale mais que resumo pronto.',
    'Pequenas metas diárias levam à grande meta: a nomeação.',
    'Foco no processo; o resultado é consequência.',
    'Hierarquia e disciplina começam na sua rotina.',
    'Cada quilômetro corrido é um passo rumo à farda.',
    'Mais questões, menos ansiedade.',
    'Você não precisa ser perfeito, precisa ser constante.',
    'O edital é o mapa. Siga-o.',
  ];

  const TAF_TESTS = [
    { k: 'barra', nome: 'Barra fixa', better: 'high' },
    { k: 'abdominal', nome: 'Abdominal', better: 'high' },
    { k: 'c300', nome: 'Corrida 300 m', better: 'low', time: true },
    { k: 'c2400', nome: 'Corrida 2.400 m', better: 'low', time: true },
  ];
  const TREINO_TIPOS = ['Corrida contínua', 'Corrida intervalada (tiros)', 'Barra fixa', 'Abdominal / core', 'Musculação', 'Funcional', 'Simulado de TAF', 'Mobilidade / alongamento', 'Outro'];

  /* ---------------- estado ---------------- */
  const defaults = () => ({
    v: 2,
    profile: { nome: '', dataProva: '', banca: 'FGV', sexo: 'M', metaQ: 30, metaMin: 180, metaAcerto: 80 },
    subjects: defaultSubjects(),
    logs: [], reviews: [], simulados: [], erros: [],
    taf: { metas: { barra: '', abdominal: '', c300: '', c2400: '' }, barraModo: 'rep', testes: [], treinos: [] },
    etapas: {},
    timer: { running: false, startedAt: 0, acc: 0, subjectId: '', tipo: 'questoes', mode: 'livre', alerted: false },
    ui: { biDays: 7, tafTest: 'c2400' },
    createdAt: today(),
  });

  function hydrate(raw) {
    const d = defaults();
    if (!raw || typeof raw !== 'object') return d;
    const s = Object.assign(d, raw);
    s.profile = Object.assign(defaults().profile, raw.profile || {});
    s.taf = Object.assign(defaults().taf, raw.taf || {});
    s.taf.metas = Object.assign(defaults().taf.metas, (raw.taf || {}).metas || {});
    s.timer = Object.assign(defaults().timer, raw.timer || {});
    s.ui = Object.assign(defaults().ui, raw.ui || {});
    ['logs', 'reviews', 'simulados', 'erros'].forEach(k => { if (!Array.isArray(s[k])) s[k] = []; });
    if (!Array.isArray(s.subjects) || !s.subjects.length) s.subjects = defaultSubjects();
    // v2: o novo concurso PMPR passou a ser FGV
    if ((+raw.v || 1) < 2 && String(s.profile.banca).trim().toUpperCase() === 'IBFC') s.profile.banca = 'FGV';
    s.v = 2;
    return s;
  }
  let S;
  try { S = hydrate(JSON.parse(localStorage.getItem(KEY))); } catch (e) { S = defaults(); }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Não foi possível salvar (memória cheia?)'); } };
  save();

  /* ---------------- cálculos ---------------- */
  const subjById = id => S.subjects.find(s => s.id === id);
  const subjName = id => (id === 'geral' ? 'Geral / várias' : (subjById(id) || {}).nome || 'Matéria removida');
  function agg(logs) {
    let q = 0, ac = 0, min = 0, cards = 0;
    for (const l of logs) { q += +l.q || 0; ac += +l.ac || 0; min += +l.min || 0; cards += +l.cards || 0; }
    return { q, ac, min, cards, acc: q ? ac / q : null, n: logs.length };
  }
  const logsBetween = (a, b) => S.logs.filter(l => l.date >= a && l.date <= b);
  const datesBetween = (a, b) => { const out = []; for (let d = a; d <= b; d = addDays(d, 1)) out.push(d); return out; };
  function streak() {
    const set = new Set(S.logs.map(l => l.date));
    let d = today(), n = 0;
    if (!set.has(d)) d = addDays(d, -1);
    while (set.has(d)) { n++; d = addDays(d, -1); }
    return n;
  }
  const pendingReviews = () => S.reviews.filter(r => !r.done && r.due <= today()).sort((a, b) => a.due.localeCompare(b.due));
  function subjStats(from, to) {
    const ls = from ? logsBetween(from, to) : S.logs;
    return S.subjects.map(s => {
      const mine = ls.filter(l => l.subjectId === s.id);
      return Object.assign({ s }, agg(mine));
    });
  }
  function suggest(n = 3) {
    const t = today(), from = addDays(t, -29);
    return S.subjects.map(s => {
      const ls = S.logs.filter(l => l.subjectId === s.id);
      const last = ls.reduce((m, l) => (l.date > m ? l.date : m), '');
      const since = last ? diffDays(last, t) : null;
      const a = agg(ls.filter(l => l.date >= from));
      const acc = a.acc == null ? 0.5 : a.acc;
      const score = (+s.peso || 1) * (Math.min(since == null ? 30 : since, 30) + 1) * (1.5 - acc);
      return { s, since, acc: a.acc, q: a.q, score };
    }).sort((a, b) => b.score - a.score).slice(0, n);
  }
  const weekStart = s => { const d = pd(s); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return ds(d); };
  const tafVal = (t, k) => { const v = t[k]; return v === '' || v == null ? null : +v; };
  function tafBest(k, list) {
    const def = TAF_TESTS.find(x => x.k === k);
    const vals = list.map(t => tafVal(t, k)).filter(v => v != null);
    if (!vals.length) return null;
    return def.better === 'high' ? Math.max(...vals) : Math.min(...vals);
  }
  const tafMeta = k => { const v = S.taf.metas[k]; return v === '' || v == null ? null : +v; };
  const tafFmt = (k, v) => {
    if (v == null) return '—';
    const def = TAF_TESTS.find(x => x.k === k);
    if (def.time) return fmtTime(v);
    if (k === 'barra' && S.taf.barraModo === 'seg') return `${v}s`;
    return `${v} rep`;
  };
  const tafOk = (k, v) => { const m = tafMeta(k); if (m == null || v == null) return null; const def = TAF_TESTS.find(x => x.k === k); return def.better === 'high' ? v >= m : v <= m; };

  /* ---------------- UI helpers ---------------- */
  function toast(msg) {
    document.querySelectorAll('.toast').forEach(t => t.remove());
    const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
    document.body.appendChild(t); setTimeout(() => t.remove(), 2600);
  }
  function closeSheet() { $('#sheetBd')?.remove(); $('#sheet')?.remove(); }
  function openSheet({ title, body, submit = 'Salvar', onSubmit, onMount }) {
    closeSheet();
    const bd = document.createElement('div'); bd.className = 'sheet-backdrop'; bd.id = 'sheetBd';
    const sh = document.createElement('form'); sh.className = 'sheet'; sh.id = 'sheet'; sh.autocomplete = 'off';
    sh.innerHTML = `<div class="grab"></div><div class="card-head"><h2>${title}</h2><button type="button" class="iconbtn" data-act="closeSheet" aria-label="Fechar">${ic('x')}</button></div>${body}${onSubmit ? `<button class="btn primary block" type="submit" style="margin-top:6px">${submit}</button>` : ''}`;
    bd.addEventListener('click', closeSheet);
    sh.addEventListener('submit', e => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(sh));
      if (onSubmit(data, sh) !== false) closeSheet();
    });
    document.body.append(bd, sh);
    if (onMount) onMount(sh);
  }
  const subjOptions = (sel, withGeral) => {
    const g = s => `<option value="${s.id}" ${s.id === sel ? 'selected' : ''}>${esc(s.nome)}</option>`;
    return (withGeral ? `<option value="geral" ${sel === 'geral' ? 'selected' : ''}>Geral / várias matérias</option>` : '') +
      `<optgroup label="Conhecimentos gerais">${S.subjects.filter(s => s.grupo !== 'especificos').map(g).join('')}</optgroup>` +
      `<optgroup label="Conhecimentos específicos">${S.subjects.filter(s => s.grupo === 'especificos').map(g).join('')}</optgroup>`;
  };
  function ring(frac, big, small, color = 'var(--accent)') {
    const r = 38, C = 2 * Math.PI * r, f = clamp(frac || 0, 0, 1);
    return `<div class="ring"><svg width="92" height="92" viewBox="0 0 92 92"><circle cx="46" cy="46" r="${r}" fill="none" style="stroke:var(--surface-3)" stroke-width="9"/><circle cx="46" cy="46" r="${r}" fill="none" style="stroke:${color}" stroke-width="9" stroke-linecap="round" stroke-dasharray="${(C * f).toFixed(1)} ${C.toFixed(1)}"/></svg><div class="ring-txt"><div>${big}<small>${small}</small></div></div></div>`;
  }
  function deltaHtml(cur, prev, { mode = 'rel', invert = false, unit = '' } = {}) {
    if (prev == null || cur == null) return '<span class="delta flat">— sem base de comparação</span>';
    let d, txt;
    if (mode === 'pp') { d = cur - prev; txt = `${d > 0 ? '+' : ''}${Math.round(d)} p.p.`; }
    else if (mode === 'abs') { d = cur - prev; txt = `${d > 0 ? '+' : ''}${fmtN(d)}${unit}`; }
    else { if (!prev) return cur ? '<span class="delta up">▲ novo</span>' : '<span class="delta flat">— 0</span>'; d = (cur - prev) / prev * 100; txt = `${d > 0 ? '+' : ''}${Math.round(d)}%`; }
    if (Math.abs(d) < 0.5) return `<span class="delta flat">● estável</span>`;
    const good = invert ? d < 0 : d > 0;
    return `<span class="delta ${good ? 'up' : 'down'}">${d > 0 ? '▲' : '▼'} ${txt}</span>`;
  }

  /* ---------------- gráficos (SVG, sem bibliotecas) ---------------- */
  const after = [];
  const niceMax = v => { if (!(v > 0)) return 1; const e = Math.pow(10, Math.floor(Math.log10(v))), f = v / e; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * e; };
  const fmtAxis = v => (v >= 1000 ? `${(v / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}k` : (Math.round(v * 10) / 10).toLocaleString('pt-BR'));
  const barPath = (x, y, w, h) => { const r = Math.min(4, w / 2, h); const yb = y + h; return `M${x},${yb}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${yb}Z`; };
  const emptyChart = (el, msg) => { el.innerHTML = `<div class="empty">${msg}</div>`; };

  function barChart(el, data, o = {}) {
    if (!el) return;
    if (!data.some(d => d.value > 0)) return emptyChart(el, o.empty || 'Sem registros no período.');
    const W = Math.max(el.clientWidth, 240), H = o.h || 190, pl = 36, pr = 8, pt = 12, pb = 24;
    const pw = W - pl - pr, ph = H - pt - pb, n = data.length;
    const max = niceMax(Math.max(...data.map(d => d.value || 0), o.target || 0, o.minMax || 4));
    const y = v => pt + ph - (v / max) * ph;
    const slot = pw / n, gap = Math.max(2, slot * 0.28), bw = Math.max(slot - gap, 2);
    const fy = o.fmtY || fmtAxis;
    let g = '';
    for (let i = 0; i <= 4; i++) { const v = (max * i) / 4, yy = y(v).toFixed(1); g += `<line class="${i ? 'grid-l' : 'base-l'}" x1="${pl}" x2="${W - pr}" y1="${yy}" y2="${yy}"/><text x="${pl - 6}" y="${+yy + 3.5}" text-anchor="end" class="num">${fy(v)}</text>`; }
    const tgt = o.target ? (() => { const ty = y(o.target).toFixed(1); return `<line class="target-l" x1="${pl}" x2="${W - pr}" y1="${ty}" y2="${ty}"/><text x="${W - pr}" y="${ty - 5}" text-anchor="end" class="halo" style="fill:var(--accent);font-weight:700">Meta</text>`; })() : '';
    const step = Math.max(1, Math.ceil(n / Math.floor(pw / 46)));
    data.forEach((d, i) => {
      const x = pl + i * slot + gap / 2, v = d.value || 0, h = (v / max) * ph;
      const tip = esc(d.tip || `${d.label}: ${v}`);
      g += `<rect class="hit" x="${(pl + i * slot).toFixed(1)}" y="${pt}" width="${slot.toFixed(1)}" height="${ph}" data-tip="${tip}"/>`;
      if (h > 0.5) g += `<path class="bar" d="${barPath(+x.toFixed(1), +y(v).toFixed(1), +bw.toFixed(1), +h.toFixed(1))}" style="fill:${o.color || 'var(--s1)'}" data-tip="${tip}"/>`;
      if (i % step === 0) g +=`<text x="${(x + bw / 2).toFixed(1)}" y="${H - 6}" text-anchor="middle">${esc(d.label)}</text>`;
    });
    el.innerHTML = `<svg width="${W}" height="${H}" role="img" aria-label="${esc(o.aria || 'Gráfico de barras')}">${g}${tgt}</svg>`;
  }

  function lineChart(el, data, o = {}) {
    if (!el) return;
    const pts = data.map((d, i) => ({ ...d, i })).filter(d => d.value != null && !isNaN(d.value));
    if (!pts.length) return emptyChart(el, o.empty || 'Sem registros no período.');
    const W = Math.max(el.clientWidth, 240), H = o.h || 190, pl = 42, pr = 12, pt = 14, pb = 24;
    const pw = W - pl - pr, ph = H - pt - pb, n = data.length;
    const vals = pts.map(p => p.value).concat(o.target != null ? [o.target] : []);
    let lo = o.yMin != null ? o.yMin : Math.min(...vals), hi = o.yMax != null ? o.yMax : Math.max(...vals);
    const span = hi - lo || Math.abs(hi) * 0.2 || 1;
    if (o.yMin == null) lo = Math.max(0, lo - span * 0.2);
    if (o.yMax == null) hi = hi + span * 0.2;
    const x = i => pl + (n === 1 ? pw / 2 : (i * pw) / (n - 1));
    const y = v => pt + ph - ((v - lo) / (hi - lo)) * ph;
    const fy = o.fmtY || fmtAxis;
    let g = '';
    for (let i = 0; i <= 4; i++) { const v = lo + ((hi - lo) * i) / 4, yy = y(v).toFixed(1); g += `<line class="${i ? 'grid-l' : 'base-l'}" x1="${pl}" x2="${W - pr}" y1="${yy}" y2="${yy}"/><text x="${pl - 6}" y="${+yy + 3.5}" text-anchor="end" class="num">${fy(v)}</text>`; }
    if (o.target != null) { const ty = y(o.target).toFixed(1); g += `<line class="target-l" x1="${pl}" x2="${W - pr}" y1="${ty}" y2="${ty}"/><text x="${W - pr}" y="${ty - 5}" text-anchor="end" class="halo" style="fill:var(--accent);font-weight:700">${esc(o.targetLabel || 'Meta')}</text>`; }
    const step = Math.max(1, Math.ceil(n / Math.floor(pw / 52)));
    data.forEach((d, i) => { if (i % step === 0) g += `<text x="${x(i).toFixed(1)}" y="${H - 6}" text-anchor="middle">${esc(d.label)}</text>`; });
    const color = o.color || 'var(--s1)';
    if (pts.length > 1) g += `<path d="${pts.map((p, k) => `${k ? 'L' : 'M'}${x(p.i).toFixed(1)},${y(p.value).toFixed(1)}`).join('')}" fill="none" style="stroke:${color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
    pts.forEach(p => {
      const cx = x(p.i).toFixed(1), cy = y(p.value).toFixed(1), tip = esc(p.tip || `${p.label}: ${fy(p.value)}`);
      g += `<circle cx="${cx}" cy="${cy}" r="4.5" style="fill:${color};stroke:var(--surface)" stroke-width="2"/><circle class="hit" cx="${cx}" cy="${cy}" r="14" data-tip="${tip}"/>`;
    });
    el.innerHTML = `<svg width="${W}" height="${H}" role="img" aria-label="${esc(o.aria || 'Gráfico de linha')}">${g}</svg>`;
  }

  function donut(el, items, center, centerSub) {
    if (!el) return;
    const total = items.reduce((a, b) => a + b.value, 0);
    if (!total) return emptyChart(el, 'Sem tempo registrado no período.');
    const size = 168, c = size / 2, r = 62, sw = 24, C = 2 * Math.PI * r;
    const used = items.filter(i => i.value > 0), gap = used.length > 1 ? 2.5 : 0;
    let off = 0, segs = '';
    used.forEach(it => {
      const len = (it.value / total) * C;
      segs += `<circle cx="${c}" cy="${c}" r="${r}" fill="none" style="stroke:${it.color};cursor:pointer" stroke-width="${sw}" stroke-dasharray="${Math.max(len - gap, 0.5).toFixed(2)} ${C.toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}" transform="rotate(-90 ${c} ${c})" data-tip="${esc(it.tip)}"/>`;
      off += len;
    });
    const legend = items.map(it => `<span><i class="dot" style="background:${it.color}"></i>${esc(it.label)} <b class="num">${it.value ? pct(it.value, total) + '%' : '—'}</b></span>`).join('');
    el.innerHTML = `<div style="display:flex;align-items:center;gap:20px;flex-wrap:wrap;justify-content:center">
      <svg width="${size}" height="${size}" role="img" aria-label="Distribuição do tempo por tipo de estudo"><circle cx="${c}" cy="${c}" r="${r}" fill="none" style="stroke:var(--surface-2)" stroke-width="${sw}"/>${segs}
      <text x="${c}" y="${c + 2}" text-anchor="middle" style="fill:var(--ink);font-size:22px;font-weight:800">${esc(center)}</text>
      <text x="${c}" y="${c + 20}" text-anchor="middle">${esc(centerSub)}</text></svg>
      <div class="legend" style="flex-direction:column;margin:0;gap:9px">${legend}</div></div>`;
  }

  const HEAT = ['#16325a', '#1b4f8f', '#2370cd', '#338ced', '#84b9f3'];
  function heatmap(from, to) {
    const meta = +S.profile.metaMin || 180;
    const by = {};
    logsBetween(from, to).forEach(l => { by[l.date] = by[l.date] || { min: 0, q: 0 }; by[l.date].min += +l.min || 0; by[l.date].q += +l.q || 0; });
    let h = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map(d => `<div class="hd">${d}</div>`).join('');
    for (let i = 0; i < pd(from).getDay(); i++) h += '<div class="hc out"></div>';
    const t = today();
    datesBetween(from, to).forEach(d => {
      const v = by[d] || { min: 0, q: 0 };
      let bg = '';
      if (v.min > 0 || v.q > 0) { const r = v.min / meta; bg = HEAT[r < 0.25 ? 0 : r < 0.5 ? 1 : r < 0.75 ? 2 : r < 1 ? 3 : 4]; }
      h += `<div class="hc ${d === t ? 'today' : ''}" style="${bg ? 'background:' + bg : ''}" data-tip="${esc(`${fmtDW(d)}\n${fmtMin(v.min)} de estudo · ${v.q} questões`)}"></div>`;
    });
    return `<div class="heat">${h}</div><div class="heat-scale">Menos <i style="background:var(--surface-2)"></i>${HEAT.map(c => `<i style="background:${c}"></i>`).join('')} Meta batida</div>`;
  }

  /* tooltip (mouse e toque) */
  const tipEl = $('#tip');
  let tipTimer;
  function showTip(el, x, y) {
    tipEl.textContent = el.getAttribute('data-tip');
    tipEl.classList.remove('hidden');
    const r = tipEl.getBoundingClientRect();
    let L = x + 14, T = y - r.height - 12;
    if (L + r.width > innerWidth - 8) L = x - r.width - 14;
    if (L < 8) L = 8;
    if (T < 8) T = y + 18;
    tipEl.style.left = `${L}px`; tipEl.style.top = `${T}px`;
  }
  const hideTip = () => tipEl.classList.add('hidden');
  document.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const el = e.target.closest && e.target.closest('[data-tip]');
    el ? showTip(el, e.clientX, e.clientY) : hideTip();
  });
  document.addEventListener('click', e => {
    const el = e.target.closest && e.target.closest('[data-tip]');
    if (el) { showTip(el, e.clientX, e.clientY); clearTimeout(tipTimer); tipTimer = setTimeout(hideTip, 2600); }
  }, true);
  window.addEventListener('scroll', hideTip, { passive: true });

  /* ---------------- cronômetro ---------------- */
  const elapsed = () => S.timer.acc + (S.timer.running ? Date.now() - S.timer.startedAt : 0);
  const fmtClock = ms => { const s = Math.floor(ms / 1000); return `${z(Math.floor(s / 3600))}:${z(Math.floor((s % 3600) / 60))}:${z(s % 60)}`; };
  function startTimer() { const T = S.timer; if (T.running) return; if (!T.subjectId) T.subjectId = S.subjects[0]?.id || ''; T.running = true; T.startedAt = Date.now(); save(); }
  function pauseTimer() { const T = S.timer; if (!T.running) return; T.acc += Date.now() - T.startedAt; T.running = false; save(); }
  function resetTimer() { Object.assign(S.timer, { running: false, startedAt: 0, acc: 0, alerted: false }); save(); }
  function beep() {
    try {
      const A = new (window.AudioContext || window.webkitAudioContext)();
      [0, 0.35, 0.7].forEach(t => { const o = A.createOscillator(), g = A.createGain(); o.frequency.value = 880; o.connect(g); g.connect(A.destination); g.gain.setValueAtTime(0.25, A.currentTime + t); g.gain.exponentialRampToValueAtTime(0.001, A.currentTime + t + 0.3); o.start(A.currentTime + t); o.stop(A.currentTime + t + 0.3); });
    } catch (e) { /* sem som */ }
    if (navigator.vibrate) navigator.vibrate([300, 150, 300, 150, 300]);
  }
  function tick() {
    const T = S.timer, el = elapsed();
    const disp = $('#timerDisplay'); if (disp) disp.textContent = fmtClock(el);
    const f = $('#timerFloat'), show = (T.running || T.acc > 0) && route !== 'estudar';
    f.classList.toggle('hidden', !show);
    if (show) f.innerHTML = `${ic(T.running ? 'clock' : 'pause')}<span>${fmtClock(el)}</span>`;
    if (T.running && T.mode !== 'livre' && !T.alerted && el >= (+T.mode) * 60000) {
      T.alerted = true; pauseTimer(); beep(); toast('⏰ Pomodoro concluído! Faça uma pausa de 5 minutos.');
      if (route === 'estudar') render();
    }
  }
  setInterval(tick, 1000);

  /* ---------------- formulários ---------------- */
  function openLogForm(pf = {}) {
    const p = Object.assign({ tipo: 'questoes', date: today(), subjectId: S.timer.subjectId || S.subjects[0]?.id }, Object.fromEntries(Object.entries(pf).filter(([, v]) => v !== undefined && v !== '')));
    const body = `
      <div class="field"><label>Tipo de estudo</label><div class="pill-select">${Object.entries(TIPOS).map(([k, t]) => `<label><input type="radio" name="tipo" value="${k}" ${k === p.tipo ? 'checked' : ''}><span>${ic(t.ic)}${t.nome}</span></label>`).join('')}</div></div>
      <div class="row"><div class="field"><label>Data</label><input class="input" type="date" name="date" value="${p.date}" required></div>
      <div class="field"><label>Tempo (minutos)</label><input class="input" type="number" name="min" min="0" max="1440" inputmode="numeric" value="${p.min ?? ''}" placeholder="ex.: 50"></div></div>
      <div class="field"><label>Matéria</label><select class="input" name="subjectId" required>${subjOptions(p.subjectId, true)}</select></div>
      <div class="field"><label>Assunto</label><input class="input" name="assunto" list="dlTopics" value="${esc(p.assunto || '')}" placeholder="Escolha da lista ou digite"><datalist id="dlTopics"></datalist></div>
      <div class="row f-q"><div class="field"><label>Questões feitas</label><input class="input" type="number" name="q" min="0" inputmode="numeric" placeholder="0"></div>
      <div class="field"><label>Acertos</label><input class="input" type="number" name="ac" min="0" inputmode="numeric" placeholder="0"></div></div>
      <div class="field f-q"><label>Banca / filtro usado no Gran</label><input class="input" name="banca" value="${esc(p.banca ?? S.profile.banca)}"></div>
      <div class="field f-anki"><label>Cards revisados no Anki</label><input class="input" type="number" name="cards" min="0" inputmode="numeric" placeholder="0"></div>
      <div class="field"><label>Observações (opcional)</label><textarea class="input" name="obs" placeholder="Ex.: confundi regência de 'assistir'"></textarea></div>
      <label class="check f-rev" style="margin-bottom:14px"><input type="checkbox" name="agendar" ${p.reviewId ? '' : 'checked'}> Agendar revisões automáticas (24h, 7 e 30 dias)</label>`;
    openSheet({
      title: p.reviewId ? 'Registrar revisão' : 'Registrar estudo', body, submit: 'Salvar estudo',
      onMount(sh) {
        const sync = () => {
          const tipo = sh.querySelector('[name=tipo]:checked').value;
          sh.querySelectorAll('.f-q').forEach(e => e.classList.toggle('hidden', !TEM_QUESTOES.includes(tipo)));
          sh.querySelectorAll('.f-anki').forEach(e => e.classList.toggle('hidden', tipo !== 'anki'));
          sh.querySelectorAll('.f-rev').forEach(e => e.classList.toggle('hidden', tipo === 'anki' || tipo === 'revisao'));
          const s = subjById(sh.subjectId.value);
          $('#dlTopics', sh).innerHTML = s ? s.topics.map(t => `<option value="${esc(t.nome)}">`).join('') : '';
        };
        sh.addEventListener('change', sync); sync();
      },
      onSubmit(d) {
        const q = Math.round(num(d.q)), ac = Math.round(num(d.ac)), min = Math.round(num(d.min)), cards = Math.round(num(d.cards));
        const comQ = TEM_QUESTOES.includes(d.tipo);
        if (comQ && ac > q) { toast('Acertos não podem ser maiores que questões.'); return false; }
        if (!min && !(comQ && q) && !(d.tipo === 'anki' && cards)) { toast('Informe o tempo, as questões ou os cards.'); return false; }
        const log = { id: uid(), date: d.date, tipo: d.tipo, subjectId: d.subjectId, assunto: (d.assunto || '').trim(), q: comQ ? q : 0, ac: comQ ? ac : 0, min, cards: d.tipo === 'anki' ? cards : 0, banca: comQ ? (d.banca || '').trim() : '', obs: (d.obs || '').trim(), ts: Date.now() };
        S.logs.push(log);
        if (d.agendar && !['anki', 'revisao'].includes(d.tipo) && d.subjectId !== 'geral') {
          const assunto = log.assunto || 'Conteúdo geral';
          [1, 7, 30].forEach((n, i) => {
            const due = addDays(log.date, n);
            if (!S.reviews.some(r => !r.done && r.subjectId === log.subjectId && r.assunto === assunto && r.due === due))
              S.reviews.push({ id: uid(), subjectId: log.subjectId, assunto, due, stage: i + 1, done: false });
          });
        }
        if (p.reviewId) { const r = S.reviews.find(x => x.id === p.reviewId); if (r) { r.done = true; r.doneAt = today(); } }
        if (p.fromTimer) resetTimer();
        save(); render();
        toast(comQ && q ? `Salvo! ${pct(ac, q)}% de acerto 💪` : 'Estudo registrado! 💪');
      },
    });
  }

  function openTafTestForm() {
    const body = `
      <div class="field"><label>Data</label><input class="input" type="date" name="date" value="${today()}" required></div>
      <div class="row"><div class="field"><label>Barra fixa (${S.taf.barraModo === 'seg' ? 'segundos' : 'repetições'})</label><input class="input" type="number" name="barra" min="0" inputmode="numeric"></div>
      <div class="field"><label>Abdominal (repetições)</label><input class="input" type="number" name="abdominal" min="0" inputmode="numeric"></div></div>
      <div class="row"><div class="field"><label>Corrida 300 m (seg ou m:ss)</label><input class="input" name="c300" placeholder="ex.: 52 ou 0:52" inputmode="decimal"></div>
      <div class="field"><label>Corrida 2.400 m (m:ss)</label><input class="input" name="c2400" placeholder="ex.: 11:30" inputmode="decimal"></div></div>
      <div class="field"><label>Peso corporal (kg, opcional)</label><input class="input" name="peso" inputmode="decimal" placeholder="ex.: 78,5"></div>
      <div class="field"><label>Observações</label><textarea class="input" name="obs" placeholder="Como se sentiu, clima, local..."></textarea></div>
      <p class="hint" style="color:var(--ink-2);font-size:12.5px;margin-top:-4px">Preencha só os testes que você fez. Dica: faça o simulado completo a cada 2–3 semanas.</p>`;
    openSheet({
      title: 'Registrar teste de TAF', body, submit: 'Salvar teste',
      onSubmit(d) {
        const t = { id: uid(), date: d.date, barra: d.barra === '' ? '' : Math.round(num(d.barra)), abdominal: d.abdominal === '' ? '' : Math.round(num(d.abdominal)), c300: parseTime(d.c300) ?? '', c2400: parseTime(d.c2400) ?? '', peso: d.peso ? num(d.peso) : '', obs: (d.obs || '').trim() };
        if ([t.barra, t.abdominal, t.c300, t.c2400].every(v => v === '')) { toast('Preencha pelo menos um teste.'); return false; }
        S.taf.testes.push(t); save(); render(); toast('Teste de TAF salvo! 🏃');
      },
    });
  }
  function openTreinoForm() {
    const body = `
      <div class="row"><div class="field"><label>Data</label><input class="input" type="date" name="date" value="${today()}" required></div>
      <div class="field"><label>Duração (min)</label><input class="input" type="number" name="min" min="0" inputmode="numeric" required placeholder="ex.: 45"></div></div>
      <div class="field"><label>Tipo de treino</label><select class="input" name="tipo">${TREINO_TIPOS.map(t => `<option>${t}</option>`).join('')}</select></div>
      <div class="row"><div class="field"><label>Distância (km, opcional)</label><input class="input" name="km" inputmode="decimal" placeholder="ex.: 5"></div>
      <div class="field"><label>Intensidade (1–10)</label><select class="input" name="rpe">${[...Array(10)].map((_, i) => `<option ${i === 5 ? 'selected' : ''}>${i + 1}</option>`).join('')}</select></div></div>
      <div class="field"><label>O que fez</label><textarea class="input" name="desc" placeholder="Ex.: 8 tiros de 300 m, descanso 2 min / 5x5 barra"></textarea></div>`;
    openSheet({
      title: 'Registrar treino', body, submit: 'Salvar treino',
      onSubmit(d) {
        S.taf.treinos.push({ id: uid(), date: d.date, tipo: d.tipo, min: Math.round(num(d.min)), km: d.km ? num(d.km) : '', rpe: +d.rpe, desc: (d.desc || '').trim() });
        save(); render(); toast('Treino registrado! 🔥');
      },
    });
  }
  function openTafMetas() {
    const m = S.taf.metas;
    const body = `
      <div class="banner" style="margin-bottom:14px">${ic('info')}<div>Use os índices mínimos do <b>edital</b> para o seu sexo (e idade, se houver). As metas aparecem como linha tracejada nos gráficos.</div></div>
      <div class="field"><label>Como a barra é avaliada no seu edital?</label><select class="input" name="barraModo"><option value="rep" ${S.taf.barraModo === 'rep' ? 'selected' : ''}>Repetições (dinâmica)</option><option value="seg" ${S.taf.barraModo === 'seg' ? 'selected' : ''}>Segundos (isometria / sustentação)</option></select></div>
      <div class="row"><div class="field"><label>Meta barra</label><input class="input" name="barra" inputmode="numeric" value="${m.barra}"></div>
      <div class="field"><label>Meta abdominal (rep)</label><input class="input" name="abdominal" inputmode="numeric" value="${m.abdominal}"></div></div>
      <div class="row"><div class="field"><label>Meta 300 m (tempo máx.)</label><input class="input" name="c300" placeholder="ex.: 0:55" value="${m.c300 !== '' ? fmtTime(m.c300) : ''}"></div>
      <div class="field"><label>Meta 2.400 m (tempo máx.)</label><input class="input" name="c2400" placeholder="ex.: 12:00" value="${m.c2400 !== '' ? fmtTime(m.c2400) : ''}"></div></div>`;
    openSheet({
      title: 'Metas do TAF', body,
      onSubmit(d) {
        S.taf.barraModo = d.barraModo;
        S.taf.metas = { barra: d.barra === '' ? '' : num(d.barra), abdominal: d.abdominal === '' ? '' : num(d.abdominal), c300: parseTime(d.c300) ?? '', c2400: parseTime(d.c2400) ?? '' };
        save(); render(); toast('Metas atualizadas');
      },
    });
  }
  function openSimuladoForm() {
    const body = `
      <div class="row"><div class="field"><label>Data</label><input class="input" type="date" name="date" value="${today()}" required></div>
      <div class="field"><label>Tempo (min)</label><input class="input" type="number" name="min" min="0" inputmode="numeric" placeholder="ex.: 240"></div></div>
      <div class="field"><label>Nome do simulado</label><input class="input" name="nome" placeholder="Ex.: Simulado Gran PMPR #3" required></div>
      <div class="row"><div class="field"><label>Total de questões</label><input class="input" type="number" name="total" min="1" inputmode="numeric" required></div>
      <div class="field"><label>Acertos</label><input class="input" type="number" name="ac" min="0" inputmode="numeric" required></div></div>
      <div class="row"><div class="field"><label>Acertos gerais (opcional)</label><input class="input" type="number" name="acG" min="0" inputmode="numeric"></div>
      <div class="field"><label>Acertos específicos (opcional)</label><input class="input" type="number" name="acE" min="0" inputmode="numeric"></div></div>
      <div class="field"><label>Observações / ranking</label><textarea class="input" name="obs" placeholder="Ex.: fiquei em 120º de 900; errei muito Penal"></textarea></div>`;
    openSheet({
      title: 'Registrar simulado', body,
      onSubmit(d) {
        const total = Math.round(num(d.total)), ac = Math.round(num(d.ac));
        if (ac > total) { toast('Acertos maiores que o total.'); return false; }
        S.simulados.push({ id: uid(), date: d.date, nome: d.nome.trim(), total, ac, acG: d.acG, acE: d.acE, min: Math.round(num(d.min)), obs: (d.obs || '').trim() });
        save(); render(); toast(`Simulado salvo: ${pct(ac, total)}%`);
      },
    });
  }
  function openErroForm() {
    const body = `
      <div class="field"><label>Matéria</label><select class="input" name="subjectId">${subjOptions(S.subjects[0]?.id)}</select></div>
      <div class="field"><label>Assunto</label><input class="input" name="assunto" placeholder="Ex.: Crase antes de horas"></div>
      <div class="field"><label>O que eu errei e por quê</label><textarea class="input" name="erro" required placeholder="Ex.: achei que não havia crase em 'às 8h'"></textarea></div>
      <div class="field"><label>Regra / resposta correta</label><textarea class="input" name="regra" placeholder="Ex.: indicação de hora determinada leva crase"></textarea></div>
      <p style="color:var(--ink-2);font-size:12.5px;margin-top:-4px">Dica: transforme cada erro em um card no Anki.</p>`;
    openSheet({
      title: 'Novo erro no caderno', body,
      onSubmit(d) { S.erros.push({ id: uid(), date: today(), subjectId: d.subjectId, assunto: d.assunto.trim(), erro: d.erro.trim(), regra: d.regra.trim(), revisado: false }); save(); render(); toast('Erro anotado'); },
    });
  }
  function openSubjectForm(id) {
    const s = id ? subjById(id) : { nome: '', grupo: 'especificos', peso: 2 };
    const body = `
      <div class="field"><label>Nome da matéria</label><input class="input" name="nome" value="${esc(s.nome)}" required></div>
      <div class="row"><div class="field"><label>Grupo</label><select class="input" name="grupo"><option value="gerais" ${s.grupo !== 'especificos' ? 'selected' : ''}>Conhecimentos gerais</option><option value="especificos" ${s.grupo === 'especificos' ? 'selected' : ''}>Conhecimentos específicos</option></select></div>
      <div class="field"><label>Peso</label><input class="input" type="number" name="peso" min="1" max="5" value="${s.peso}"></div></div>`;
    openSheet({
      title: id ? 'Editar matéria' : 'Nova matéria', body,
      onSubmit(d) {
        if (id) Object.assign(s, { nome: d.nome.trim(), grupo: d.grupo, peso: num(d.peso) || 1 });
        else S.subjects.push({ id: uid(), nome: d.nome.trim(), grupo: d.grupo, peso: num(d.peso) || 1, topics: [] });
        save(); render();
      },
    });
  }

  /* ---------------- VIEWS ---------------- */
  const card = (inner, cls = '') => `<section class="card ${cls}">${inner}</section>`;
  const logItem = l => {
    const t = TIPOS[l.tipo] || TIPOS.questoes;
    const right = l.q ? `${l.ac}/${l.q}<small>${pct(l.ac, l.q)}% · ${fmtMin(l.min)}</small>` : l.cards ? `${l.cards} cards<small>${fmtMin(l.min)}</small>` : fmtMin(l.min);
    return `<div class="item"><div class="tipo-ic" style="color:${t.cor}">${ic(t.ic)}</div>
      <div class="grow"><div class="t">${esc(subjName(l.subjectId))}</div><div class="s">${t.nome}${l.assunto ? ' · ' + esc(l.assunto) : ''}${l.banca ? ' · ' + esc(l.banca) : ''}</div>${l.obs ? `<div class="s" style="font-style:italic">“${esc(l.obs)}”</div>` : ''}</div>
      <div class="r num">${right}</div><button class="iconbtn" data-act="delLog" data-id="${l.id}" aria-label="Excluir">${ic('trash')}</button></div>`;
  };

  function viewHome() {
    const p = S.profile, t = today();
    const td = agg(S.logs.filter(l => l.date === t));
    const days = p.dataProva ? diffDays(t, p.dataProva) : null;
    const st = streak(), pend = pendingReviews(), sug = suggest(3);
    const quote = QUOTES[(pd(t) - new Date(pd(t).getFullYear(), 0, 0)) / 86400000 % QUOTES.length | 0];
    const hora = new Date().getHours(), saud = hora < 12 ? 'Bom dia' : hora < 18 ? 'Boa tarde' : 'Boa noite';
    const w7 = datesBetween(addDays(t, -6), t);
    const wk = agg(logsBetween(w7[0], t));
    const s30 = subjStats(addDays(t, -29), t).filter(x => x.q >= 10 && x.acc != null).sort((a, b) => a.acc - b.acc).slice(0, 3);
    const lastTest = [...S.taf.testes].sort((a, b) => b.date.localeCompare(a.date))[0];

    let hero;
    if (days == null) hero = `<div class="eyebrow">${saud}${p.nome ? ', ' + esc(p.nome) : ''}</div><div class="big" style="font-size:26px;margin-top:10px">Rumo à aprovação na PMPR</div><p style="color:#c9d3e3;margin:8px 0 14px">Defina a data da prova para ativar a contagem regressiva.</p><a class="btn primary sm" href="#/config">${ic('calendar')}Definir data da prova</a>`;
    else if (days >= 0) hero = `<div class="eyebrow">${saud}${p.nome ? ', ' + esc(p.nome) : ''} · Contagem regressiva</div><div class="big num">${days}<small>${days === 1 ? 'dia' : 'dias'} para a prova</small></div><div style="color:var(--ink-2);font-size:13px">${fmtDFull(p.dataProva)} · ${Math.floor(days / 7)} semanas · banca ${esc(p.banca || '—')}</div>`;
    else hero = `<div class="eyebrow">${saud}${p.nome ? ', ' + esc(p.nome) : ''}</div><div class="big" style="font-size:26px;margin-top:10px">Prova realizada em ${fmtDFull(p.dataProva)}</div><p style="color:#c9d3e3">Atualize a data em Configurações para o próximo concurso.</p>`;

    after.push(() => barChart($('#chWeek'), w7.map(d => { const a = agg(S.logs.filter(l => l.date === d)); return { label: SEMANA[pd(d).getDay()], value: Math.round(a.min), tip: `${fmtDW(d)}\n${fmtMin(a.min)} · ${a.q} questões` }; }), { h: 150, fmtY: v => fmtH(v), target: +p.metaMin || 0, minMax: 60, aria: 'Minutos de estudo nos últimos 7 dias' }));

    return `
    <div class="grid lg-g3">
      ${card(`<svg class="badge-star" viewBox="0 0 24 24"><path d="M12 2l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 15.6 6.6 18.5l1.2-6L3.3 8.3l6.1-.7L12 2z" fill="#e0b84a"/></svg>${hero}<div class="quote">“${quote}”</div>`, 'hero lg-span2')}
      ${card(`<div class="card-head"><h2>Hoje</h2><span class="chip gold">${ic('flame').replace('<svg', '<svg width="14" height="14"')} ${st} ${st === 1 ? 'dia' : 'dias'} seguidos</span></div>
        <div style="display:flex;justify-content:space-around;gap:10px;margin-top:6px">
          <div style="text-align:center">${ring(td.q / (+p.metaQ || 1), td.q, `de ${p.metaQ} q.`)}<div class="s" style="font-size:12px;color:var(--ink-2);margin-top:6px">Questões</div></div>
          <div style="text-align:center">${ring(td.min / (+p.metaMin || 1), fmtMin(td.min), `de ${fmtMin(p.metaMin)}`, 'var(--s1)')}<div class="s" style="font-size:12px;color:var(--ink-2);margin-top:6px">Tempo</div></div>
        </div>
        <div style="text-align:center;margin-top:10px;font-size:13px;color:var(--ink-2)">Acerto hoje: <b style="color:var(--ink)">${td.acc == null ? '—' : pct(td.ac, td.q) + '%'}</b></div>`)}
    </div>

    <div class="quick" style="margin-top:14px">
      <button class="btn primary" data-act="logForm">${ic('plus')}Registrar estudo</button>
      <a class="btn" href="#/estudar">${ic('clock')}Cronômetro</a>
      <button class="btn" data-act="treinoForm">${ic('pulse')}Treino TAF</button>
    </div>

    <div class="grid md-g2" style="margin-top:14px">
      ${card(`<div class="card-head"><div><h2>Revisões para hoje</h2><p class="hint" style="margin:2px 0 0">Método 24h · 7 dias · 30 dias</p></div><span class="chip ${pend.length ? 'warn' : 'good'}">${pend.length ? pend.length + ' pendente' + (pend.length > 1 ? 's' : '') : '✓ em dia'}</span></div>
        <div class="list">${pend.slice(0, 4).map(r => `<div class="item"><div class="tipo-ic" style="color:var(--s5)">${ic('repeat')}</div><div class="grow"><div class="t">${esc(subjName(r.subjectId))}</div><div class="s">${esc(r.assunto)} · R${r.stage}${r.due < t ? ' · <span style="color:var(--bad-ink)">atrasada</span>' : ''}</div></div><button class="btn sm" data-act="doReview" data-id="${r.id}">Fazer</button></div>`).join('') || '<div class="empty">Nenhuma revisão pendente. 👏</div>'}</div>
        ${pend.length > 4 ? `<a class="btn sm ghost block" href="#/revisoes">Ver todas (${pend.length})</a>` : ''}`)}
      ${card(`<div class="card-head"><div><h2>Ciclo de estudos sugerido</h2><p class="hint" style="margin:2px 0 0">Prioriza peso, tempo sem estudar e baixo acerto</p></div></div>
        <div class="list">${sug.map((x, i) => `<div class="item"><div class="tipo-ic" style="font-weight:800;color:var(--accent)">${i + 1}º</div><div class="grow"><div class="t">${esc(x.s.nome)}</div><div class="s">${x.since == null ? 'Ainda não estudada' : x.since === 0 ? 'Estudada hoje' : `Há ${x.since} dia${x.since > 1 ? 's' : ''} sem estudar`}${x.acc != null ? ` · ${Math.round(x.acc * 100)}% de acerto` : ''} · peso ${x.s.peso}</div></div><button class="btn sm" data-act="logForm" data-s="${x.s.id}">${ic('plus')}</button></div>`).join('')}</div>`)}
    </div>

    <div class="grid md-g2" style="margin-top:14px">
      ${card(`<div class="card-head"><div><h2>Últimos 7 dias</h2><p class="hint" style="margin:2px 0 0">${fmtN(wk.q)} questões · ${wk.acc == null ? '—' : pct(wk.ac, wk.q) + '% de acerto'} · ${fmtH(wk.min)}</p></div><a class="btn sm" href="#/bi">${ic('chart')}BI</a></div><div class="chart" id="chWeek"></div>`)}
      ${card(`<div class="card-head"><div><h2>Pontos de atenção</h2><p class="hint" style="margin:2px 0 0">Matérias com menor acerto (30 dias, mín. 10 questões)</p></div></div>
        ${s30.length ? `<div class="hbars">${s30.map(x => `<div class="hbar"><span class="hl">${esc(x.s.nome)}</span><div class="ht"><div class="hf" style="width:${Math.round(x.acc * 100)}%"></div><i class="mark" style="left:${p.metaAcerto}%"></i></div><span class="hv">${Math.round(x.acc * 100)}%<small>${x.q} q.</small></span></div>`).join('')}</div><p class="hint" style="margin:12px 0 0">Traço vertical = sua meta de ${p.metaAcerto}%.</p>` : '<div class="empty"><b>Ainda sem dados suficientes</b>Registre suas questões do Gran para ver onde focar.</div>'}
        <div class="sidesep" style="height:1px;background:var(--border);margin:14px 0"></div>
        <div class="card-head" style="margin:0"><h3>TAF — último teste</h3><a class="btn sm ghost" href="#/taf">Abrir</a></div>
        ${lastTest ? `<div class="grid g4" style="gap:8px;margin-top:6px">${TAF_TESTS.map(tt => { const v = tafVal(lastTest, tt.k), ok = tafOk(tt.k, v); return `<div><div style="font-size:11.5px;color:var(--ink-2)">${tt.nome}</div><div style="font-weight:800" class="num">${tafFmt(tt.k, v)} ${ok == null ? '' : ok ? '<span style="color:var(--good-ink)">✓</span>' : '<span style="color:var(--bad-ink)">✗</span>'}</div></div>`; }).join('')}</div>` : '<p class="hint" style="margin:6px 0 0">Nenhum teste registrado. Faça um simulado de TAF para saber seu ponto de partida.</p>'}`)}
    </div>`;
  }

  function viewEstudar() {
    const T = S.timer;
    const filt = S.ui.histFilter || '';
    const logs = [...S.logs].filter(l => !filt || l.subjectId === filt).sort((a, b) => b.date.localeCompare(a.date) || b.ts - a.ts).slice(0, 80);
    const groups = {};
    logs.forEach(l => { (groups[l.date] = groups[l.date] || []).push(l); });
    const modeBtn = (m, l) => `<button class="${T.mode === m ? 'on' : ''}" data-act="timerMode" data-m="${m}">${l}</button>`;
    return `
    <div class="grid md-g2">
      ${card(`<div class="card-head"><h2>Cronômetro</h2><div class="seg">${modeBtn('livre', 'Livre')}${modeBtn('25', '25 min')}${modeBtn('50', '50 min')}</div></div>
        <div class="row"><div class="field" style="margin:0"><label>Matéria</label><select class="input" data-chg="timerSubj">${subjOptions(T.subjectId, true)}</select></div>
        <div class="field" style="margin:0"><label>Tipo</label><select class="input" data-chg="timerTipo">${Object.entries(TIPOS).map(([k, t]) => `<option value="${k}" ${k === T.tipo ? 'selected' : ''}>${t.nome}</option>`).join('')}</select></div></div>
        <div class="timer-display" id="timerDisplay">${fmtClock(elapsed())}</div>
        <div class="timer-sub">${T.running ? 'Estudando… mantenha o foco 🎯' : T.acc > 0 ? 'Pausado' : T.mode === 'livre' ? 'Cronômetro livre' : `Pomodoro de ${T.mode} min — avisa com som e vibração`}</div>
        <div class="actions" style="justify-content:center">
          ${T.running ? `<button class="btn blue" data-act="timerPause">${ic('pause')}Pausar</button>` : `<button class="btn blue" data-act="timerStart">${ic('play')}${T.acc > 0 ? 'Continuar' : 'Iniciar'}</button>`}
          <button class="btn primary" data-act="timerFinish" ${T.acc > 0 || T.running ? '' : 'disabled style="opacity:.5"'}>${ic('stop')}Finalizar e salvar</button>
          ${T.acc > 0 || T.running ? `<button class="btn ghost" data-act="timerReset">Zerar</button>` : ''}
        </div>`)}
      ${card(`<h2>Registrar manualmente</h2><p class="hint">Terminou um bloco de questões no Gran, uma aula, a lei seca ou o Anki? Registre aqui para alimentar seus relatórios.</p>
        <div class="grid g2" style="gap:10px">${Object.entries(TIPOS).map(([k, t]) => `<button class="btn" style="justify-content:flex-start" data-act="logForm" data-t="${k}"><span style="color:${t.cor};display:inline-flex">${ic(t.ic)}</span>${t.nome}</button>`).join('')}</div>`)}
    </div>
    <div class="section-title" style="display:flex;align-items:center;justify-content:space-between;gap:10px;text-transform:none;letter-spacing:0;font-size:15px;color:var(--ink)">Histórico
      <select class="input" style="width:auto;height:36px;font-size:13px;max-width:60%" data-chg="histFilter"><option value="">Todas as matérias</option>${S.subjects.map(s => `<option value="${s.id}" ${s.id === filt ? 'selected' : ''}>${esc(s.nome)}</option>`).join('')}</select></div>
    ${Object.keys(groups).length ? Object.entries(groups).map(([d, ls]) => { const a = agg(ls); return card(`<div class="card-head" style="margin:0"><h3>${d === today() ? 'Hoje' : d === addDays(today(), -1) ? 'Ontem' : fmtDW(d)}</h3><span class="chip">${fmtMin(a.min)}${a.q ? ` · ${a.q} q · ${pct(a.ac, a.q)}%` : ''}</span></div><div class="list">${ls.map(logItem).join('')}</div>`, '') + '<div style="height:12px"></div>'; }).join('') : card('<div class="empty"><b>Nenhum estudo registrado ainda</b>Use o cronômetro ou o botão + para registrar.</div>')}`;
  }

  const openSubj = new Set();
  function viewMaterias() {
    const all = subjStats();
    const tot = S.subjects.reduce((a, s) => a + s.topics.length, 0), done = S.subjects.reduce((a, s) => a + s.topics.filter(t => t.done).length, 0);
    const topicStats = (s, t) => agg(S.logs.filter(l => l.subjectId === s.id && (l.assunto || '').toLowerCase().trim() === t.nome.toLowerCase().trim()));
    const block = (grupo, title) => {
      const list = S.subjects.filter(s => (grupo === 'especificos' ? s.grupo === 'especificos' : s.grupo !== 'especificos'));
      if (!list.length) return '';
      return `<div class="section-title">${title}</div><div class="grid md-g2">${list.map(s => {
        const st = all.find(x => x.s.id === s.id), dn = s.topics.filter(t => t.done).length, open = openSubj.has(s.id);
        const accChip = st.acc == null ? '<span class="chip">sem questões</span>' : `<span class="chip ${st.acc * 100 >= S.profile.metaAcerto ? 'good' : st.acc >= 0.6 ? 'warn' : 'bad'}">${st.acc * 100 >= S.profile.metaAcerto ? '✓' : st.acc >= 0.6 ? '!' : '⚠'} ${pct(st.ac, st.q)}%</span>`;
        return `<section class="card subj ${open ? 'open' : ''}">
          <div class="subj-head" data-act="toggleSubj" data-id="${s.id}">
            <div class="grow"><div class="t">${esc(s.nome)} <span class="chip" style="margin-left:4px">peso ${s.peso}</span></div>
            <div class="s">${fmtN(st.q)} questões · ${fmtH(st.min)} · ${dn}/${s.topics.length} assuntos</div>
            <div class="progress gold" style="margin-top:8px"><span style="width:${s.topics.length ? pct(dn, s.topics.length) : 0}%"></span></div></div>
            ${accChip}<span class="chev">${ic('chev').replace('<svg', '<svg width="20" height="20"')}</span></div>
          ${open ? `<div class="subj-body">
            ${s.topics.map(t => { const ts = topicStats(s, t); return `<div class="topic ${t.done ? 'done' : ''}"><input type="checkbox" style="flex:none;width:20px;height:20px;accent-color:var(--accent)" data-chg="topic" data-s="${s.id}" data-t="${t.id}" ${t.done ? 'checked' : ''} aria-label="Concluído"><div class="grow"><div class="tn">${esc(t.nome)}</div>${ts.q || ts.min ? `<div class="ts">${ts.q ? `${ts.q} q · ${pct(ts.ac, ts.q)}% · ` : ''}${fmtMin(ts.min)}</div>` : ''}</div><button class="iconbtn" style="width:30px;height:30px" data-act="logForm" data-s="${s.id}" data-a="${esc(t.nome)}" aria-label="Registrar">${ic('plus')}</button><button class="iconbtn" style="width:30px;height:30px" data-act="delTopic" data-s="${s.id}" data-t="${t.id}" aria-label="Remover">${ic('x')}</button></div>`; }).join('')}
            <div style="display:grid;grid-template-columns:1fr auto;gap:8px;margin-top:10px"><input class="input" style="height:40px" id="nt-${s.id}" placeholder="Adicionar assunto do edital"><button class="btn sm" style="height:40px" data-act="addTopic" data-s="${s.id}">${ic('plus')}</button></div>
            <div class="actions" style="margin-top:12px"><button class="btn sm" data-act="editSubj" data-id="${s.id}">${ic('edit')}Editar</button><button class="btn sm danger" data-act="delSubj" data-id="${s.id}">${ic('trash')}Excluir matéria</button></div>
          </div>` : ''}</section>`;
      }).join('')}</div>`;
    };
    return `
      <div class="banner">${ic('info')}<div>Novo concurso com banca <b>${esc(S.profile.banca || 'FGV')}</b>. Até sair o edital, as matérias seguem o último concurso (<b>Soldado PMPR 2025</b>). Quando o edital novo for publicado, confira o conteúdo programático e ajuste: tudo aqui é editável.</div></div>
      <div class="card" style="margin-top:14px"><div class="card-head"><div><h2>Progresso no edital</h2><p class="hint" style="margin:2px 0 0">${done} de ${tot} assuntos marcados como estudados</p></div><span class="chip gold">${pct(done, tot)}%</span></div><div class="progress gold"><span style="width:${pct(done, tot)}%"></span></div></div>
      ${block('gerais', 'Conhecimentos gerais')}
      ${block('especificos', 'Conhecimentos específicos (peso maior)')}
      <div style="margin-top:16px"><button class="btn block" data-act="newSubj">${ic('plus')}Nova matéria</button></div>`;
  }

  function viewRevisoes() {
    const t = today(), open = S.reviews.filter(r => !r.done).sort((a, b) => a.due.localeCompare(b.due));
    const late = open.filter(r => r.due < t), now = open.filter(r => r.due === t), week = open.filter(r => r.due > t && r.due <= addDays(t, 7)), later = open.filter(r => r.due > addDays(t, 7));
    const doneN = S.reviews.filter(r => r.done).length;
    const stageL = ['', '24h', '7 dias', '30 dias'];
    const row = r => `<div class="item"><div class="tipo-ic" style="color:var(--s5);font-weight:800;font-size:12px">R${r.stage}</div><div class="grow"><div class="t">${esc(subjName(r.subjectId))}</div><div class="s">${esc(r.assunto)} · revisão de ${stageL[r.stage] || ''} · ${fmtDW(r.due)}</div></div>
      <button class="iconbtn" data-act="okReview" data-id="${r.id}" aria-label="Concluir" title="Marcar como feita">${ic('check')}</button><button class="btn sm" data-act="doReview" data-id="${r.id}">Fazer</button></div>`;
    const sec = (title, list, chip) => list.length ? `<div class="section-title">${title} <span class="chip ${chip}" style="margin-left:6px">${list.length}</span></div>${card(`<div class="list">${list.map(row).join('')}</div>`)}` : '';
    return `
      <div class="grid g3">
        ${card(`<div class="stat"><span class="label">Atrasadas</span><span class="value num" style="color:${late.length ? 'var(--bad-ink)' : 'var(--ink)'}">${late.length}</span></div>`)}
        ${card(`<div class="stat"><span class="label">Para hoje</span><span class="value num">${now.length}</span></div>`)}
        ${card(`<div class="stat"><span class="label">Concluídas</span><span class="value num" style="color:var(--good-ink)">${doneN}</span></div>`)}
      </div>
      ${sec('Atrasadas', late, 'bad')}${sec('Hoje', now, 'warn')}${sec('Próximos 7 dias', week, '')}${sec('Mais adiante', later, '')}
      ${!open.length ? card('<div class="empty"><b>Nenhuma revisão agendada</b>Ao registrar um estudo, deixe marcada a opção “Agendar revisões” e elas aparecem aqui automaticamente.</div>') : ''}
      <div class="card tips" style="margin-top:14px"><h3>${'Como revisar'}</h3><ul>
        <li><b>R1 (24h):</b> releia seus grifos/resumo e faça 10–15 questões do assunto.</li>
        <li><b>R2 (7 dias):</b> só questões. Anote no caderno de erros o que errar.</li>
        <li><b>R3 (30 dias):</b> questões + revisão do caderno de erros e dos cards do Anki.</li>
        <li>Clique em <b>Fazer</b> para registrar a revisão com questões, ou no ✓ para só marcar como feita.</li></ul></div>`;
  }

  function viewTaf() {
    const tests = [...S.taf.testes].sort((a, b) => a.date.localeCompare(b.date));
    const k = S.ui.tafTest, def = TAF_TESTS.find(x => x.k === k);
    const series = tests.filter(t => tafVal(t, k) != null);
    const meta = tafMeta(k);
    after.push(() => lineChart($('#chTaf'), series.map(t => ({ label: fmtD(t.date), value: tafVal(t, k), tip: `${fmtDW(t.date)}\n${def.nome}: ${tafFmt(k, tafVal(t, k))}` })), { target: meta, targetLabel: 'Meta', fmtY: def.time ? v => fmtTime(v) : v => Math.round(v), empty: `Registre um teste de ${def.nome} para ver a evolução.`, aria: `Evolução ${def.nome}` }));
    const t = today(), weeks = [];
    for (let i = 7; i >= 0; i--) weeks.push(weekStart(addDays(t, -7 * i)));
    after.push(() => barChart($('#chTreino'), weeks.map(w => { const ls = S.taf.treinos.filter(x => weekStart(x.date) === w); const m = ls.reduce((a, b) => a + (+b.min || 0), 0); return { label: fmtD(w), value: m, tip: `Semana de ${fmtD(w)}\n${ls.length} treino${ls.length === 1 ? '' : 's'} · ${fmtMin(m)}` }; }), { h: 170, fmtY: v => fmtH(v), minMax: 60, color: 'var(--s3)', empty: 'Nenhum treino nas últimas 8 semanas.', aria: 'Minutos de treino por semana' }));
    const treinos = [...S.taf.treinos].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 20);
    return `
      <div class="banner">${ic('alert')}<div>O TAF é <b>eliminatório</b>. Defina as metas com os índices do edital (variam por sexo) e treine desde já — não deixe para depois da objetiva.</div></div>
      <div class="actions" style="margin:14px 0">
        <button class="btn primary" data-act="tafTestForm">${ic('trophy')}Registrar teste</button>
        <button class="btn" data-act="treinoForm">${ic('dumbbell')}Registrar treino</button>
        <button class="btn" data-act="tafMetas">${ic('target')}Metas do edital</button>
      </div>
      <div class="grid g4">${TAF_TESTS.map(tt => {
        const last = [...tests].reverse().find(x => tafVal(x, tt.k) != null), lv = last ? tafVal(last, tt.k) : null, best = tafBest(tt.k, tests), m = tafMeta(tt.k), ok = tafOk(tt.k, lv);
        let prog = 0;
        if (lv != null && m != null) prog = tt.better === 'high' ? lv / m : m / lv;
        return card(`<div class="taf-card"><div style="display:flex;justify-content:space-between;align-items:center;gap:6px"><span style="font-weight:700;font-size:13px">${tt.nome}</span>${ok == null ? '' : ok ? '<span class="chip good">✓ meta</span>' : '<span class="chip bad">abaixo</span>'}</div>
          <div class="val num">${tafFmt(tt.k, lv)}</div>
          <div class="meta">Melhor: <b class="num">${tafFmt(tt.k, best)}</b> · Meta: <b class="num">${tafFmt(tt.k, m)}</b></div>
          <div class="progress ${ok ? 'good' : ''}" style="margin-top:10px"><span style="width:${Math.round(clamp(prog, 0, 1) * 100)}%"></span></div></div>`);
      }).join('')}</div>
      <div class="grid md-g2" style="margin-top:14px">
        ${card(`<h2>Evolução — ${def.nome}</h2><p class="hint">${def.better === 'low' ? 'Tempo: quanto menor, melhor.' : 'Quanto maior, melhor.'} Linha tracejada = meta.</p>
          <div class="seg" style="display:grid;grid-template-columns:repeat(4,1fr);width:100%;margin-bottom:12px">${TAF_TESTS.map(tt => `<button style="padding:7px 4px" class="${tt.k === k ? 'on' : ''}" data-act="tafTest" data-k="${tt.k}">${tt.nome.replace('Corrida ', '').replace('Barra fixa', 'Barra').replace('Abdominal', 'Abdom.')}</button>`).join('')}</div>
          <div class="chart" id="chTaf"></div>`)}
        ${card(`<h2>Volume de treino por semana</h2><p class="hint">Minutos treinados nas últimas 8 semanas</p><div class="chart" id="chTreino"></div>`)}
      </div>
      <div class="grid md-g2" style="margin-top:14px">
        ${card(`<h2>Treinos recentes</h2><div class="list">${treinos.map(x => `<div class="item"><div class="tipo-ic" style="color:var(--s3)">${ic(/barra|muscula|abdominal|funcional/i.test(x.tipo) ? 'dumbbell' : 'pulse')}</div><div class="grow"><div class="t">${esc(x.tipo)}</div><div class="s">${fmtDW(x.date)}${x.km ? ` · ${String(x.km).replace('.', ',')} km` : ''} · intensidade ${x.rpe}/10${x.desc ? ' · ' + esc(x.desc) : ''}</div></div><div class="r num">${fmtMin(x.min)}</div><button class="iconbtn" data-act="delTreino" data-id="${x.id}" aria-label="Excluir">${ic('trash')}</button></div>`).join('') || '<div class="empty">Nenhum treino registrado.</div>'}</div>`)}
        ${card(`<h2>Histórico de testes</h2><div class="tbl-wrap"><table class="tbl"><thead><tr><th class="l">Data</th><th>Barra</th><th>Abd.</th><th>300 m</th><th>2.400 m</th><th></th></tr></thead><tbody>${[...tests].reverse().map(x => `<tr><td class="l">${fmtD(x.date)}</td>${TAF_TESTS.map(tt => { const v = tafVal(x, tt.k), ok = tafOk(tt.k, v); return `<td style="${ok === false ? 'color:var(--bad-ink)' : ok ? 'color:var(--good-ink)' : ''}">${v == null ? '—' : tafFmt(tt.k, v).replace(' rep', '')}</td>`; }).join('')}<td><button class="iconbtn" style="width:28px;height:28px" data-act="delTeste" data-id="${x.id}" aria-label="Excluir">${ic('x')}</button></td></tr>`).join('') || '<tr><td class="l" colspan="6" style="color:var(--ink-2)">Nenhum teste ainda.</td></tr>'}</tbody></table></div>`)}
      </div>
      <div class="card tips" style="margin-top:14px"><h3>Plano semanal sugerido (base)</h3>
        <div class="tbl-wrap"><table class="tbl"><tbody>
          <tr><td class="l"><b>Seg</b></td><td class="l">Corrida intervalada: 6–10 tiros de 300 m (descanso 2 min) + abdominal</td></tr>
          <tr><td class="l"><b>Ter</b></td><td class="l">Barra fixa (séries, negativas e isometria) + core</td></tr>
          <tr><td class="l"><b>Qua</b></td><td class="l">Corrida contínua leve 30–40 min</td></tr>
          <tr><td class="l"><b>Qui</b></td><td class="l">Barra + abdominal em volume + mobilidade</td></tr>
          <tr><td class="l"><b>Sex</b></td><td class="l">Ritmo de prova: 2.400 m ou fartlek</td></tr>
          <tr><td class="l"><b>Sáb</b></td><td class="l">Simulado de TAF a cada 15 dias · ou corrida longa leve</td></tr>
          <tr><td class="l"><b>Dom</b></td><td class="l">Descanso total</td></tr>
        </tbody></table></div>
        <p style="font-size:12.5px;color:var(--ink-2);margin-bottom:0">Aumente o volume aos poucos (≈10% por semana). Se possível, faça avaliação com um educador físico e respeite dores e descanso — lesão perto da prova é eliminação.</p></div>`;
  }

  function viewBI() {
    const N = S.ui.biDays, t = today(), from = addDays(t, -(N - 1)), pTo = addDays(from, -1), pFrom = addDays(pTo, -(N - 1));
    const curL = logsBetween(from, t), prevL = logsBetween(pFrom, pTo);
    const cur = agg(curL), prev = agg(prevL);
    const daysC = new Set(curL.map(l => l.date)).size, daysP = new Set(prevL.map(l => l.date)).size;
    const tr = S.taf.treinos.filter(x => x.date >= from && x.date <= t), trP = S.taf.treinos.filter(x => x.date >= pFrom && x.date <= pTo);
    const trMin = tr.reduce((a, b) => a + (+b.min || 0), 0);
    const hasPrev = S.logs.some(l => l.date <= pTo);
    const dates = datesBetween(from, t);
    const daily = dates.map(d => Object.assign({ d }, agg(curL.filter(l => l.date === d))));
    const p = S.profile;
    const ss = subjStats(from, t);
    const withQ = ss.filter(x => x.q > 0).sort((a, b) => a.acc - b.acc);
    const semEstudo = ss.filter(x => !x.n).map(x => x.s.nome);
    const late = S.reviews.filter(r => !r.done && r.due < t).length;
    const accC = cur.acc == null ? null : cur.acc * 100, accP = prev.acc == null ? null : prev.acc * 100;

    // insights automáticos
    const ins = [];
    if (!cur.n) ins.push(['📭', 'Nenhum estudo registrado neste período. Comece registrando hoje — mesmo 30 minutos contam.']);
    else {
      ins.push(['📅', `Você estudou em <b>${daysC} de ${N} dias</b> (${pct(daysC, N)}% de constância).${pct(daysC, N) < 70 ? ' Meta: estudar pelo menos 6 dias por semana.' : ' Excelente constância!'}`]);
      ins.push(['⏱️', `Média de <b>${fmtMin(cur.min / N)}/dia</b> e <b>${Math.round(cur.q / N)} questões/dia</b> (metas: ${fmtMin(p.metaMin)} e ${p.metaQ}).`]);
      if (accC != null && accP != null) ins.push([accC >= accP ? '📈' : '📉', `Taxa de acerto ${accC >= accP ? 'subiu' : 'caiu'} de <b>${Math.round(accP)}%</b> para <b>${Math.round(accC)}%</b> em relação aos ${N} dias anteriores.`]);
      if (withQ.length) { const w = withQ[0]; ins.push(['🎯', `Matéria mais fraca: <b>${esc(w.s.nome)}</b> com ${Math.round(w.acc * 100)}% em ${w.q} questões. Faça teoria + bloco de questões desse assunto.`]); }
      if (withQ.length > 1) { const b = withQ[withQ.length - 1]; ins.push(['🏅', `Ponto forte: <b>${esc(b.s.nome)}</b> com ${Math.round(b.acc * 100)}% de acerto.`]); }
      if (semEstudo.length && semEstudo.length < S.subjects.length) ins.push(['⚠️', `Sem estudo no período: <b>${semEstudo.map(esc).join(', ')}</b>.`]);
      if (p.dataProva && diffDays(t, p.dataProva) > 0 && cur.q) ins.push(['🔮', `No ritmo atual, você resolverá cerca de <b>${fmtN(cur.q / N * diffDays(t, p.dataProva))} questões</b> até a prova.`]);
    }
    if (late) ins.push(['🔁', `Você tem <b>${late} revisões atrasadas</b>. Revise antes de ver conteúdo novo.`]);
    ins.push(tr.length ? ['🏃', `<b>${tr.length} treinos</b> de TAF no período (${fmtMin(trMin)}).`] : ['🏃', '<b>Nenhum treino de TAF</b> no período. O TAF é eliminatório — mantenha pelo menos 3 treinos/semana.']);

    const tipoMin = Object.entries(TIPOS).map(([k, tp]) => { const m = curL.filter(l => l.tipo === k).reduce((a, b) => a + (+b.min || 0), 0); return { label: tp.nome, value: m, color: tp.cor, tip: `${tp.nome}: ${fmtMin(m)}` }; });
    after.push(() => barChart($('#chQ'), daily.map(x => ({ label: fmtD(x.d), value: x.q, tip: `${fmtDW(x.d)}\n${x.q} questões · ${x.ac} acertos${x.q ? ` (${pct(x.ac, x.q)}%)` : ''}` })), { target: +p.metaQ || 0, aria: 'Questões por dia' }));
    after.push(() => lineChart($('#chAcc'), daily.map(x => ({ label: fmtD(x.d), value: x.q ? (x.ac / x.q) * 100 : null, tip: `${fmtDW(x.d)}\n${x.q ? pct(x.ac, x.q) : 0}% de acerto em ${x.q} questões` })), { yMin: 0, yMax: 100, target: +p.metaAcerto, fmtY: v => `${Math.round(v)}%`, empty: 'Sem questões no período.', aria: 'Taxa de acerto por dia' }));
    after.push(() => barChart($('#chMin'), daily.map(x => ({ label: fmtD(x.d), value: Math.round(x.min), tip: `${fmtDW(x.d)}\n${fmtMin(x.min)} de estudo` })), { target: +p.metaMin || 0, fmtY: v => fmtH(v), minMax: 60, aria: 'Tempo de estudo por dia' }));
    after.push(() => donut($('#chTipo'), tipoMin, fmtH(cur.min), 'no período'));

    const tests = S.taf.testes, inP = tests.filter(x => x.date >= from && x.date <= t), inPP = tests.filter(x => x.date >= pFrom && x.date <= pTo);
    const sims = S.simulados.filter(x => x.date >= from && x.date <= t).sort((a, b) => a.date.localeCompare(b.date));
    const kpi = (label, value, delta, sub) => card(`<div class="stat"><span class="label">${label}</span><span class="value num">${value}</span>${delta}${sub ? `<span style="font-size:11.5px;color:var(--ink-3)">${sub}</span>` : ''}</div>`);
    const cmp = `vs ${N} dias anteriores`;

    return `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:14px">
        <div class="seg no-print">${[7, 20, 30].map(n => `<button class="${N === n ? 'on' : ''}" data-act="biDays" data-n="${n}">${n} dias</button>`).join('')}</div>
        <div style="display:flex;gap:8px;align-items:center"><span style="font-size:12.5px;color:var(--ink-2)">${fmtD(from)} – ${fmtD(t)}</span><button class="btn sm no-print" data-act="print">${ic('printer')}PDF</button></div>
      </div>
      <div class="grid g4" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">
        ${kpi('Questões resolvidas', fmtN(cur.q), hasPrev ? deltaHtml(cur.q, prev.q) : '', hasPrev ? cmp : '')}
        ${kpi('Taxa de acerto', accC == null ? '—' : Math.round(accC) + '<small>%</small>', hasPrev ? deltaHtml(accC, accP, { mode: 'pp' }) : '', `meta ${p.metaAcerto}%`)}
        ${kpi('Horas de estudo', fmtH(cur.min).replace('h', '<small>h</small>'), hasPrev ? deltaHtml(cur.min, prev.min) : '', hasPrev ? cmp : '')}
        ${kpi('Constância', `${daysC}<small>/${N} dias</small>`, hasPrev ? deltaHtml(daysC, daysP, { mode: 'abs', unit: ' dias' }) : '', `${pct(daysC, N)}% dos dias`)}
        ${kpi('Cards Anki', fmtN(cur.cards), hasPrev ? deltaHtml(cur.cards, prev.cards) : '', '')}
        ${kpi('Treinos TAF', `${tr.length}<small> · ${fmtMin(trMin)}</small>`, hasPrev ? deltaHtml(tr.length, trP.length, { mode: 'abs' }) : '', '')}
      </div>
      ${card(`<h2>Leitura do período</h2><p class="hint">Análise automática dos seus dados</p><ul class="insights">${ins.map(([i, s]) => `<li><span class="ic">${i}</span><span>${s}</span></li>`).join('')}</ul>`, 'mt')}
      <div class="grid md-g2" style="margin-top:14px">
        ${card(`<h2>Questões por dia</h2><p class="hint">Linha tracejada = meta diária (${p.metaQ})</p><div class="chart" id="chQ"></div>`)}
        ${card(`<h2>Taxa de acerto por dia</h2><p class="hint">Dias sem questões ficam em branco · meta ${p.metaAcerto}%</p><div class="chart" id="chAcc"></div>`)}
        ${card(`<h2>Tempo de estudo por dia</h2><p class="hint">Meta diária: ${fmtMin(p.metaMin)}</p><div class="chart" id="chMin"></div>`)}
        ${card(`<h2>Onde foi seu tempo</h2><p class="hint">Distribuição por tipo de estudo</p><div class="chart" id="chTipo"></div>`)}
      </div>
      <div class="grid md-g2" style="margin-top:14px">
        ${card(`<h2>Desempenho por matéria</h2><p class="hint">Ordenado do menor para o maior acerto · traço = meta ${p.metaAcerto}%</p>
          ${withQ.length ? `<div class="hbars">${withQ.map(x => `<div class="hbar" data-tip="${esc(`${x.s.nome}\n${x.ac}/${x.q} acertos · ${fmtMin(x.min)}`)}"><span class="hl">${esc(x.s.nome)}</span><div class="ht"><div class="hf" style="width:${Math.round(x.acc * 100)}%"></div><i class="mark" style="left:${p.metaAcerto}%"></i></div><span class="hv">${Math.round(x.acc * 100)}%<small>${x.q} q.</small></span></div>`).join('')}</div>` : '<div class="empty">Sem questões no período.</div>'}
          <details style="margin-top:14px"><summary style="cursor:pointer;color:var(--ink-2);font-size:13px;font-weight:600">Ver tabela completa</summary>
          <div class="tbl-wrap"><table class="tbl" style="margin-top:8px"><thead><tr><th class="l">Matéria</th><th>Questões</th><th>Acerto</th><th>Tempo</th></tr></thead><tbody>${ss.map(x => `<tr><td class="l">${esc(x.s.nome)}</td><td>${x.q}</td><td>${x.q ? pct(x.ac, x.q) + '%' : '—'}</td><td>${fmtMin(x.min)}</td></tr>`).join('')}</tbody></table></div></details>`)}
        ${card(`<h2>Constância</h2><p class="hint">Cada quadrado é um dia · cor = tempo em relação à meta</p>${heatmap(from, t)}`)}
      </div>
      <div class="grid md-g2" style="margin-top:14px">
        ${card(`<h2>TAF no período</h2><p class="hint">Melhor marca no período vs. período anterior</p><div class="tbl-wrap"><table class="tbl"><thead><tr><th class="l">Teste</th><th>Período</th><th>Anterior</th><th>Meta</th></tr></thead><tbody>${TAF_TESTS.map(tt => { const b = tafBest(tt.k, inP), bp = tafBest(tt.k, inPP), ok = tafOk(tt.k, b); return `<tr><td class="l">${tt.nome}</td><td style="font-weight:700;${ok ? 'color:var(--good-ink)' : ok === false ? 'color:var(--bad-ink)' : ''}">${tafFmt(tt.k, b)}</td><td>${tafFmt(tt.k, bp)}</td><td>${tafFmt(tt.k, tafMeta(tt.k))}</td></tr>`; }).join('')}</tbody></table></div>
          <p class="hint" style="margin:10px 0 0">${tr.length} treinos · ${fmtMin(trMin)} · ${inP.length} teste${inP.length === 1 ? '' : 's'} registrados</p>`)}
        ${card(`<h2>Simulados no período</h2>${sims.length ? `<div class="list">${sims.map(s => `<div class="item"><div class="tipo-ic" style="color:var(--accent)">${ic('trophy')}</div><div class="grow"><div class="t">${esc(s.nome)}</div><div class="s">${fmtDW(s.date)}</div></div><div class="r num">${pct(s.ac, s.total)}%<small>${s.ac}/${s.total}</small></div></div>`).join('')}</div>` : '<div class="empty">Nenhum simulado no período.<br>Faça pelo menos um simulado completo a cada 15 dias.</div>'}`)}
      </div>`;
  }

  function viewSimulados() {
    const sims = [...S.simulados].sort((a, b) => a.date.localeCompare(b.date));
    after.push(() => lineChart($('#chSim'), sims.map(s => ({ label: fmtD(s.date), value: (s.ac / s.total) * 100, tip: `${s.nome}\n${s.ac}/${s.total} (${pct(s.ac, s.total)}%)` })), { yMin: 0, yMax: 100, target: +S.profile.metaAcerto, fmtY: v => `${Math.round(v)}%`, empty: 'Registre seu primeiro simulado para ver a evolução.', aria: 'Evolução nos simulados' }));
    const best = sims.reduce((m, s) => Math.max(m, s.ac / s.total), 0);
    return `
      <div class="grid g3">
        ${card(`<div class="stat"><span class="label">Simulados feitos</span><span class="value num">${sims.length}</span></div>`)}
        ${card(`<div class="stat"><span class="label">Melhor resultado</span><span class="value num">${sims.length ? Math.round(best * 100) + '<small>%</small>' : '—'}</span></div>`)}
        ${card(`<div class="stat"><span class="label">Último</span><span class="value num">${sims.length ? pct(sims[sims.length - 1].ac, sims[sims.length - 1].total) + '<small>%</small>' : '—'}</span></div>`)}
      </div>
      <div style="margin:14px 0"><button class="btn primary" data-act="simForm">${ic('plus')}Registrar simulado</button></div>
      ${card(`<h2>Evolução</h2><p class="hint">% de acerto por simulado · linha tracejada = sua meta</p><div class="chart" id="chSim"></div>`)}
      <div style="height:14px"></div>
      ${card(`<h2>Histórico</h2><div class="list">${[...sims].reverse().map(s => `<div class="item"><div class="tipo-ic" style="color:var(--accent)">${ic('trophy')}</div><div class="grow"><div class="t">${esc(s.nome)}</div><div class="s">${fmtDW(s.date)}${s.min ? ' · ' + fmtMin(s.min) : ''}${s.acG !== '' && s.acG != null ? ` · gerais ${s.acG}` : ''}${s.acE !== '' && s.acE != null ? ` · específicos ${s.acE}` : ''}${s.obs ? ' · ' + esc(s.obs) : ''}</div></div><div class="r num">${pct(s.ac, s.total)}%<small>${s.ac}/${s.total}</small></div><button class="iconbtn" data-act="delSim" data-id="${s.id}" aria-label="Excluir">${ic('trash')}</button></div>`).join('') || '<div class="empty">Nenhum simulado ainda. O Gran tem simulados — faça um a cada 15 dias em condições de prova (tempo cronometrado, sem consulta).</div>'}</div>`)}`;
  }

  function viewErros() {
    const f = S.ui.erroFilter || '';
    const list = [...S.erros].filter(e => !f || e.subjectId === f).sort((a, b) => (a.revisado - b.revisado) || b.date.localeCompare(a.date));
    return `
      <div class="actions" style="margin-bottom:14px"><button class="btn primary" data-act="erroForm">${ic('plus')}Anotar erro</button>
      <select class="input" style="width:auto;height:44px" data-chg="erroFilter"><option value="">Todas as matérias</option>${S.subjects.map(s => `<option value="${s.id}" ${s.id === f ? 'selected' : ''}>${esc(s.nome)}</option>`).join('')}</select></div>
      <div class="grid md-g2">${list.map(e => card(`<div class="card-head"><div><h3>${esc(subjName(e.subjectId))}</h3><div style="font-size:12.5px;color:var(--ink-2)">${esc(e.assunto || '')}${e.assunto ? ' · ' : ''}${fmtD(e.date)}</div></div>${e.revisado ? '<span class="chip good">✓ revisado</span>' : '<span class="chip warn">a revisar</span>'}</div>
        <p style="margin:0 0 8px;font-size:14px"><b style="color:var(--bad-ink)">Errei:</b> ${esc(e.erro)}</p>${e.regra ? `<p style="margin:0;font-size:14px"><b style="color:var(--good-ink)">Correto:</b> ${esc(e.regra)}</p>` : ''}
        <div class="actions" style="margin-top:12px"><button class="btn sm" data-act="toggleErro" data-id="${e.id}">${ic('check')}${e.revisado ? 'Marcar para revisar' : 'Marcar revisado'}</button><button class="btn sm danger" data-act="delErro" data-id="${e.id}">${ic('trash')}</button></div>`)).join('') || card('<div class="empty"><b>Caderno de erros vazio</b>Cada questão errada que te ensinou algo merece uma anotação. Revise este caderno na semana da prova.</div>')}</div>`;
  }

  function viewEtapas() {
    let total = 0, done = 0;
    const html = ETAPAS.map((g, gi) => card(`<h2>${g.g}</h2><div class="list">${g.items.map((it, ii) => { const id = `${gi}-${ii}`; total++; if (S.etapas[id]) done++; return `<label class="item check" style="cursor:pointer"><input type="checkbox" data-chg="etapa" data-id="${id}" ${S.etapas[id] ? 'checked' : ''}><span class="grow" style="${S.etapas[id] ? 'color:var(--ink-2);text-decoration:line-through' : ''}">${esc(it)}</span></label>`; }).join('')}</div>`)).join('<div style="height:14px"></div>');
    return `<div class="card" style="margin-bottom:14px"><div class="card-head"><h2>Checklist da aprovação</h2><span class="chip gold">${done}/${total}</span></div><div class="progress gold"><span style="width:${pct(done, total)}%"></span></div><p class="hint" style="margin:10px 0 0">Baseado nas etapas do último concurso de Soldado PMPR. Confira sempre o edital vigente.</p></div>${html}`;
  }

  function viewDicas() {
    const b = esc(S.profile.banca || 'a banca do edital');
    const tip = (icn, title, body) => card(`<div style="display:flex;gap:12px"><div class="tipo-ic" style="color:var(--accent)">${ic(icn)}</div><div class="tips" style="flex:1;min-width:0"><h3>${title}</h3>${body}</div></div>`);
    return `<div class="grid md-g2">
      ${/fgv/i.test(S.profile.banca) ? tip('target', 'Como a FGV cobra (leia primeiro!)', `<ul><li><b>Português pesado:</b> textos longos, muita interpretação, reescrita de frases (“mantém o sentido?”), coesão e pontuação. Treine leitura todos os dias.</li><li><b>Direito em casos práticos:</b> “João, policial militar, abordou…”. Saiba a lei seca <b>e</b> aplicá-la ao caso. Fique de olho em súmulas do STF/STJ.</li><li><b>Raciocínio lógico com pegadinha:</b> enunciados contextualizados; só se aprende fazendo muitas questões FGV.</li><li><b>5 alternativas (A–E)</b> longas e parecidas: elimine as erradas e cuidado com “NÃO”, “EXCETO”, “INCORRETA”.</li><li>A prova cansa: treine <b>simulados completos</b> cronometrados.</li></ul>`) : ''}
      ${tip('questoes', 'Questões no Gran (sua arma principal)', `<ul><li>Filtre por <b>banca ${b}</b> e pelo assunto do edital. Use escolaridade <b>nível médio e superior</b>: o último edital exigiu nível superior.</li><li>Priorize <b>concursos policiais da ${b}</b> (PMs, Polícias Civis, Guardas Municipais), porque o estilo da banca se repete. Use as provas antigas da PMPR para ver <b>o que</b> costuma cair.</li><li>Ative <b>“não resolvidas”</b> e <b>exclua anuladas/desatualizadas</b>.</li><li>Faça blocos de 20–30 questões por assunto e <b>registre aqui</b> o resultado.</li></ul>`)}
      ${tip('law', 'Lei seca e PDFs', `<ul><li>Os conhecimentos específicos têm <b>peso maior</b>: priorize Constitucional, Penal, Processo Penal e Legislação.</li><li>Leia o artigo → faça questões do artigo no mesmo dia.</li><li>Grife só o que cai: prazos, exceções, palavras como “salvo”, “vedado”, “exclusivamente”.</li></ul>`)}
      ${tip('cards', 'Anki do jeito certo', `<ul><li>Faça as <b>revisões do dia antes</b> de cards novos — todos os dias.</li><li>Limite de 15–25 cards novos/dia.</li><li>Um card = uma informação. Crie cards a partir dos seus <b>erros</b>.</li><li>Registre os cards revisados aqui para entrar no BI.</li></ul>`)}
      ${tip('repeat', 'Ciclo: teoria → questões → revisão', `<ul><li>Aula/PDF curto (até 1h) e <b>logo em seguida questões</b> do mesmo assunto.</li><li>O app agenda revisões de <b>24h, 7 e 30 dias</b> automaticamente.</li><li>Siga o <b>ciclo sugerido</b> na tela inicial para não abandonar matérias.</li></ul>`)}
      ${tip('file', 'Prova discursiva', `<ul><li>Treine <b>1 texto por semana</b>, cronometrado e à mão.</li><li>Estrutura: introdução (tese), 2 parágrafos de desenvolvimento, conclusão.</li><li>Atenção a ortografia, concordância e limite de linhas — erro de português tira ponto.</li></ul>`)}
      ${tip('pulse', 'TAF desde o primeiro dia', `<ul><li>Muitos candidatos passam na objetiva e <b>reprovam no TAF</b>.</li><li>Treine pelo menos 3x por semana e faça um <b>simulado de TAF a cada 2–3 semanas</b>.</li><li>Treine a barra exatamente como o edital avalia.</li></ul>`)}
      ${tip('trophy', 'Simulados e reta final', `<ul><li>Simulado completo a cada 15 dias, no horário da prova.</li><li>Últimas 2 semanas: revisão, caderno de erros, Anki e questões — <b>nada de conteúdo novo</b>.</li><li>Na prova: comece pelas matérias que domina e controle o tempo por bloco.</li></ul>`)}
      ${tip('flame', 'Rotina e saúde', `<ul><li>Durma 7–8h: memória se consolida no sono.</li><li>Blocos de 50 min com 10 min de pausa (use o Pomodoro).</li><li>Celular longe durante o estudo. Constância diária > maratonas.</li></ul>`)}
    </div>`;
  }

  function viewConfig() {
    const p = S.profile;
    const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    return `<div class="grid md-g2">
      ${card(`<h2>Seu perfil e metas</h2><p class="hint">Usado na contagem regressiva, nos anéis do dia e nos relatórios.</p>
        <form id="fProfile" autocomplete="off">
        <div class="field"><label>Seu nome</label><input class="input" name="nome" value="${esc(p.nome)}" placeholder="Como quer ser chamado"></div>
        <div class="row"><div class="field"><label>Data da prova</label><input class="input" type="date" name="dataProva" value="${p.dataProva}"></div>
        <div class="field"><label>Banca</label><input class="input" name="banca" value="${esc(p.banca)}" placeholder="Ex.: FGV"></div></div>
        <div class="row3"><div class="field"><label>Questões/dia</label><input class="input" type="number" name="metaQ" min="1" value="${p.metaQ}"></div>
        <div class="field"><label>Minutos/dia</label><input class="input" type="number" name="metaMin" min="10" step="10" value="${p.metaMin}"></div>
        <div class="field"><label>Meta acerto %</label><input class="input" type="number" name="metaAcerto" min="1" max="100" value="${p.metaAcerto}"></div></div>
        <button type="button" class="btn primary block" data-act="saveProfile">Salvar</button></form>`)}
      ${card(`<h2>Backup e sincronização</h2><p class="hint">Os dados ficam salvos <b>neste aparelho</b>. Para levar do celular para o tablet (ou trocar de aparelho), exporte o backup em um e importe no outro.</p>
        <div class="actions"><button class="btn blue" data-act="export">${ic('share')}Exportar backup</button>
        <label class="btn" style="cursor:pointer">${ic('upload')}Importar backup<input type="file" accept="application/json,.json" data-chg="import" hidden></label></div>
        <p class="hint" style="margin:12px 0 0">Dica: faça um backup por semana e guarde no Google Drive ou mande para você mesmo no WhatsApp.</p>`)}
      ${card(`<h2>Instalar no celular / tablet</h2>
        ${deferredPrompt ? `<button class="btn primary block" data-act="install">${ic('phone')}Instalar aplicativo</button>` : ''}
        <div class="tips" style="margin-top:10px"><ul>
          <li><b>Android (Chrome):</b> menu ⋮ → <b>Instalar app</b> ou “Adicionar à tela inicial”.</li>
          <li><b>iPhone/iPad (Safari):</b> botão Compartilhar ⬆️ → <b>Adicionar à Tela de Início</b>.</li>
          ${isIOS ? '<li>Você está em um aparelho Apple: use o Safari para instalar.</li>' : ''}
          <li>Depois de instalado, funciona <b>sem internet</b>.</li></ul></div>`)}
      ${card(`<h2>Zona de perigo</h2><p class="hint">Apaga todos os registros deste aparelho. Faça um backup antes.</p><button class="btn danger" data-act="reset">${ic('trash')}Apagar todos os dados</button>
        <p class="hint" style="margin:14px 0 0">Missão PMPR v${VERSION} · ${S.logs.length} estudos · ${S.taf.treinos.length} treinos · desde ${fmtDFull(S.createdAt)}</p>`)}
    </div>`;
  }

  function viewMais() {
    const it = (h, icn, t, s, color = 'var(--accent)') => `<a class="item" href="#/${h}" style="text-decoration:none;color:inherit"><div class="tipo-ic" style="color:${color}">${ic(icn)}</div><div class="grow"><div class="t">${t}</div><div class="s">${s}</div></div><span style="color:var(--ink-3);transform:rotate(-90deg);display:inline-flex">${ic('chev').replace('<svg', '<svg width="18" height="18"')}</span></a>`;
    const pend = pendingReviews().length;
    return card(`<div class="list morelist">
      ${it('materias', 'book', 'Matérias e edital', 'Assuntos, progresso e desempenho por matéria')}
      ${it('revisoes', 'repeat', `Revisões ${pend ? `<span class="chip warn" style="margin-left:6px">${pend}</span>` : ''}`, 'Agenda automática 24h · 7 · 30 dias')}
      ${it('simulados', 'trophy', 'Simulados', 'Notas e evolução')}
      ${it('erros', 'erros', 'Caderno de erros', 'Anote e revise o que você errou')}
      ${it('etapas', 'flag', 'Etapas e documentos', 'Checklist do concurso')}
      ${it('dicas', 'bulb', 'Estratégia de aprovação', 'Como usar Gran, Anki, lei seca e TAF')}
      ${it('config', 'settings', 'Configurações', 'Perfil, metas, backup e instalação', 'var(--ink-2)')}
    </div>`);
  }

  /* ---------------- rotas ---------------- */
  const ROUTES = {
    inicio: { t: 'Início', ic: 'home', v: viewHome },
    estudar: { t: 'Estudar', ic: 'clock', v: viewEstudar, sub: 'Cronômetro e histórico' },
    taf: { t: 'TAF', ic: 'pulse', v: viewTaf, sub: 'Teste de aptidão física' },
    bi: { t: 'Relatórios', ic: 'chart', v: viewBI, sub: 'BI da sua evolução' },
    materias: { t: 'Matérias', ic: 'book', v: viewMaterias, sub: 'Conteúdo do edital' },
    revisoes: { t: 'Revisões', ic: 'repeat', v: viewRevisoes, sub: '24h · 7 dias · 30 dias' },
    simulados: { t: 'Simulados', ic: 'trophy', v: viewSimulados },
    erros: { t: 'Caderno de erros', ic: 'erros', v: viewErros },
    etapas: { t: 'Etapas', ic: 'flag', v: viewEtapas, sub: 'Checklist do concurso' },
    dicas: { t: 'Estratégia', ic: 'bulb', v: viewDicas, sub: 'Como estudar para passar' },
    config: { t: 'Configurações', ic: 'settings', v: viewConfig },
    mais: { t: 'Mais', ic: 'grid', v: viewMais },
  };
  const NAV_BOTTOM = ['inicio', 'estudar', 'taf', 'bi', 'mais'];
  const NAV_SIDE = ['inicio', 'estudar', 'materias', 'revisoes', 'taf', 'bi', 'simulados', 'erros', '|', 'etapas', 'dicas', 'config'];
  let route = 'inicio';

  function buildNav() {
    $('#bottomnav').innerHTML = NAV_BOTTOM.map(r => `<a class="navbtn" href="#/${r}" data-r="${r}">${ic(ROUTES[r].ic)}<span>${ROUTES[r].t}</span></a>`).join('');
    $('#sidebar').innerHTML = `<div class="brand"><div class="brand-mark"><svg viewBox="0 0 24 24"><path d="M12 2l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 15.6 6.6 18.5l1.2-6L3.3 8.3l6.1-.7L12 2z" fill="#e0b84a"/></svg></div><div><b>Missão PMPR</b><small>Estudos & TAF</small></div></div>` +
      NAV_SIDE.map(r => (r === '|' ? '<div class="sidesep"></div>' : `<a class="sidelink" href="#/${r}" data-r="${r}">${ic(ROUTES[r].ic)}${ROUTES[r].t}</a>`)).join('') +
      `<div style="flex:1"></div><button class="btn primary block" data-act="logForm">${ic('plus')}Registrar estudo</button>`;
  }

  let lastW = innerWidth;
  function render() {
    const r = (location.hash.replace(/^#\/?/, '') || 'inicio').split('?')[0];
    route = ROUTES[r] ? r : 'inicio';
    const R = ROUTES[route];
    after.length = 0; hideTip();
    $('#pageTitle').innerHTML = `${R.t}<span class="sub">${R.sub || (route === 'inicio' ? fmtDW(today()) : '')}</span>`;
    $('#view').innerHTML = R.v();
    document.querySelectorAll('[data-r]').forEach(a => {
      const on = a.dataset.r === route || (a.closest('#bottomnav') && a.dataset.r === 'mais' && !NAV_BOTTOM.includes(route));
      a.classList.toggle('active', on);
    });
    document.title = `${R.t} · Missão PMPR`;
    requestAnimationFrame(() => after.forEach(fn => { try { fn(); } catch (e) { console.error(e); } }));
    tick();
  }
  window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); });
  window.addEventListener('resize', () => { if (Math.abs(innerWidth - lastW) > 30) { lastW = innerWidth; clearTimeout(window.__rz); window.__rz = setTimeout(render, 150); } });

  /* ---------------- ações ---------------- */
  const ACT = {
    closeSheet,
    logForm: el => openLogForm({ tipo: el.dataset.t || 'questoes', subjectId: el.dataset.s || undefined, assunto: el.dataset.a || '' }),
    treinoForm: openTreinoForm, tafTestForm: openTafTestForm, tafMetas: openTafMetas, simForm: openSimuladoForm, erroForm: openErroForm,
    delLog: el => { if (confirm('Excluir este registro?')) { S.logs = S.logs.filter(l => l.id !== el.dataset.id); save(); render(); } },
    delTreino: el => { if (confirm('Excluir este treino?')) { S.taf.treinos = S.taf.treinos.filter(l => l.id !== el.dataset.id); save(); render(); } },
    delTeste: el => { if (confirm('Excluir este teste?')) { S.taf.testes = S.taf.testes.filter(l => l.id !== el.dataset.id); save(); render(); } },
    delSim: el => { if (confirm('Excluir este simulado?')) { S.simulados = S.simulados.filter(l => l.id !== el.dataset.id); save(); render(); } },
    delErro: el => { if (confirm('Excluir esta anotação?')) { S.erros = S.erros.filter(l => l.id !== el.dataset.id); save(); render(); } },
    toggleErro: el => { const e = S.erros.find(x => x.id === el.dataset.id); if (e) { e.revisado = !e.revisado; save(); render(); } },
    doReview: el => { const r = S.reviews.find(x => x.id === el.dataset.id); if (r) openLogForm({ tipo: 'revisao', subjectId: r.subjectId, assunto: r.assunto === 'Conteúdo geral' ? '' : r.assunto, reviewId: r.id }); },
    okReview: el => { const r = S.reviews.find(x => x.id === el.dataset.id); if (r) { r.done = true; r.doneAt = today(); save(); render(); toast('Revisão concluída ✓'); } },
    toggleSubj: el => { const id = el.dataset.id; openSubj.has(id) ? openSubj.delete(id) : openSubj.add(id); render(); },
    newSubj: () => openSubjectForm(),
    editSubj: el => openSubjectForm(el.dataset.id),
    delSubj: el => { const s = subjById(el.dataset.id); if (s && confirm(`Excluir a matéria "${s.nome}"? Os registros de estudo dela continuam no histórico.`)) { S.subjects = S.subjects.filter(x => x.id !== s.id); save(); render(); } },
    addTopic: el => { const inp = $(`#nt-${el.dataset.s}`), v = inp && inp.value.trim(); if (!v) return; subjById(el.dataset.s).topics.push({ id: uid(), nome: v, done: false }); save(); render(); },
    delTopic: el => { const s = subjById(el.dataset.s); if (s && confirm('Remover este assunto?')) { s.topics = s.topics.filter(t => t.id !== el.dataset.t); save(); render(); } },
    timerStart: () => { startTimer(); render(); },
    timerPause: () => { pauseTimer(); render(); },
    timerReset: () => { if (confirm('Zerar o cronômetro sem salvar?')) { resetTimer(); render(); } },
    timerFinish: () => { pauseTimer(); const m = Math.max(1, Math.round(elapsed() / 60000)); render(); openLogForm({ tipo: S.timer.tipo, subjectId: S.timer.subjectId, min: m, fromTimer: true }); },
    timerMode: el => { if (S.timer.running) return toast('Pause o cronômetro para trocar o modo.'); S.timer.mode = el.dataset.m; S.timer.alerted = false; save(); render(); },
    tafTest: el => { S.ui.tafTest = el.dataset.k; save(); render(); },
    biDays: el => { S.ui.biDays = +el.dataset.n; save(); render(); },
    print: () => window.print(),
    saveProfile: () => {
      const d = Object.fromEntries(new FormData($('#fProfile')));
      Object.assign(S.profile, { nome: d.nome.trim(), dataProva: d.dataProva, banca: d.banca.trim(), metaQ: Math.max(1, Math.round(num(d.metaQ))), metaMin: Math.max(10, Math.round(num(d.metaMin))), metaAcerto: clamp(Math.round(num(d.metaAcerto)), 1, 100) });
      save(); toast('Configurações salvas ✓'); render();
    },
    export: async () => {
      const name = `missao-pmpr-backup-${today()}.json`;
      const blob = new Blob([JSON.stringify(S)], { type: 'application/json' });
      try {
        const file = new File([blob], name, { type: 'application/json' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'Backup Missão PMPR' }); return; }
      } catch (e) { if (e && e.name === 'AbortError') return; }
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000); toast('Backup baixado ✓');
    },
    install: async () => { if (!deferredPrompt) return; deferredPrompt.prompt(); await deferredPrompt.userChoice; deferredPrompt = null; render(); },
    reset: () => { if (confirm('Tem certeza? Isso apaga TODOS os seus registros deste aparelho.') && confirm('Última confirmação: apagar tudo?')) { S = defaults(); save(); location.hash = '#/inicio'; render(); toast('Dados apagados'); } },
  };
  const CHG = {
    timerSubj: el => { S.timer.subjectId = el.value; save(); },
    timerTipo: el => { S.timer.tipo = el.value; save(); },
    histFilter: el => { S.ui.histFilter = el.value; save(); render(); },
    erroFilter: el => { S.ui.erroFilter = el.value; save(); render(); },
    topic: el => { const s = subjById(el.dataset.s), t = s && s.topics.find(x => x.id === el.dataset.t); if (t) { t.done = el.checked; save(); render(); } },
    etapa: el => { S.etapas[el.dataset.id] = el.checked; save(); render(); },
    import: el => {
      const f = el.files && el.files[0]; if (!f) return;
      const rd = new FileReader();
      rd.onload = () => {
        try {
          const data = JSON.parse(rd.result);
          if (!data || !Array.isArray(data.subjects) || !Array.isArray(data.logs)) throw new Error('formato');
          if (!confirm(`Importar backup com ${data.logs.length} estudos? Isso SUBSTITUI os dados deste aparelho.`)) return;
          S = hydrate(data); save(); render(); toast('Backup importado ✓');
        } catch (e) { toast('Arquivo inválido. Use um backup exportado pelo app.'); }
      };
      rd.readAsText(f); el.value = '';
    },
  };
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-act]');
    if (!el || el.disabled) return;
    const fn = ACT[el.dataset.act];
    if (fn) { e.preventDefault(); fn(el, e); }
  });
  document.addEventListener('change', e => { const el = e.target.closest('[data-chg]'); if (el && CHG[el.dataset.chg]) CHG[el.dataset.chg](el, e); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeSheet();
    if (e.key === 'Enter' && e.target.id && e.target.id.startsWith('nt-')) { e.preventDefault(); ACT.addTopic({ dataset: { s: e.target.id.slice(3) } }); }
  });
  $('#btnQuickAdd').addEventListener('click', () => openLogForm());
  $('#timerFloat').addEventListener('click', () => { location.hash = '#/estudar'; });

  /* ---------------- instalação (PWA) ---------------- */
  let deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredPrompt = e; if (route === 'config') render(); });
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

  buildNav();
  render();
})();
