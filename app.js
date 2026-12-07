{
/* ================= armazenamento ================= */
const KEY = 'crescer.v1';
let S = null;
try { const t = localStorage.getItem(KEY); if (t) S = JSON.parse(t); } catch (e) { S = null; }
if (!S || !S.v) S = gerarDemo();
if (S.clinica && S.clinica.nome === 'Clínica Crescer') S.clinica.nome = 'Clínica Espaço Desenvolver';
// versão 2: anamnese, protocolos externos, devolutiva e planejamento semanal
if ((S.v || 1) < 2) { if (S.demo) { const sg = S.sugestoes; S = gerarDemo(); if (sg) S.sugestoes = sg; } S.v = 2; }
// versões 3 e 4: tipo de ajuda, fases e critério; devolutiva por área ou conjunta
if (S.v < 5) { if (S.demo) { const sg = S.sugestoes, pf = S.profs; S = gerarDemo(); if (sg) S.sugestoes = sg; S.profs.forEach(p => { const o = pf.find(x => x.id === p.id); if (o) { p.pin = o.pin; if (o.foto) p.foto = o.foto; } }); } S.v = 5; }
if (S.v < 4) { if (S.demo) { const sg = S.sugestoes; S = gerarDemo(); if (sg) S.sugestoes = sg; } S.v = 4; }
['anamneses', 'protExt', 'devolutivas', 'planos'].forEach(k => { if (!Array.isArray(S[k])) S[k] = []; });
if (!S.clinica.crit) S.clinica.crit = { pct: 80, n: 3 };
const LISTAS = ['agenda', 'sessoes', 'aplicacoes', 'metas', 'equipe', 'familia', 'anamneses', 'protExt', 'devolutivas', 'planos'];
let avisouSave = false;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { if (!avisouSave && typeof document !== 'undefined' && document.body) { avisouSave = true; setTimeout(() => toast('Este navegador não permite salvar: as alterações valem só até fechar a página'), 500); } } };
save();

const UI = { me: null, view: 'inicio', pid: null, tab: 'resumo', agWeek: 0, agFilter: 'meus', agDay: null, pFilter: 'todos', q: '', pinProf: null, pin: '', evoFilter: 'todas', relPer: 90, relArea: 'todas' };
try { UI.me = sessionStorage.getItem('crescer.me'); if (UI.me && !S.profs.some(p => p.id === UI.me)) UI.me = null; } catch (e) {}

/* ================= utilidades ================= */
const $ = (s, r = document) => r.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const pd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const hoje = () => ymd(new Date());
const addDays = (s, n) => { const d = pd(s); d.setDate(d.getDate() + n); return ymd(d); };
const diffDays = (a, b) => Math.round((pd(b) - pd(a)) / 864e5);
const DS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const DSL = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const MS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const fmtD = s => { const d = pd(s); return `${DS[d.getDay()]}, ${d.getDate()} ${MS[d.getMonth()]}`; };
const fmtDY = s => s ? s.split('-').reverse().join('/') : '';
const toMin = h => { const [a, b] = h.split(':').map(Number); return a * 60 + b; };
const fromMin = m => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
const nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const mondayOf = s => { const d = pd(s); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return ymd(d); };
function idade(n, curta) {
  if (!n) return '';
  const b = pd(n), t = new Date();
  let m = (t.getFullYear() - b.getFullYear()) * 12 + t.getMonth() - b.getMonth();
  if (t.getDate() < b.getDate()) m--;
  const a = Math.floor(m / 12), r = m % 12;
  if (curta) return a ? `${a}a${r ? ` ${r}m` : ''}` : `${r}m`;
  return a ? `${a} ano${a > 1 ? 's' : ''}${r ? ` e ${r} ${r > 1 ? 'meses' : 'mês'}` : ''}` : `${r} ${r === 1 ? 'mês' : 'meses'}`;
}
const sigla = () => String(S.clinica.nome || '').split(' ').filter(w => w && !/^cl[ií]nica$/i.test(w)).slice(0, 2).map(w => w[0]).join('').toUpperCase() || 'C';
const LOGO = (cls = '') => `<svg class="logo-svg ${cls}" viewBox="20 55 375 285" role="img" aria-label="Logo ${esc(S.clinica.nome)}"><polygon points="28,320 40,331 88,262 76,251" fill="#f6cd5c"/><path d="M95 332V252h73v80z" fill="#6ec3dc"/><circle cx="131.5" cy="298" r="17" fill="#fff"/><path d="M95 252v-6a36.5 34 0 0 1 73 0v6z" fill="#e64c6c"/><path d="M192 332V206h126v126zM233 332v-39a22 22 0 0 1 44 0v39z" fill="#1fb3a3" fill-rule="evenodd"/><rect x="177" y="193" width="156" height="13" fill="#f6cd5c"/><path d="M213 193v-72h85v72zM244 188v-20a11 11 0 0 1 22 0v20z" fill="#1fb3a3" fill-rule="evenodd"/><polygon points="197,121 255.5,64 314,121" fill="#e64c6c"/><circle cx="360" cy="302" r="27" fill="#9a5aa6"/></svg>`;
const ini = n => String(n || '?').split(' ').filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
const PAL = ['#0f7f80', '#6650c4', '#d06b3f', '#2b8fbd', '#b04f7b', '#4f8a3c', '#b8861f', '#556cd6', '#8a5a3c'];
const corP = id => { let h = 0; for (const c of String(id)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return PAL[h % PAL.length]; };
const prof = id => S.profs.find(p => p.id === id) || { nome: 'Profissional removido', area: 'fono', cor: '#888', id };
const pac = id => S.pacientes.find(p => p.id === id);
const modelo = id => S.modelos.find(m => m.id === id);
const me = () => prof(UI.me);
const primeiro = n => String(n).split(' ')[0];
const areaTag = a => `<span class="tag ${a === 'multi' ? '' : a}">${esc(AREAS[a]?.curto || a)}</span>`;
const STATUS = { agendado: ['Agendado', ''], confirmado: ['Confirmado', 'fono'], realizado: ['Realizado', 'ok'], falta: ['Falta', 'bad'], cancelado: ['Cancelado', ''] };
const stTag = s => `<span class="tag ${STATUS[s][1]}">${STATUS[s][0]}</span>`;
const itensDe = m => m.grupos.flatMap(g => g.itens);
const pctAp = (ap, m) => { const it = itensDe(m); if (!it.length) return 0; let s = 0; it.forEach(i => s += ap.resp[i.id] || 0); return Math.round(s / (it.length * 3) * 100); };
const tipoAg = a => a.tipo || 'sessao';
const desc = (a, b) => a.data < b.data ? 1 : -1;
const anaDe = pid => S.anamneses.filter(x => x.pac === pid).sort(desc)[0];
// no domingo, o planejamento já é da semana que começa amanhã
const semanaAtual = () => { const t = hoje(); return pd(t).getDay() === 0 ? addDays(t, 1) : mondayOf(t); };
const planoDe = (pid, pr) => S.planos.filter(x => x.pac === pid && x.prof === pr).sort((a, b) => a.semana < b.semana ? 1 : -1)[0];
const planoSemana = (pid, pr) => { const x = planoDe(pid, pr); return x && x.semana === semanaAtual() ? x : null; };
function origemTxt(g) {
  const o = g.origem || ''; if (!o) return '';
  if (o === 'anamnese') return 'Anamnese';
  if (o === 'clinica') return 'Observação clínica';
  if (o.startsWith('ext:')) { const x = S.protExt.find(e => 'ext:' + e.id === o); return x ? x.nome : 'Protocolo'; }
  return modelo(o)?.nome || '';
}
/* ---- fases, critério de aquisição e desempenho ---- */
const FASE_N = Object.fromEntries(FASES);
const faseDe = g => g.status === 'atingida' ? 'adquirido' : (g.fase || 'intervencao');
const faseTag = g => { const f = faseDe(g); return `<span class="tag fase f-${f}">${FASE_N[f]}</span>`; };
const proxFase = f => (FASES[FASES.findIndex(x => x[0] === f) + 1] || [])[0];
const critDe = g => ({ pct: g.critPct || S.clinica.crit.pct, n: g.critN || S.clinica.crit.n });
const totT = t => t.a + t.h + t.e;
const indep = t => totT(t) ? Math.round(t.a / totT(t) * 100) : null;
const ajTxt = aj => AJUDAS.filter(([k]) => aj?.[k]).map(([k, , s]) => `${s} ${aj[k]}`).join(' · ');
// registros de uma meta em todas as sessões, do mais antigo para o mais recente
const regMeta = gid => S.sessoes.filter(s => (s.alvos || []).some(a => a.meta === gid && totT(a))).sort((a, b) => a.data < b.data ? -1 : 1).map(s => ({ ...s.alvos.find(a => a.meta === gid), data: s.data, fatores: s.fatores || [] }));
function critStatus(g) {
  const f = faseDe(g); if (!['intervencao', 'manutencao', 'generalizacao'].includes(f)) return null;
  const c = critDe(g), r = regMeta(g.id).filter(x => !g.faseDesde || x.data > g.faseDesde);
  let seq = 0; for (let i = r.length - 1; i >= 0 && indep(r[i]) >= c.pct; i--) seq++;
  return { ok: seq >= c.n, seq: Math.min(seq, c.n), c, prox: proxFase(f), n: r.length };
}
function critHtml(g, botao = true) {
  const st = critStatus(g); if (!st) return '';
  if (st.ok) return `<div class="crit ok">${icon('check')}<span><b>Critério cumprido:</b> ${st.c.pct}% ou mais sem ajuda em ${st.c.n} sessões seguidas.</span>${botao ? `<button class="btn sm pri" data-a="avancar" data-id="${g.id}">Avançar para ${FASE_N[st.prox]}</button>` : ''}</div>`;
  return `<div class="crit"><span class="dots">${Array.from({ length: st.c.n }, (_, i) => `<i class="${i < st.seq ? 'on' : ''}"></i>`).join('')}</span><span>${st.seq} de ${st.c.n} sessões seguidas com ${st.c.pct}% ou mais sem ajuda</span></div>`;
}
function avancarMeta(id) {
  const g = S.metas.find(x => x.id === id), nx = proxFase(faseDe(g)); if (!nx) return;
  g.fase = nx; g.faseDesde = hoje();
  if (nx === 'adquirido') { g.status = 'atingida'; g.progresso = 100; } else g.progresso = Math.max(g.progresso, { manutencao: 70, generalizacao: 85 }[nx] || g.progresso);
  save(); toast(nx === 'adquirido' ? 'Meta adquirida' : `Meta em ${FASE_N[nx].toLowerCase()}`);
}
function marcarRealizado(pid, tipo, agId) {
  const a = agId ? S.agenda.find(x => x.id === agId) : S.agenda.find(x => x.pac === pid && x.prof === UI.me && tipoAg(x) === tipo && x.data === hoje() && ['agendado', 'confirmado'].includes(x.status));
  if (a && a.data <= hoje()) a.status = 'realizado';
}
const ACAO_AG = { sessao: ['Iniciar sessão', 'sessao', 'play'], anamnese: ['Preencher anamnese', 'agAnamnese', 'edit'], avaliacao: ['Aplicar protocolo', 'agAvaliar', 'clip'], devolutiva: ['Registrar devolutiva', 'agDevolutiva', 'msg'] };
const tipoTag = a => tipoAg(a) === 'sessao' ? '' : `<span class="tag tipo">${TIPOS[tipoAg(a)]}</span>`;
const apsDe = (pid, mid) => S.aplicacoes.filter(a => a.pac === pid && a.modelo === mid).sort((a, b) => a.data < b.data ? -1 : 1);

const IC = {
  home: 'M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z', cal: 'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4', users: 'M16 20v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 20v-1a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8',
  clip: 'M9 3h6v4H9zM9 5H5v16h14V5h-4M8.5 13l2.5 2.5 4.5-5', sliders: 'M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1M15 4v4M9 10v4M17 16v4',
  lock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4', camera: 'M4 8h3l2-3h6l2 3h3v12H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8', plus: 'M12 5v14M5 12h14', search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14M20 20l-4-4', play: 'M7 4.5v15l12-7.5z',
  check: 'M5 12.5l4.5 4.5L19 7.5', x: 'M6 6l12 12M18 6 6 18', clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 7v5l3.5 2', left: 'M15 6l-6 6 6 6', right: 'M9 6l6 6-6 6',
  file: 'M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h6', msg: 'M4 5h16v11H9l-5 4z', target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 16.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9M12 12.01V12',
  chart: 'M4 4v16h16M8 15l3.5-4 3 3L20 8', heart: 'M12 20s-7.5-4.5-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.5 12 20 12 20z', edit: 'M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14', copy: 'M9 9h11v11H9zM5 15H4V4h11v1', print: 'M7 9V3h10v6M7 17H4v-8h16v8h-3M7 14h10v7H7z', book: 'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11',
  alert: 'M12 3.5 2.5 20h19zM12 10v4.5M12 17.2v.1', star: 'M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z', down: 'M12 3v12M7 10l5 5 5-5M4 20h16', up: 'M12 16V4M7 9l5-5 5 5M4 20h16',
  pause: 'M8 5v14M16 5v14', mic: 'M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7', undo: 'M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3', whats: 'M4 20l1.3-4A8 8 0 1 1 8 18.7zM9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a4 4 0 0 1-1.8-1.8l.8-1-1-2z'
};
const icon = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[n]}"/></svg>`;

let toastT;
function toast(msg) { let t = $('#toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); } t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, 2600); }
async function copiar(txt) { try { await navigator.clipboard.writeText(txt); toast('Copiado'); } catch (e) { const ta = document.createElement('textarea'); ta.value = txt; document.body.append(ta); ta.select(); try { document.execCommand('copy'); toast('Copiado'); } catch (e2) { toast('Selecione e copie o texto manualmente'); } ta.remove(); } }

/* ================= ditado por voz ================= */
// Usa o reconhecimento de fala do navegador (Chrome/Android). Precisa de internet.
const SR = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);
let REC = null, recBtn = null;
function vozInit() {
  if (!SR) return;
  document.querySelectorAll('textarea:not([data-voz]):not([readonly])').forEach(ta => {
    ta.dataset.voz = '1';
    const w = document.createElement('span'); w.className = 'vozw'; ta.before(w); w.append(ta);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'mic'; b.dataset.a = 'voz'; b.title = 'Ditar por voz'; b.setAttribute('aria-label', 'Ditar por voz'); b.innerHTML = icon('mic'); w.append(b);
  });
}
function vozParar() { try { REC && REC.stop(); } catch (e) {} }
function voz(btn) {
  const ta = btn.parentElement.querySelector('textarea');
  if (REC) { const mesmo = recBtn === btn; vozParar(); if (mesmo) return; }
  const r = new SR(); r.lang = 'pt-BR'; r.continuous = true; r.interimResults = false;
  r.onresult = e => {
    if (!ta.isConnected) { vozParar(); return; }
    for (let i = e.resultIndex; i < e.results.length; i++) {
      if (!e.results[i].isFinal) continue;
      let t = e.results[i][0].transcript.trim(); if (!t) continue;
      const v = ta.value.replace(/\s+$/, '');
      if (!v || /[.!?:\n]$/.test(v)) t = t.charAt(0).toUpperCase() + t.slice(1);
      ta.value = v ? v + (/\n$/.test(ta.value) ? '' : ' ') + t : t;
      ta.dispatchEvent(new Event('input', { bubbles: true }));
    }
  };
  r.onerror = e => toast({ 'not-allowed': 'Permita o uso do microfone para ditar', 'service-not-allowed': 'Permita o uso do microfone para ditar', network: 'O ditado precisa de internet', 'no-speech': 'Não ouvi nada. Toque no microfone e fale.', 'audio-capture': 'Microfone não encontrado' }[e.error] || 'Não foi possível ditar agora');
  r.onend = () => { btn.classList.remove('on'); btn.setAttribute('aria-label', 'Ditar por voz'); if (REC === r) { REC = null; recBtn = null; } };
  try { r.start(); } catch (e) { toast('Não foi possível ditar agora'); return; }
  REC = r; recBtn = btn; btn.classList.add('on'); btn.setAttribute('aria-label', 'Parar ditado'); toast('Pode falar. Toque de novo no microfone para parar.');
}
if (SR && typeof MutationObserver !== 'undefined') { let vt; new MutationObserver(() => { clearTimeout(vt); vt = setTimeout(vozInit, 30); }).observe(document.documentElement, { childList: true, subtree: true }); }

/* ================= modal ================= */
let modalCb = {};
function modal({ titulo, corpo, rodape = '', wide = false, ok = null }) {
  fecharModal();
  const bg = document.createElement('div'); bg.className = 'modal-bg'; bg.id = 'mbg';
  bg.innerHTML = `<div class="modal ${wide ? 'wide' : ''}" role="dialog" aria-modal="true" aria-label="${esc(titulo)}"><div class="mh"><h2>${esc(titulo)}</h2><button class="btn ghost icon" data-a="mclose" aria-label="Fechar">${icon('x')}</button></div><div class="mb">${corpo}</div>${rodape ? `<div class="mf">${rodape}</div>` : ''}</div>`;
  bg.addEventListener('click', e => { if (e.target === bg) fecharModal(); });
  document.body.append(bg);
  modalCb.ok = ok;
  const f = bg.querySelector('input:not([type=checkbox]):not([type=radio]),select,textarea'); if (f && window.innerWidth > 900) f.focus();
  return bg;
}
function fecharModal() { if ($('#mbg')) vozParar(); $('#mbg')?.remove(); modalCb = {}; }
function confirmar(msg, okTxt, fn, perigo = true) {
  modal({ titulo: 'Confirmar', corpo: `<p>${esc(msg)}</p>`, rodape: `<button class="btn" data-a="mclose">Voltar</button><button class="btn ${perigo ? 'danger' : 'pri'}" data-a="mok">${esc(okTxt)}</button>`, ok: fn });
}
const form = el => Object.fromEntries(new FormData(el).entries());

/* ================= tela de bloqueio ================= */
function telaBloqueio() {
  const p = UI.pinProf ? prof(UI.pinProf) : null;
  document.getElementById('root').innerHTML = `<div class="lock">
  <section class="hero"><div><div class="row" style="gap:12px"><div class="logo" style="margin:0"><div class="mark">${LOGO()}</div></div><b style="font-size:18px">${esc(S.clinica.nome)}</b></div>
   <h1 style="margin-top:28px">Cada sessão registrada, cada avanço visível.</h1><p>Agenda, anamnese, protocolos, plano terapêutico e orientações à família da fono e da psicologia infantil, no tablet de cada profissional.</p></div>
   <div class="logo-hero">${LOGO()}</div>
   <p class="tiny" style="opacity:.7">${S.demo ? 'Versão de demonstração com pacientes fictícios. PIN de teste: 1234. Use o botão Sugestão para anotar o que falta.' : 'Os dados ficam salvos neste tablet.'}</p></section>
  <section class="pick"><div class="row sp"><h2>Quem vai atender?</h2><a class="btn sm" href="fluxo.html">${icon('book')}Como o app funciona</a></div>
   <div class="profs">${S.profs.map(x => `<button class="prof ${UI.pinProf === x.id ? 'on' : ''}" data-a="pickProf" data-id="${x.id}">${avProf(x)}<span><b>${esc(x.nome)}</b><span class="small muted">${esc(AREAS[x.area].nome)}</span></span></button>`).join('')}</div>
   ${p ? `<div class="stack" style="align-items:center;margin-top:10px"><b>PIN de ${esc(primeiro(p.nome))}</b><div class="pin" id="pin">${[0, 1, 2, 3].map(i => `<i class="${UI.pin.length > i ? 'f' : ''}"></i>`).join('')}</div>
   <div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-a="pinKey" data-k="${n}">${n}</button>`).join('')}<button data-a="pinKey" data-k="c" aria-label="Apagar" style="font-size:16px">Apagar</button><button data-a="pinKey" data-k="0">0</button><span></span></div></div>` : '<p class="muted">Toque no seu nome para entrar.</p>'}
  </section></div>`;
}
function arteBloqueio() {
  return `<svg class="art" viewBox="0 0 440 300" aria-hidden="true"><defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fd0c8"/><stop offset="1" stop-color="#17908f"/></linearGradient><linearGradient id="g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b8a8ff"/><stop offset="1" stop-color="#6a52cf"/></linearGradient></defs>
  <ellipse cx="220" cy="280" rx="190" ry="14" fill="#000" opacity=".18"/>
  <path d="M40 60a40 40 0 0 1 40-40h170a40 40 0 0 1 40 40v70a40 40 0 0 1-40 40H120l-46 36 10-36h-4a40 40 0 0 1-40-40z" fill="url(#g1)"/>
  <path d="M60 40a30 30 0 0 1 30-28h150" stroke="#fff" stroke-opacity=".45" stroke-width="5" fill="none" stroke-linecap="round"/>
  <circle cx="115" cy="95" r="13" fill="#fff"/><circle cx="165" cy="95" r="13" fill="#fff" opacity=".85"/><circle cx="215" cy="95" r="13" fill="#fff" opacity=".7"/>
  <path d="M200 150a36 36 0 0 1 36-36h132a36 36 0 0 1 36 36v54a36 36 0 0 1-36 36h-6l8 34-42-34h-92a36 36 0 0 1-36-36z" fill="url(#g2)"/>
  <path d="M214 140a24 24 0 0 1 24-22h110" stroke="#fff" stroke-opacity=".4" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M302 210s-30-17-30-38a16 16 0 0 1 30-8 16 16 0 0 1 30 8c0 21-30 38-30 38z" fill="#f4b63f"/>
  <path d="M286 162a10 10 0 0 1 12-4" stroke="#fff" stroke-opacity=".6" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`;
}

/* ================= casca ================= */
const NAV = [['inicio', 'Início', 'home'], ['agenda', 'Agenda', 'cal'], ['pacientes', 'Pacientes', 'users'], ['modelos', 'Protocolos', 'clip'], ['config', 'Ajustes', 'sliders']];
function render() {
  if (!UI.me) return telaBloqueio();
  const m = me();
  const v = { inicio: vInicio, agenda: vAgenda, pacientes: vPacientes, paciente: vPaciente, modelos: vModelos, config: vConfig }[UI.view] || vInicio;
  const r = v();
  document.getElementById('root').innerHTML = `<div class="app">
  <nav class="side" aria-label="Menu"><div class="logo"><div class="mark">${LOGO()}</div><b>${esc(S.clinica.nome)}</b></div>
   ${NAV.map(([k, l, i]) => `<button class="nav ${UI.view === k || (k === 'pacientes' && UI.view === 'paciente') ? 'on' : ''}" data-a="nav" data-v="${k}">${icon(i)}<span>${l}</span></button>`).join('')}
   <div class="grow"></div><button class="nav lockbtn" data-a="sair">${icon('lock')}<span>Bloquear</span></button></nav>
  <div class="main"><header class="top"><div class="title">${r.titulo}</div>
   <button class="btn" data-a="sugestao" title="Anotar o que falta ou o que pode melhorar">${icon('msg')}<span class="hide-sm">Sugestão</span></button>
   <button class="btn pri" data-a="novoMenu">${icon('plus')}<span>Novo</span></button>
   <button class="me" data-a="meuPerfil" title="Meu perfil: foto, PIN e bloquear" style="cursor:pointer">${avProf(m, 'sm')}<span class="tx"><b>${esc(primeiro(m.nome))}</b><span>${esc(AREAS[m.area].curto)}</span></span></button></header>
  <main class="content" id="view">${r.html}</main></div></div>`;
  r.depois && r.depois();
}

/* ================= início ================= */
function alertas() {
  const out = [], t = hoje(), dias = +S.clinica.reavaliacaoDias || 90;
  const meus = S.pacientes.filter(p => p.status === 'ativo' && p.profs.includes(UI.me));
  for (const p of meus) {
    const mids = [...new Set(S.aplicacoes.filter(a => a.pac === p.id).map(a => a.modelo))];
    const prx = etapas(p).find(x => !x.ok);
    if (prx && prx.k !== 'sessoes' && !(prx.k === 'devolutiva' && me().area !== 'multi' && !devPendentes(p).includes(me().area) && devFeitas(p).length)) out.push({ tipo: 'info', pid: p.id, txt: `<b>${esc(p.nome)}</b>: próximo passo é ${{ anamnese: 'a anamnese', avaliacao: 'a avaliação com protocolos', plano: 'montar o plano terapêutico', devolutiva: 'a devolutiva à família' }[prx.k]}`, sub: 'Abra a ficha para ver as etapas do acompanhamento.', ic: 'clip' });
    for (const mid of mids) {
      const m = modelo(mid); if (!m) continue;
      if (m.area !== 'multi' && m.area !== me().area) continue;
      const ult = apsDe(p.id, mid).at(-1); const d = diffDays(ult.data, t);
      if (d > dias) out.push({ tipo: 'warn', pid: p.id, txt: `<b>${esc(p.nome)}</b>: reaplicar o protocolo "${esc(m.nome)}"`, sub: `Última aplicação há ${d} dias (intervalo da clínica: ${dias}).` });
    }
    for (const g of S.metas.filter(g => g.pac === p.id && g.status === 'andamento' && (g.prof === UI.me || g.area === me().area))) { const st = critStatus(g); if (st?.ok) out.push({ tipo: 'info', pid: p.id, txt: `<b>${esc(p.nome)}</b> cumpriu o critério: ${esc(g.texto)}`, sub: `${st.c.pct}% sem ajuda em ${st.c.n} sessões seguidas. Avalie passar para ${FASE_N[st.prox].toLowerCase()} no planejamento.`, ic: 'star' }); }
    const semAss = S.sessoes.filter(s => s.pac === p.id && s.prof === UI.me && s.freq === null).length;
    if (semAss) out.push({ tipo: 'warn', pid: p.id, txt: `<b>${esc(p.nome)}</b>: ${semAss} frequência${semAss > 1 ? 's' : ''} sem assinatura`, sub: 'Peça para o responsável assinar na próxima vez que vier. Fica na aba Evolução.' });
    const passados = S.agenda.filter(a => a.pac === p.id && a.data < t && a.status !== 'cancelado').sort((a, b) => a.data < b.data ? 1 : -1);
    if (passados.length >= 2 && passados[0].status === 'falta' && passados[1].status === 'falta') out.push({ tipo: 'bad', pid: p.id, txt: `<b>${esc(p.nome)}</b>: 2 faltas seguidas`, sub: `Vale contatar ${esc(p.responsaveis[0]?.nome || 'o responsável')}.` });
    const n = pd(p.nasc), prox = new Date(new Date().getFullYear(), n.getMonth(), n.getDate()); const dd = Math.round((prox - pd(t)) / 864e5);
    if (dd >= 0 && dd <= 7) out.push({ tipo: 'info', pid: p.id, txt: `<b>${esc(p.nome)}</b> faz aniversário ${dd === 0 ? 'hoje' : `em ${dd} dia${dd > 1 ? 's' : ''}`}`, sub: fmtD(ymd(prox)), ic: 'star' });
  }
  const lim = addDays(t, -21);
  for (const a of S.agenda.filter(a => a.prof === UI.me && a.data >= lim && (a.data < t || (a.data === t && toMin(a.hora) + a.dur < nowMin())))) {
    if (a.status === 'realizado' && tipoAg(a) === 'sessao' && !S.sessoes.some(s => s.ag === a.id)) out.push({ tipo: 'warn', ag: a.id, txt: `Evolução não registrada: <b>${esc(pac(a.pac)?.nome)}</b>`, sub: `${fmtD(a.data)}, ${a.hora}` });
    if (a.status === 'agendado' || a.status === 'confirmado') out.push({ tipo: 'warn', ag: a.id, txt: `Atualize o status: <b>${esc(pac(a.pac)?.nome)}</b>`, sub: `${fmtD(a.data)}, ${a.hora} — realizado ou falta?` });
  }
  const ordem = { bad: 0, warn: 1, info: 2 };
  return out.sort((a, b) => ordem[a.tipo] - ordem[b.tipo]);
}
function proximo() {
  const t = hoje(), nm = nowMin();
  return S.agenda.filter(a => a.prof === UI.me && ['agendado', 'confirmado'].includes(a.status) && (a.data > t || (a.data === t && toMin(a.hora) + a.dur > nm)))
    .sort((a, b) => (a.data + a.hora) < (b.data + b.hora) ? -1 : 1)[0];
}
function vInicio() {
  const m = me(), t = hoje(), h = new Date().getHours();
  const saud = h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
  const hojeAg = S.agenda.filter(a => a.prof === UI.me && a.data === t && a.status !== 'cancelado').sort((a, b) => a.hora < b.hora ? -1 : 1);
  const nx = proximo(); const al = alertas();
  const ws = mondayOf(t), we = addDays(ws, 6);
  const semana = S.agenda.filter(a => a.prof === UI.me && a.data >= ws && a.data <= we && a.status !== 'cancelado').length;
  const ult30 = S.agenda.filter(a => a.prof === UI.me && a.data >= addDays(t, -30) && a.data < t);
  const real = ult30.filter(a => a.status === 'realizado').length, falt = ult30.filter(a => a.status === 'falta').length;
  const meusL = S.pacientes.filter(p => p.status === 'ativo' && p.profs.includes(UI.me)), meus = meusL.length;
  const plTot = meusL.length, semPlano = meusL.filter(p => !planoSemana(p.id, UI.me));
  let nxHtml = '<div class="empty">Nenhum atendimento futuro na sua agenda.</div>';
  if (nx) {
    const p = pac(nx.pac); const metas = S.metas.filter(g => g.pac === p.id && g.status === 'andamento' && (g.area === m.area || g.area === 'multi')).slice(0, 3);
    const ult = S.sessoes.filter(s => s.pac === p.id).sort((a, b) => a.data < b.data ? 1 : -1)[0];
    nxHtml = `<section class="next" aria-label="Próximo atendimento"><div><div class="when">${nx.hora}<small>${nx.data === t ? 'hoje' : fmtD(nx.data)} · ${esc(nx.sala)}</small></div></div>
     <div><span class="tiny" style="opacity:.75;font-weight:800">PRÓXIMO ATENDIMENTO${tipoAg(nx) !== 'sessao' ? ' · ' + TIPOS[tipoAg(nx)].toUpperCase() : ''}</span><h2>${esc(p.nome)}</h2><p class="meta">${idade(p.nasc)} · ${esc(p.diagnostico)}</p>
     ${ult ? `<p class="small" style="opacity:.8;margin-top:8px">Última sessão (${fmtD(ult.data)}, ${esc(primeiro(prof(ult.prof).nome))}): ${esc(ult.texto.slice(0, 140))}${ult.texto.length > 140 ? '…' : ''}</p>` : ''}
     ${metas.length ? `<div class="goals">${metas.map(g => `<div><div class="row sp small"><span>${esc(g.texto)}</span><b>${g.progresso}%</b></div><div class="bar"><i style="width:${g.progresso}%"></i></div></div>`).join('')}</div>` : ''}
     <div class="acts">${ACAO_AG[tipoAg(nx)] ? `<button class="btn acc" data-a="${ACAO_AG[tipoAg(nx)][1]}" data-ag="${nx.id}">${icon(ACAO_AG[tipoAg(nx)][2])}${ACAO_AG[tipoAg(nx)][0]}</button>` : ''}<button class="btn" data-a="abrirPac" data-id="${p.id}">Abrir ficha</button></div></div></section>`;
  }
  return {
    titulo: 'Início',
    html: `<div class="hello"><div><h1>${saud}, ${esc(primeiro(m.nome))}</h1><p class="muted">${DSL[new Date().getDay()]}, ${new Date().getDate()} de ${['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'][new Date().getMonth()]}</p></div></div>
    <div class="grid2"><div>${nxHtml}
     <div class="stats"><div class="stat"><b>${meus}</b><span>pacientes ativos</span></div><div class="stat"><b>${semana}</b><span>atendimentos na semana</span></div><div class="stat"><b>${real + falt ? Math.round(real / (real + falt) * 100) + '%' : '—'}</b><span>presença em 30 dias</span></div></div>
     <div class="card"><div class="sec-h"><h3 style="margin:0">Hoje</h3><button class="btn sm" data-a="nav" data-v="agenda">Ver agenda</button></div>
      ${hojeAg.length ? `<div class="tl">${hojeAg.map(a => { const p = pac(a.pac); const passou = toMin(a.hora) + a.dur < nowMin(); return `<div class="it ${passou ? 'past' : ''}" data-a="verAg" data-id="${a.id}" role="button" tabindex="0"><span class="h">${a.hora}</span><span><b>${esc(p?.nome)}</b><span class="small muted" style="display:block">${idade(p?.nasc, 1)} · ${esc(a.sala)} · ${a.dur} min</span></span>${tipoTag(a)}${stTag(a.status)}</div>`; }).join('')}</div>` : '<div class="empty">Sem atendimentos hoje.</div>'}</div></div>
     <div class="card"><div class="sec-h"><h3 style="margin:0">Planejamento da semana</h3><span class="small muted">${plTot - semPlano.length} de ${plTot} planejados</span></div><p class="small muted" style="margin-bottom:10px">Revise o que já foi feito e escolha o que vai aplicar com cada paciente nesta semana.</p>${semPlano.length ? `<div class="chips">${semPlano.map(p => `<button class="chip" data-a="planejar" data-id="${p.id}">${icon('edit')}${esc(p.nome)}</button>`).join('')}</div>` : '<div class="empty">Todos os pacientes já estão planejados.</div>'}</div>
     <div class="card"><h3>Atenção</h3><div class="stack">${al.length ? al.slice(0, 12).map(x => `<button class="alert ${x.tipo}" data-a="${x.ag ? 'verAg' : 'abrirPac'}" data-id="${x.ag || x.pid}">${icon(x.ic || (x.tipo === 'info' ? 'clip' : 'alert'))}<span><span style="display:block">${x.txt}</span><span class="small muted">${esc(x.sub)}</span></span></button>`).join('') : '<div class="empty">Tudo em dia.</div>'}</div></div></div>`
  };
}

/* ================= agenda ================= */
const H0 = 7, H1 = 20, HH = 60;
function agFiltrada() {
  const f = UI.agFilter;
  return S.agenda.filter(a => f === 'todos' ? true : f === 'meus' ? a.prof === UI.me : a.prof === f);
}
function vAgenda() {
  const ws = addDays(mondayOf(hoje()), UI.agWeek * 7), dias = [0, 1, 2, 3, 4, 5].map(i => addDays(ws, i)), t = hoje();
  if (!UI.agDay || !dias.includes(UI.agDay)) UI.agDay = dias.includes(t) ? t : dias[0];
  const ag = agFiltrada().filter(a => a.data >= dias[0] && a.data <= dias[5]);
  const d1 = pd(dias[0]), d6 = pd(dias[5]);
  const range = `${d1.getDate()} ${MS[d1.getMonth()]} – ${d6.getDate()} ${MS[d6.getMonth()]} ${d6.getFullYear()}`;
  const ev = a => { const p = pac(a.pac), pr = prof(a.prof), top = (toMin(a.hora) - H0 * 60) / 60 * HH, hgt = a.dur / 60 * HH - 3; return `<button class="ev ${a.status}" style="--c:${esc(pr.cor)};top:${top}px;height:${hgt}px" data-a="verAg" data-id="${a.id}"><b>${esc(p?.nome || '?')}</b>${tipoAg(a) !== 'sessao' ? TIPOS[tipoAg(a)] + ' · ' : ''}${a.hora} · ${esc(primeiro(pr.nome))}</button>`; };
  const nm = nowMin(); const nowTop = (nm - H0 * 60) / 60 * HH;
  const semana = `<div class="week" style="--days:6;--hh:${HH}px"><div class="corner"></div>${dias.map(d => { const x = pd(d); return `<div class="dh ${d === t ? 'today' : ''}">${DS[x.getDay()]}<small>${x.getDate()}</small></div>`; }).join('')}
    <div class="hours">${Array.from({ length: H1 - H0 }, (_, i) => `<div>${pad(H0 + i)}h</div>`).join('')}</div>
    ${dias.map(d => `<div class="daycol ${d === t ? 'today' : ''}" style="height:${(H1 - H0) * HH}px" data-a="novoAgEm" data-d="${d}">${ag.filter(a => a.data === d).map(ev).join('')}${d === t && nm > H0 * 60 && nm < H1 * 60 ? `<div class="nowline" style="top:${nowTop}px"></div>` : ''}</div>`).join('')}</div>`;
  const doDia = ag.filter(a => a.data === UI.agDay).sort((a, b) => a.hora < b.hora ? -1 : 1);
  const lista = `<div class="dayview"><div class="chips scroll">${dias.map(d => { const x = pd(d); return `<button class="chip ${d === UI.agDay ? 'on' : ''}" data-a="agDay" data-d="${d}">${DS[x.getDay()]} ${x.getDate()}</button>`; }).join('')}</div>
   <div class="card">${doDia.length ? `<div class="tl">${doDia.map(a => { const p = pac(a.pac), pr = prof(a.prof); return `<div class="it" data-a="verAg" data-id="${a.id}" role="button" tabindex="0"><span class="h">${a.hora}</span><span><b>${esc(p?.nome)}</b><span class="small muted" style="display:block">${esc(pr.nome)} · ${esc(a.sala)}</span></span>${tipoTag(a)}${stTag(a.status)}</div>`; }).join('')}</div>` : '<div class="empty">Nenhum atendimento neste dia.</div>'}</div></div>`;
  return {
    titulo: 'Agenda',
    html: `<div class="ag-head"><button class="btn icon" data-a="agWeek" data-d="-1" aria-label="Semana anterior">${icon('left')}</button><button class="btn" data-a="agWeek" data-d="0">Hoje</button><button class="btn icon" data-a="agWeek" data-d="1" aria-label="Próxima semana">${icon('right')}</button><span class="range">${range}</span>
     <div class="chips scroll" style="margin-left:auto"><button class="chip ${UI.agFilter === 'meus' ? 'on' : ''}" data-a="agFilter" data-f="meus">Minha agenda</button><button class="chip ${UI.agFilter === 'todos' ? 'on' : ''}" data-a="agFilter" data-f="todos">Clínica toda</button>${S.profs.filter(p => p.id !== UI.me).map(p => `<button class="chip ${UI.agFilter === p.id ? 'on' : ''}" data-a="agFilter" data-f="${p.id}">${esc(primeiro(p.nome))}</button>`).join('')}</div></div>
     <div class="ag-wide">${semana}<div class="legend">${S.profs.map(p => `<span><i class="dot" style="background:${esc(p.cor)}"></i>${esc(p.nome)}</span>`).join('')}<span>Toque num horário vazio para agendar</span></div></div>
     <div class="ag-narrow">${lista}</div>
     <style>.ag-narrow{display:none}@media (max-width:760px){.ag-wide{display:none}.ag-narrow{display:block}}</style>`
  };
}
function verAg(id) {
  const a = S.agenda.find(x => x.id === id); if (!a) return;
  const p = pac(a.pac), pr = prof(a.prof), ses = S.sessoes.find(s => s.ag === a.id);
  const meu = a.prof === UI.me;
  modal({
    titulo: p?.nome || 'Agendamento',
    corpo: `<div class="stack"><div class="row"><span class="tag tipo">${TIPOS[tipoAg(a)]}</span>${stTag(a.status)}<span class="muted">${fmtD(a.data)} · ${a.hora}–${fromMin(toMin(a.hora) + a.dur)} · ${esc(a.sala)}</span></div>
    <div class="row">${avProf(pr, 'sm')}<span>${esc(pr.nome)} · ${esc(AREAS[pr.area].nome)}</span></div>
    ${a.obs ? `<p class="disclaimer">${esc(a.obs)}</p>` : ''}
    <div><b class="small">Marcar como</b><div class="chips" style="margin-top:8px">${Object.keys(STATUS).map(s => `<button class="chip ${a.status === s ? 'on' : ''}" data-a="agStatus" data-id="${a.id}" data-s="${s}">${STATUS[s][0]}</button>`).join('')}</div></div>
    ${ses ? `<p class="disclaimer">Evolução registrada: ${esc(ses.texto.slice(0, 160))}${ses.texto.length > 160 ? '…' : ''}</p>` : ''}</div>`,
    rodape: `<button class="btn danger" data-a="agDel" data-id="${a.id}">${icon('trash')}Excluir</button><button class="btn" data-a="agEdit" data-id="${a.id}">${icon('edit')}Editar</button><button class="btn" data-a="abrirPac" data-id="${a.pac}">Ficha</button>
     ${tipoAg(a) === 'sessao' && meu && !ses && a.status !== 'falta' && a.status !== 'cancelado' ? `<button class="btn acc" data-a="sessao" data-ag="${a.id}">${icon('play')}${a.data < hoje() ? 'Registrar evolução' : 'Iniciar sessão'}</button>` : ''}
     ${tipoAg(a) !== 'sessao' && ACAO_AG[tipoAg(a)] && a.status !== 'falta' && a.status !== 'cancelado' ? `<button class="btn acc" data-a="${ACAO_AG[tipoAg(a)][1]}" data-ag="${a.id}">${icon(ACAO_AG[tipoAg(a)][2])}${ACAO_AG[tipoAg(a)][0]}</button>` : ''}`
  });
}
function formAg(pre = {}, editId = null) {
  const a = editId ? S.agenda.find(x => x.id === editId) : null;
  const v = a || { tipo: pre.tipo || 'sessao', pac: pre.pac || '', prof: pre.prof || UI.me, data: pre.data || hoje(), hora: pre.hora || '08:00', dur: 45, sala: prof(pre.prof || UI.me).area === 'psico' ? 'Sala 3' : 'Sala 1', obs: '' };
  const ativos = S.pacientes.filter(p => p.status !== 'alta' || p.id === v.pac).sort((x, y) => x.nome.localeCompare(y.nome));
  modal({
    titulo: a ? 'Editar agendamento' : 'Novo agendamento',
    corpo: `<form class="form" id="fAg"><label class="f full">Paciente<select name="pac" required><option value="">Escolha…</option>${ativos.map(p => `<option value="${p.id}" ${v.pac === p.id ? 'selected' : ''}>${esc(p.nome)}</option>`).join('')}</select></label>
     <label class="f">Tipo<select name="tipo">${Object.entries(TIPOS).map(([k, l]) => `<option value="${k}" ${tipoAg(v) === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
     <label class="f">Profissional<select name="prof">${S.profs.map(p => `<option value="${p.id}" ${v.prof === p.id ? 'selected' : ''}>${esc(p.nome)} (${AREAS[p.area].curto})</option>`).join('')}</select></label>
     <label class="f">Sala<select name="sala">${S.clinica.salas.map(s => `<option ${v.sala === s ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select></label>
     <label class="f">Data<input type="date" name="data" value="${v.data}" required></label>
     <label class="f">Horário<input type="time" name="hora" value="${v.hora}" step="300" required></label>
     <label class="f">Duração<select name="dur">${[30, 40, 45, 50, 60, 90].map(d => `<option value="${d}" ${+v.dur === d ? 'selected' : ''}>${d} min</option>`).join('')}</select></label>
     ${a ? '' : `<label class="f">Repetir toda semana<select name="rep">${[1, 4, 8, 12, 24].map(n => `<option value="${n}">${n === 1 ? 'Não repetir' : `Por ${n} semanas`}</option>`).join('')}</select></label>`}
     <label class="f full">Observação<input type="text" name="obs" value="${esc(v.obs)}" placeholder="Ex.: trazer exames, reunião com a escola"></label></form><p id="agWarn" class="small" style="color:var(--bad);margin-top:10px"></p>`,
    rodape: `<button class="btn" data-a="mclose">Cancelar</button><button class="btn pri" data-a="agSalvar" data-id="${editId || ''}">${icon('check')}Salvar</button>`
  });
}
function agSalvar(editId, forcar) {
  const f = form($('#fAg')); if (!f.pac) { $('#agWarn').textContent = 'Escolha o paciente.'; return; }
  const n = editId ? 1 : +f.rep || 1; const novos = [];
  for (let i = 0; i < n; i++) novos.push({ tipo: f.tipo || 'sessao', pac: f.pac, prof: f.prof, data: addDays(f.data, i * 7), hora: f.hora, dur: +f.dur, sala: f.sala, obs: f.obs });
  const conf = novos.filter(x => S.agenda.some(a => a.id !== editId && a.prof === x.prof && a.data === x.data && a.status !== 'cancelado' && toMin(a.hora) < toMin(x.hora) + x.dur && toMin(x.hora) < toMin(a.hora) + a.dur));
  if (conf.length && !forcar) { $('#agWarn').innerHTML = `${conf.length === 1 ? 'Já existe atendimento' : `${conf.length} datas já têm atendimento`} desse profissional no horário (${conf.map(c => fmtDY(c.data)).slice(0, 3).join(', ')}). <button class="btn sm" data-a="agSalvarForcar" data-id="${editId || ''}">Salvar mesmo assim</button>`; return; }
  if (editId) Object.assign(S.agenda.find(a => a.id === editId), novos[0]);
  else novos.forEach(x => S.agenda.push({ id: uid('a'), status: 'agendado', ...x }));
  save(); fecharModal(); toast(n > 1 ? `${n} atendimentos agendados` : 'Agendamento salvo'); render();
}

/* ================= pacientes ================= */
function filtraPac() {
  const q = UI.q.trim().toLowerCase(), f = UI.pFilter;
  return S.pacientes.filter(p => {
    if (q && !(p.nome.toLowerCase().includes(q) || (p.responsaveis[0]?.nome || '').toLowerCase().includes(q) || (p.diagnostico || '').toLowerCase().includes(q))) return false;
    if (f === 'meus') return p.profs.includes(UI.me) && p.status === 'ativo';
    if (f === 'fono' || f === 'psico') return p.status === 'ativo' && p.profs.some(id => prof(id).area === f);
    if (f === 'espera' || f === 'alta') return p.status === f;
    return p.status === 'ativo' || f === 'todos';
  }).sort((a, b) => a.nome.localeCompare(b.nome));
}
function cardsPac() {
  const l = filtraPac(), t = hoje();
  if (!l.length) return '<div class="empty">Nenhum paciente encontrado.</div>';
  return `<div class="pgrid">${l.map(p => {
    const nx = S.agenda.filter(a => a.pac === p.id && a.data >= t && ['agendado', 'confirmado'].includes(a.status)).sort((a, b) => (a.data + a.hora) < (b.data + b.hora) ? -1 : 1)[0];
    const areas = [...new Set(p.profs.map(id => prof(id).area))];
    return `<button class="pcard" data-a="abrirPac" data-id="${p.id}"><span class="top2"><span class="av" style="background:${corP(p.id)}">${esc(ini(p.nome))}</span><span><span class="nm">${esc(p.nome)}</span><span class="small muted" style="display:block">${idade(p.nasc)}</span></span></span>
     <span class="row" style="gap:6px">${areas.map(areaTag).join('')}${p.status !== 'ativo' ? `<span class="tag warn">${p.status === 'espera' ? 'Lista de espera' : 'Alta'}</span>` : ''}</span>
     <span class="small">${esc(p.diagnostico || 'Sem hipótese registrada')}</span>
     <span class="small muted">${nx ? `Próximo: ${fmtD(nx.data)}, ${nx.hora} com ${esc(primeiro(prof(nx.prof).nome))}` : 'Sem próximo agendamento'}</span></button>`;
  }).join('')}</div>`;
}
function vPacientes() {
  const fs = [['todos', 'Todos'], ['meus', 'Meus pacientes'], ['fono', 'Fono'], ['psico', 'Psico'], ['espera', 'Lista de espera'], ['alta', 'Alta']];
  return {
    titulo: 'Pacientes',
    html: `<div class="toolbar"><div class="search">${icon('search')}<input type="search" id="q" placeholder="Buscar por nome, responsável ou hipótese" value="${esc(UI.q)}" aria-label="Buscar paciente"></div><button class="btn pri" data-a="novoPac">${icon('plus')}Novo paciente</button></div>
     <div class="chips scroll" style="margin-bottom:16px">${fs.map(([k, l]) => `<button class="chip ${UI.pFilter === k ? 'on' : ''}" data-a="pFilter" data-f="${k}">${l}</button>`).join('')}</div>
     <div id="plist">${cardsPac()}</div>`,
    depois: () => { $('#q').addEventListener('input', e => { UI.q = e.target.value; $('#plist').innerHTML = cardsPac(); }); }
  };
}
function formPac(id) {
  const p = id ? pac(id) : { nome: '', nasc: '', sexo: '', responsaveis: [{ nome: '', parentesco: 'Mãe', tel: '' }], escola: '', serie: '', convenio: 'Particular', diagnostico: '', cid: '', queixa: '', saude: '', profs: [UI.me], status: 'ativo', notas: '' };
  const r = p.responsaveis[0] || {}, r2 = p.responsaveis[1] || {};
  modal({
    titulo: id ? 'Editar paciente' : 'Novo paciente', wide: true,
    corpo: `<form class="form" id="fPac"><label class="f full">Nome completo da criança<input type="text" name="nome" value="${esc(p.nome)}" required></label>
     <label class="f">Data de nascimento<input type="date" name="nasc" value="${p.nasc}" required></label>
     <label class="f">Situação<select name="status">${[['ativo', 'Em atendimento'], ['espera', 'Lista de espera'], ['alta', 'Alta']].map(([k, l]) => `<option value="${k}" ${p.status === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
     <label class="f">Responsável<input type="text" name="r1" value="${esc(r.nome)}"></label>
     <label class="f">Parentesco e telefone<span class="row" style="flex-wrap:nowrap"><input type="text" name="r1p" value="${esc(r.parentesco)}" style="max-width:120px" aria-label="Parentesco"><input type="tel" name="r1t" value="${esc(r.tel)}" placeholder="DDD + número" aria-label="Telefone"></span></label>
     <label class="f">Segundo responsável <span class="h">opcional</span><input type="text" name="r2" value="${esc(r2.nome || '')}"></label>
     <label class="f">Parentesco e telefone<span class="row" style="flex-wrap:nowrap"><input type="text" name="r2p" value="${esc(r2.parentesco || '')}" style="max-width:120px" aria-label="Parentesco"><input type="tel" name="r2t" value="${esc(r2.tel || '')}" aria-label="Telefone"></span></label>
     <label class="f">Escola<input type="text" name="escola" value="${esc(p.escola)}"></label>
     <label class="f">Série / turma<input type="text" name="serie" value="${esc(p.serie)}"></label>
     <label class="f">Convênio<input type="text" name="convenio" value="${esc(p.convenio)}"></label>
     <label class="f">CID <span class="h">se houver laudo</span><input type="text" name="cid" value="${esc(p.cid)}" placeholder="Ex.: F80.1"></label>
     <label class="f full">Diagnóstico ou hipótese<input type="text" name="diagnostico" value="${esc(p.diagnostico)}"></label>
     <label class="f full">Queixa principal<textarea name="queixa">${esc(p.queixa)}</textarea></label>
     <label class="f full">Saúde <span class="h">alergias, medicações, acompanhamentos médicos, cuidados</span><textarea name="saude" style="min-height:70px">${esc(p.saude)}</textarea></label>
     <div class="full"><b class="small">Profissionais que atendem</b><div class="chips" style="margin-top:8px">${S.profs.map(x => `<label class="chip" style="display:inline-flex;align-items:center;gap:8px"><input type="checkbox" name="pf_${x.id}" ${p.profs.includes(x.id) ? 'checked' : ''}>${esc(x.nome)} (${AREAS[x.area].curto})</label>`).join('')}</div></div></form><p id="pWarn" class="small" style="color:var(--bad);margin-top:10px"></p>`,
    rodape: `${id ? `<button class="btn danger" data-a="pacDel" data-id="${id}" style="margin-right:auto">${icon('trash')}Excluir</button>` : ''}<button class="btn" data-a="mclose">Cancelar</button><button class="btn pri" data-a="pacSalvar" data-id="${id || ''}">${icon('check')}Salvar</button>`
  });
}
function pacSalvar(id) {
  const el = $('#fPac'), f = form(el);
  if (!f.nome.trim() || !f.nasc) { $('#pWarn').textContent = 'Preencha nome e data de nascimento.'; return; }
  const profs = S.profs.filter(x => el.querySelector(`[name=pf_${x.id}]`).checked).map(x => x.id);
  const resp = [{ nome: f.r1, parentesco: f.r1p, tel: f.r1t }]; if (f.r2) resp.push({ nome: f.r2, parentesco: f.r2p, tel: f.r2t });
  const d = { nome: f.nome.trim(), nasc: f.nasc, status: f.status, responsaveis: resp, escola: f.escola, serie: f.serie, convenio: f.convenio, cid: f.cid, diagnostico: f.diagnostico, queixa: f.queixa, saude: f.saude, profs };
  if (id) Object.assign(pac(id), d); else { const n = { id: uid('p'), criado: hoje(), notas: '', sexo: '', ...d }; S.pacientes.push(n); UI.pid = n.id; UI.view = 'paciente'; UI.tab = 'resumo'; }
  save(); fecharModal(); toast('Paciente salvo'); render();
}

/* ================= ficha do paciente ================= */
const TABS = [['resumo', 'Resumo'], ['anamnese', 'Anamnese'], ['checklists', 'Protocolos'], ['metas', 'Plano terapêutico'], ['evolucao', 'Evolução'], ['familia', 'Família'], ['equipe', 'Equipe'], ['relatorio', 'Relatório']];
function vPaciente() {
  const p = pac(UI.pid); if (!p) { UI.view = 'pacientes'; return vPacientes(); }
  const cont = { evolucao: S.sessoes.filter(s => s.pac === p.id).length, metas: S.metas.filter(g => g.pac === p.id && g.status === 'andamento').length, equipe: S.equipe.filter(e => e.pac === p.id).length };
  const r = p.responsaveis[0] || {};
  const body = { resumo: tResumo, anamnese: tAnamnese, evolucao: tEvolucao, checklists: tChecklists, metas: tMetas, familia: tFamilia, equipe: tEquipe, relatorio: tRelatorio }[UI.tab](p);
  return {
    titulo: `<button class="btn ghost sm" data-a="nav" data-v="pacientes">${icon('left')}Pacientes</button>`,
    html: `<section class="phead"><span class="av lg" style="background:${corP(p.id)}">${esc(ini(p.nome))}</span>
     <div><h1>${esc(p.nome)}</h1><div class="facts"><span>${idade(p.nasc)} · ${fmtDY(p.nasc)}</span><span>${esc(p.diagnostico || 'Sem hipótese')}${p.cid ? ` (${esc(p.cid)})` : ''}</span><span>${esc(r.nome || '')}${r.tel ? ` · ${esc(r.tel)}` : ''}</span><span>${esc(p.convenio)}</span></div>
     <div class="row" style="margin-top:10px;gap:6px">${p.profs.map(id => { const x = prof(id); return `<span class="tag ${x.area}"><i class="dot" style="background:${esc(x.cor)}"></i>${esc(x.nome)}</span>`; }).join('')}${p.status !== 'ativo' ? `<span class="tag warn">${p.status === 'espera' ? 'Lista de espera' : 'Alta'}</span>` : ''}</div></div>
     <div class="acts"><button class="btn acc" data-a="sessaoPac" data-id="${p.id}">${icon('play')}Sessão</button><button class="btn" data-a="novoAgPac" data-id="${p.id}">${icon('cal')}Agendar</button><button class="btn icon" data-a="editPac" data-id="${p.id}" aria-label="Editar dados">${icon('edit')}</button></div></section>
     <div class="tabs" role="tablist">${TABS.map(([k, l]) => `<button class="tab ${UI.tab === k ? 'on' : ''}" role="tab" aria-selected="${UI.tab === k}" data-a="tab" data-t="${k}">${l}${cont[k] ? `<span class="n">${cont[k]}</span>` : ''}</button>`).join('')}</div>
     <div id="tabBody">${body}</div>`
  };
}
function spark(vals, w = 120, h = 34, cor = 'var(--brand)') {
  if (vals.length < 2) return '';
  const xs = i => 4 + i * (w - 8) / (vals.length - 1), ys = v => h - 4 - v / 100 * (h - 8);
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><polyline fill="none" style="stroke:${cor}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="${vals.map((v, i) => `${xs(i)},${ys(v)}`).join(' ')}"/><circle cx="${xs(vals.length - 1)}" cy="${ys(vals.at(-1))}" r="4" style="fill:${cor}"/></svg>`;
}
function tResumo(p) {
  const t = hoje();
  const metas = S.metas.filter(g => g.pac === p.id && g.status === 'andamento');
  const mids = [...new Set(S.aplicacoes.filter(a => a.pac === p.id).map(a => a.modelo))].filter(modelo);
  const prox = S.agenda.filter(a => a.pac === p.id && a.data >= t && ['agendado', 'confirmado'].includes(a.status)).sort((a, b) => (a.data + a.hora) < (b.data + b.hora) ? -1 : 1).slice(0, 4);
  const ult = S.sessoes.filter(s => s.pac === p.id).sort((a, b) => a.data < b.data ? 1 : -1).slice(0, 2);
  const ag = S.agenda.filter(a => a.pac === p.id && a.data < t && a.data >= addDays(t, -90));
  const re = ag.filter(a => a.status === 'realizado').length, fa = ag.filter(a => a.status === 'falta').length;
  return `${jornadaHtml(p)}<div class="grid2"><div class="stack">
   <div class="card"><div class="sec-h"><h3 style="margin:0">Metas em andamento</h3><button class="btn sm" data-a="tab" data-t="metas">Ver todas</button></div>${metas.length ? metas.map(g => `<div class="goal"><div class="row sp"><span>${areaTag(g.area)} ${esc(g.texto)} ${faseTag(g)}${critStatus(g)?.ok ? ' <span class="tag ok">critério cumprido</span>' : ''}</span><b>${g.progresso}%</b></div><div class="bar"><i style="width:${g.progresso}%;background:var(--${g.area === 'psico' ? 'psico' : 'fono'})"></i></div></div>`).join('') : '<div class="empty">Nenhuma meta definida.</div>'}</div>
   <div class="card"><div class="sec-h"><h3 style="margin:0">Protocolos</h3><button class="btn sm" data-a="tab" data-t="checklists">Abrir</button></div>${mids.length ? `<div class="list">${mids.map(mid => { const m = modelo(mid), aps = apsDe(p.id, mid), v = aps.map(a => pctAp(a, m)); const dl = v.length > 1 ? v.at(-1) - v[0] : 0; return `<button class="li" data-a="verCk" data-m="${mid}"><span class="b"><b>${esc(m.nome)}</b><span class="small muted">${aps.length} aplicaç${aps.length > 1 ? 'ões' : 'ão'} · última ${fmtDY(aps.at(-1).data)}</span></span>${spark(v)}<span style="text-align:right;min-width:64px"><b style="font-size:20px">${v.at(-1)}%</b>${dl ? `<span class="small" style="display:block;color:var(--${dl > 0 ? 'ok' : 'bad'})">${dl > 0 ? '+' : ''}${dl} pts</span>` : ''}</span></button>`; }).join('')}</div>` : '<div class="empty">Nenhum protocolo aplicado ainda.</div>'}</div>
   <div class="card"><h3>Últimos registros</h3>${ult.length ? ult.map(sesHtml).join('') : '<div class="empty">Sem sessões registradas.</div>'}</div></div>
  <div class="stack">
   <div class="card"><h3>Próximos atendimentos</h3>${prox.length ? `<div class="tl">${prox.map(a => `<div class="it" data-a="verAg" data-id="${a.id}" role="button" tabindex="0"><span class="h" style="font-size:16px">${a.hora}</span><span><b>${fmtD(a.data)}</b><span class="small muted" style="display:block">${esc(prof(a.prof).nome)}</span></span>${stTag(a.status)}</div>`).join('')}</div>` : '<div class="empty">Nada agendado.</div>'}
    <p class="small muted" style="margin-top:10px">Últimos 90 dias: ${re} realizados, ${fa} falta${fa === 1 ? '' : 's'}${re + fa ? ` (${Math.round(re / (re + fa) * 100)}% de presença)` : ''}.</p></div>
   <div class="card"><h3>Dados</h3><dl class="kv"><dt>Queixa</dt><dd>${esc(p.queixa || '—')}</dd><dt>Saúde</dt><dd>${esc(p.saude || '—')}</dd><dt>Escola</dt><dd>${esc([p.escola, p.serie].filter(Boolean).join(' · ') || '—')}</dd>
    ${p.responsaveis.map(r => `<dt>${esc(r.parentesco || 'Responsável')}</dt><dd>${esc(r.nome)}${r.tel ? `<br><span class="muted">${esc(r.tel)}</span>` : ''}</dd>`).join('')}<dt>Cadastro</dt><dd>${fmtDY(p.criado)}</dd></dl></div></div></div>`;
}
/* ---- etapas do acompanhamento ---- */
const ETAPAS = [['anamnese', 'Anamnese', 'Entrevista com a família'], ['avaliacao', 'Avaliação', 'Protocolos aplicados'], ['plano', 'Plano terapêutico', 'O que vai ser trabalhado'], ['devolutiva', 'Devolutiva', 'Família conhece o plano'], ['sessoes', 'Sessões', 'Terapia e evolução']];
function etapas(p) {
  const tem = { anamnese: S.anamneses.some(a => a.pac === p.id), avaliacao: S.aplicacoes.some(a => a.pac === p.id) || S.protExt.some(a => a.pac === p.id), plano: S.metas.some(g => g.pac === p.id), devolutiva: devFeitas(p).length > 0 && !devPendentes(p).length, sessoes: S.sessoes.some(x => x.pac === p.id) };
  const pend = devPendentes(p), parcial = devFeitas(p).length && pend.length;
  return ETAPAS.map(([k, t, d]) => ({ k, t, d: k === 'devolutiva' && parcial ? `Falta a devolutiva de ${pend.map(a => AREAS[a].curto.toLowerCase()).join(' e ')}` : d, ok: tem[k] }));
}
function jornadaHtml(p) {
  const e = etapas(p), prx = e.find(x => !x.ok);
  const acao = { anamnese: `<button class="btn sm pri" data-a="anamnese" data-id="${p.id}">${icon('edit')}Preencher anamnese</button>`, avaliacao: `<button class="btn sm pri" data-a="escolherCk" data-id="${p.id}">${icon('clip')}Aplicar protocolo</button>`, plano: `<button class="btn sm pri" data-a="novaMeta">${icon('plus')}Criar primeira meta</button>`, devolutiva: `<button class="btn sm pri" data-a="devolutiva">${icon('msg')}Registrar devolutiva</button>`, sessoes: `<button class="btn sm pri" data-a="sessaoPac" data-id="${p.id}">${icon('play')}Iniciar sessão</button>` };
  const tab = { anamnese: 'anamnese', avaliacao: 'checklists', plano: 'metas', devolutiva: 'metas', sessoes: 'evolucao' };
  return `<div class="card jornada"><div class="sec-h"><h3 style="margin:0">Etapas do acompanhamento</h3>${prx ? `<span class="row small"><span class="muted">Próximo passo: <b style="color:var(--ink)">${prx.t}</b></span>${acao[prx.k]}</span>` : '<span class="tag ok">Todas as etapas cumpridas</span>'}</div>
   <ol class="steps">${e.map((x, i) => `<li class="${x.ok ? 'ok' : x === prx ? 'now' : ''}"><button data-a="tab" data-t="${tab[x.k]}"><span class="n">${x.ok ? icon('check') : i + 1}</span><span><b>${x.t}</b><span class="small muted">${x.d}</span></span></button></li>`).join('')}</ol></div>`;
}

/* ---- anamnese ---- */
function tAnamnese(p) {
  const a = anaDe(p.id);
  if (!a) return `<div class="card" style="text-align:center;padding:32px 20px"><h3>Anamnese ainda não registrada</h3><p class="muted small" style="max-width:58ch;margin:6px auto 16px">É a primeira etapa: a entrevista com a família sobre gestação, desenvolvimento, saúde, rotina, escola e a queixa. O roteiro já vem pronto; preencha o que for relevante.</p><button class="btn pri" data-a="anamnese" data-id="${p.id}">${icon('edit')}Preencher anamnese</button></div>`;
  const card = ([g, cs]) => `<div class="card"><h3>${esc(g)}</h3><dl class="kv">${cs.map(([k, l]) => `<dt>${esc(l)}</dt><dd style="white-space:pre-wrap">${esc(a.r[k] || '—')}</dd>`).join('')}</dl></div>`;
  return `<div class="sec-h"><p class="muted small">Entrevista de ${fmtDY(a.data)} com ${esc(a.informante || 'a família')}, feita por ${esc(prof(a.prof).nome)}.</p><button class="btn" data-a="anamnese" data-id="${p.id}">${icon('edit')}Editar anamnese</button></div>
   <div class="grid2"><div class="stack">${ANAMNESE.filter((_, i) => i % 2 === 0).map(card).join('')}</div><div class="stack">${ANAMNESE.filter((_, i) => i % 2 === 1).map(card).join('')}</div></div>`;
}
function formAnamnese(pid, agId) {
  const p = pac(pid), r0 = p.responsaveis[0] || {};
  const a = anaDe(pid) || { data: hoje(), informante: r0.nome ? `${r0.nome}${r0.parentesco ? ' (' + r0.parentesco.toLowerCase() + ')' : ''}` : '', r: { queixa: p.queixa || '' } };
  modal({
    titulo: `Anamnese — ${p.nome}`, wide: true,
    corpo: `<p class="small muted">Entrevista com a família. Preencha só o que for relevante; dá para completar depois.</p><form class="form" id="fAna" style="margin-top:12px"><label class="f">Data<input type="date" name="data" value="${a.data}"></label><label class="f">Quem informou<input type="text" name="informante" value="${esc(a.informante)}" placeholder="Ex.: mãe e pai"></label>
     ${ANAMNESE.map(([g, cs]) => `<h3 class="full" style="margin:12px 0 0">${esc(g)}</h3>${cs.map(([k, l, ph]) => `<label class="f full">${esc(l)}<textarea name="r_${k}" placeholder="${esc(ph)}" style="min-height:64px">${esc(a.r?.[k] || '')}</textarea></label>`).join('')}`).join('')}</form>`,
    rodape: `<button class="btn" data-a="mclose">Cancelar</button><button class="btn pri" data-a="anaSalvar" data-id="${pid}" data-ag="${agId || ''}">${icon('check')}Salvar anamnese</button>`
  });
}
function anaSalvar(pid, agId) {
  const f = form($('#fAna')), r = {};
  ANAMNESE.forEach(([, cs]) => cs.forEach(([k]) => { const v = (f['r_' + k] || '').trim(); if (v) r[k] = v; }));
  if (!Object.keys(r).length) { toast('Preencha ao menos um campo'); return; }
  const ex = anaDe(pid), d = { data: f.data || hoje(), informante: f.informante.trim(), r };
  if (ex) Object.assign(ex, d); else S.anamneses.push({ id: uid('n'), pac: pid, prof: UI.me, ...d });
  const p = pac(pid); if (!p.queixa && r.queixa) p.queixa = r.queixa;
  marcarRealizado(pid, 'anamnese', agId);
  save(); fecharModal(); UI.pid = pid; UI.view = 'paciente'; UI.tab = 'anamnese'; toast('Anamnese salva'); render(); window.scrollTo(0, 0);
}

/* ---- protocolos aplicados fora do app ---- */
function formProtExt(id) {
  const x = id ? S.protExt.find(e => e.id === id) : { nome: '', data: hoje(), resultado: '' };
  modal({
    titulo: id ? 'Editar resultado' : 'Resultado de protocolo',
    corpo: `<p class="small muted">Para testes padronizados e protocolos aplicados em papel. Registre o resultado e o que foi observado; ele aparece no plano terapêutico, na devolutiva e no relatório.</p><form class="form" id="fExt" style="margin-top:12px"><label class="f full">Protocolo ou teste<input type="text" name="nome" value="${esc(x.nome)}" placeholder="Nome do protocolo, teste ou escala" required></label><label class="f">Data<input type="date" name="data" value="${x.data}"></label>
     <label class="f full">Resultado e o que foi observado<textarea name="resultado" style="min-height:150px" placeholder="Pontuação, classificação e as principais dificuldades encontradas">${esc(x.resultado)}</textarea></label></form>`,
    rodape: `${id ? `<button class="btn danger" data-a="extDel" data-id="${id}" style="margin-right:auto">${icon('trash')}Excluir</button>` : ''}<button class="btn" data-a="mclose">Cancelar</button><button class="btn pri" data-a="extSalvar" data-id="${id || ''}">${icon('check')}Salvar</button>`
  });
}
function extSalvar(id) {
  const f = form($('#fExt')); if (!f.nome.trim()) { toast('Escreva o nome do protocolo'); return; }
  const d = { nome: f.nome.trim(), data: f.data || hoje(), resultado: f.resultado.trim() };
  if (id) Object.assign(S.protExt.find(e => e.id === id), d); else { S.protExt.push({ id: uid('x'), pac: UI.pid, prof: UI.me, ...d }); marcarRealizado(UI.pid, 'avaliacao'); }
  save(); fecharModal(); UI.tab = 'checklists'; toast('Resultado salvo'); render();
}

/* ---- devolutiva à família ---- */
// Devolutiva conjunta (multi) ou de uma área. Avaliação e metas são montadas na hora, sempre com os dados atuais.
const devArea = x => x.area || 'multi';
const daAreaDev = (area, a) => area === 'multi' || a === area || a === 'multi';
const areasPac = p => [...new Set(p.profs.map(id => prof(id).area))];
const devFeitas = p => S.devolutivas.filter(d => d.pac === p.id);
// áreas do paciente que ainda não tiveram devolutiva (a conjunta cobre todas)
const devPendentes = p => { const l = devFeitas(p); return l.some(d => devArea(d) === 'multi') ? [] : areasPac(p).filter(a => !l.some(d => devArea(d) === a)); };
function devDados(p, area) {
  const mids = [...new Set(S.aplicacoes.filter(a => a.pac === p.id).map(a => a.modelo))].filter(m => modelo(m) && daAreaDev(area, modelo(m).area));
  const aval = [...mids.map(mid => { const m = modelo(mid), l = apsDe(p.id, mid); return `${m.nome}: ${pctAp(l.at(-1), m)}% das habilidades observadas (${fmtDY(l.at(-1).data)})`; }),
    ...S.protExt.filter(x => x.pac === p.id && daAreaDev(area, prof(x.prof).area)).map(x => `${x.nome}: ${x.resultado}`)];
  const metas = S.metas.filter(g => g.pac === p.id && g.status !== 'pausada' && daAreaDev(area, g.area)).sort((a, b) => (a.status === 'atingida') - (b.status === 'atingida'));
  return { aval, metas };
}
const porque = g => g.motivo ? ` — porque ${g.motivo.charAt(0).toLowerCase() + g.motivo.slice(1)}` : '';
function devVivoHtml(p, area) {
  const { aval, metas } = devDados(p, area);
  return `<div class="devvivo"><p class="tiny muted" style="margin-bottom:8px">Montado automaticamente com os dados atuais da ficha: muda sozinho quando um protocolo é aplicado ou uma meta é criada, alterada ou atingida.</p>
   <h4>O que observamos na avaliação</h4>${aval.length ? `<ul>${aval.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '<p class="small muted">Nenhum protocolo registrado para esta área.</p>'}
   <h4>O que vamos trabalhar</h4>${metas.length ? `<ul>${metas.map(g => `<li>${area === 'multi' ? areaTag(g.area) + ' ' : ''}${esc(g.texto)} ${faseTag(g)}${g.motivo ? `<span class="small muted" style="display:block">Por quê: ${esc(g.motivo)}</span>` : ''}</li>`).join('')}</ul>` : '<p class="small muted">Nenhuma meta no plano desta área ainda. Crie as metas na aba Plano terapêutico.</p>'}</div>`;
}
function devTextoCompleto(x) {
  const p = pac(x.pac), { aval, metas } = devDados(p, devArea(x));
  const at = metas.filter(g => g.status === 'atingida'), and = metas.filter(g => g.status !== 'atingida');
  return `Devolutiva ${devArea(x) === 'multi' ? 'da equipe (fono e psico)' : 'de ' + AREAS[devArea(x)].nome.toLowerCase()} — ${p.nome} — ${fmtDY(x.data)}${x.participantes ? `\nParticipantes: ${x.participantes}` : ''}
\nO que observamos na avaliação\n${aval.map(v => '• ' + v).join('\n') || '• —'}
\nO que vamos trabalhar\n${and.map(g => `• ${g.texto}${porque(g)}`).join('\n') || '• —'}${at.length ? `\n\nJá alcançado\n${at.map(g => '• ' + g.texto).join('\n')}` : ''}${x.texto ? `\n\nO que foi conversado\n${x.texto}` : ''}${x.acordo ? `\n\nCombinados\n${x.acordo}` : ''}\n\n${(x.profs || [x.prof]).map(id => prof(id).nome).join(' e ')} — ${S.clinica.nome}`;
}
function formDev(id, agId) {
  const p = pac(UI.pid), multi = areasPac(p).length > 1, pend = devPendentes(p);
  const areaIni = me().area === 'multi' ? 'multi' : (multi && pend.length > 1 ? 'multi' : (pend.includes(me().area) || !multi ? me().area : 'multi'));
  const x = id ? S.devolutivas.find(d => d.id === id) : { data: hoje(), participantes: p.responsaveis.map(r => r.nome).filter(Boolean).join(' e '), area: areaIni, texto: '', acordo: '', profs: [UI.me] };
  const ar = devArea(x), profsP = [...new Set([...p.profs, ...(x.profs || [x.prof])])].map(prof);
  modal({
    titulo: `Devolutiva — ${p.nome}`, wide: true,
    corpo: `<p class="small muted">Reunião em que a família conhece o resultado da avaliação e como será o tratamento.${multi ? ' Pode ser uma devolutiva conjunta (fono e psico juntas) ou uma de cada área.' : ''}</p>
     <form class="form" id="fDev" style="margin-top:12px">
      ${multi ? `<div class="f full"><span>Devolutiva de</span><div class="chips" id="devAr">${[['multi', 'Equipe (fono e psico juntas)'], ...areasPac(p).map(a => [a, `Só ${AREAS[a].curto.toLowerCase()}`])].map(([k, l]) => `<label class="chip ${ar === k ? 'on' : ''}"><input type="radio" name="area" value="${k}" ${ar === k ? 'checked' : ''} hidden>${l}${k !== 'multi' && !pend.includes(k) && !(id && ar === k) ? ' <span class="tiny muted">(já feita)</span>' : ''}</label>`).join('')}</div></div>` : `<input type="hidden" name="area" value="${ar}">`}
      <label class="f">Data<input type="date" name="data" value="${x.data}"></label><label class="f">Família participante<input type="text" name="participantes" value="${esc(x.participantes)}"></label>
      ${profsP.length > 1 ? `<div class="f full"><span>Profissionais na reunião</span><div class="chips">${profsP.map(pr => `<label class="chip ${(x.profs || [x.prof]).includes(pr.id) ? 'on' : ''}"><input type="checkbox" class="dpr" value="${pr.id}" ${(x.profs || [x.prof]).includes(pr.id) ? 'checked' : ''} hidden>${esc(pr.nome)}</label>`).join('')}</div></div>` : ''}
      <div class="f full"><span>Apresentado à família</span><div id="devVivo">${devVivoHtml(p, ar)}</div></div>
      <label class="f full">O que foi conversado <span class="h">dúvidas da família, explicações, observações</span><textarea name="texto" style="min-height:110px" placeholder="Ex.: a mãe perguntou sobre o tempo de tratamento; explicamos a frequência e como acompanhar pelo relatório">${esc(x.texto)}</textarea></label>
      <label class="f full">Combinados com a família<textarea name="acordo" placeholder="Ex.: 2 sessões por semana; família vai treinar as figuras em casa; reavaliação em 3 meses">${esc(x.acordo)}</textarea></label></form>`,
    rodape: `${id ? `<button class="btn danger" data-a="devDel" data-id="${id}" style="margin-right:auto">${icon('trash')}Excluir</button>` : ''}<button class="btn" data-a="mclose">Cancelar</button><button class="btn" data-a="devCopiar">${icon('copy')}Copiar</button><button class="btn pri" data-a="devSalvar" data-id="${id || ''}" data-ag="${agId || ''}">${icon('check')}Salvar</button>`
  });
  document.querySelectorAll('#fDev label.chip').forEach(l => l.addEventListener('click', () => setTimeout(() => {
    document.querySelectorAll('#fDev label.chip').forEach(c => c.classList.toggle('on', c.querySelector('input').checked));
    $('#devVivo').innerHTML = devVivoHtml(p, form($('#fDev')).area || ar);
  })));
}
function devDoForm() {
  const f = form($('#fDev')), profs = [...document.querySelectorAll('.dpr:checked')].map(c => c.value);
  return { data: f.data || hoje(), participantes: f.participantes.trim(), area: f.area || 'multi', profs: profs.length ? profs : [UI.me], texto: f.texto.trim(), acordo: f.acordo.trim() };
}
function devSalvar(id, agId) {
  const d = devDoForm();
  if (id) Object.assign(S.devolutivas.find(x => x.id === id), d); else { S.devolutivas.push({ id: uid('d'), pac: UI.pid, prof: UI.me, ...d }); marcarRealizado(UI.pid, 'devolutiva', agId); }
  save(); fecharModal(); UI.tab = 'metas'; toast('Devolutiva registrada'); render();
}

/* ---- planejamento da semana ---- */
function ultAlvo(gid) {
  for (const x of [...S.sessoes].sort(desc)) { const t = (x.alvos || []).find(a => a.meta === gid); if (t) { const tot = t.a + t.h + t.e; return tot ? `${Math.round(t.a / tot * 100)}% sem ajuda em ${fmtDY(x.data).slice(0, 5)}` : ''; } }
  return '';
}
function planejar(pid) {
  const p = pac(pid), area = me().area, sem = semanaAtual();
  const metas = S.metas.filter(g => g.pac === pid && g.status === 'andamento' && (g.area === area || g.area === 'multi'));
  const atual = planoSemana(pid, UI.me), ant = planoDe(pid, UI.me);
  let sel = atual ? atual.metas : ant ? ant.metas : metas.map(g => g.id); if (!metas.some(g => sel.includes(g.id))) sel = metas.map(g => g.id);
  const ses = S.sessoes.filter(x => x.pac === pid && x.prof === UI.me && x.data >= addDays(hoje(), -14)).sort(desc);
  modal({
    titulo: `Planejamento da semana — ${p.nome}`, wide: true,
    corpo: `<p class="small muted">Semana de ${fmtDY(sem)} a ${fmtDY(addDays(sem, 5))}. Veja o que já foi feito, marque as metas que vai trabalhar e anote o que vai aplicar. As metas marcadas viram os alvos do modo sessão.</p>
     <h3 style="margin:16px 0 8px">O que foi feito nas últimas 2 semanas</h3>
     ${ses.length ? `<div class="list">${ses.slice(0, 4).map(x => `<div class="li" style="cursor:default"><span class="b"><b>${fmtD(x.data)}</b><span class="small muted">${esc(x.texto.slice(0, 160))}${x.texto.length > 160 ? '…' : ''}</span></span></div>`).join('')}</div>` : '<div class="empty">Nenhuma sessão sua nas últimas 2 semanas.</div>'}
     ${ant && ant !== atual && ant.texto ? `<p class="disclaimer" style="margin-top:10px"><b>Planejado em ${fmtDY(ant.semana)}:</b> ${esc(ant.texto)}</p>` : ''}
     <h3 style="margin:18px 0 8px">Metas desta semana</h3>
     ${metas.length ? `<div class="list">${metas.map(g => { const r = ultAlvo(g.id), st = critStatus(g); return `<div class="li" style="cursor:default;flex-wrap:wrap"><input type="checkbox" class="pm" value="${g.id}" ${sel.includes(g.id) ? 'checked' : ''} aria-label="Trabalhar ${esc(g.texto)} nesta semana" style="width:24px;height:24px;flex:none"><span class="b"><span class="row" style="gap:8px"><b>${esc(g.texto)}</b>${faseTag(g)}</span><span class="small muted">${g.progresso}% do caminho${r ? ' · última sessão: ' + r : ''}</span>${g.motivo ? `<span class="tiny muted" style="display:block">Por quê: ${esc(g.motivo)}</span>` : ''}</span>${st?.ok ? '' : `<button class="btn sm" data-a="metaAtingida" data-id="${g.id}" data-p="${pid}">${icon('check')}Já atingiu</button>`}<div style="flex-basis:100%">${critHtml(g)}</div></div>`; }).join('')}</div>` : '<div class="empty">Sem metas em andamento na sua área. Crie metas no plano terapêutico.</div>'}
     <label class="f" style="margin-top:16px">O que vou aplicar nas sessões<textarea id="plTx" style="min-height:110px" placeholder="Atividades, materiais e estratégias. Ex.: começar com a rotina visual; jogo da memória com figuras do /s/">${esc(atual?.texto || '')}</textarea></label>`,
    rodape: `<button class="btn" data-a="mclose">Cancelar</button><button class="btn pri" data-a="plSalvar" data-id="${pid}">${icon('check')}Salvar planejamento</button>`
  });
}
function plSalvar(pid) {
  const ms = [...document.querySelectorAll('.pm:checked')].map(c => c.value), texto = $('#plTx').value.trim();
  const at = planoSemana(pid, UI.me);
  if (at) Object.assign(at, { metas: ms, texto }); else S.planos.push({ id: uid('w'), pac: pid, prof: UI.me, semana: semanaAtual(), metas: ms, texto });
  save(); fecharModal(); toast('Planejamento salvo'); render();
}

function sesHtml(s) {
  const pr = prof(s.prof);
  return `<article class="ses" style="--c:${esc(pr.cor)}"><div class="hd"><b>${fmtD(s.data)}</b>${areaTag(s.area)}<span class="small muted">${esc(pr.nome)} · ${s.dur} min</span>${s.participacao ? `<span class="tag">Participação ${s.participacao}/5</span>` : ''}${s.regulacao ? `<span class="tag">Regulação ${s.regulacao}/5</span>` : ''}</div>
  ${s.atividades?.length ? `<div class="mini" style="margin:0 0 8px">${s.atividades.map(a => `<span class="tag">${esc(a)}</span>`).join('')}</div>` : ''}
  ${s.fatores?.length || s.fatoresTx ? `<p class="fat">${icon('alert')}<span><b>Fatores do dia:</b> ${esc([...(s.fatores || []), s.fatoresTx].filter(Boolean).join(', '))}</span></p>` : ''}
  <p class="tx">${esc(s.texto || '')}</p>
  ${s.alvos?.length ? `<div class="mini">${s.alvos.map(a => { const tot = a.a + a.h + a.e, aj = ajTxt(a.aj); return `<span class="tag ${tot ? (a.a / tot >= .8 ? 'ok' : a.a / tot >= .5 ? 'warn' : 'bad') : ''}" ${aj ? `title="Ajudas: ${esc(AJUDAS.filter(([k]) => a.aj[k]).map(([k, n]) => `${n} ${a.aj[k]}`).join(', '))}"` : ''}>${esc(a.nome)}: ${tot ? Math.round(a.a / tot * 100) : 0}% sem ajuda (${a.a}/${tot})${aj ? ` · ${aj}` : ''}</span>`; }).join('')}</div>` : ''}
  ${s.casa ? `<div class="casa"><b>Para casa:</b> ${esc(s.casa)}</div>` : ''}
  ${s.freq ? `<div class="freq">${sigSvg(s.freq.ass)}<span class="small muted"><b>Frequência assinada</b> por ${esc(s.freq.nome)}${s.freq.parentesco ? ` (${esc(s.freq.parentesco)})` : ''}, ${fmtDY(s.freq.em.slice(0, 10))} às ${s.freq.em.slice(11, 16)}</span></div>` : s.freq === null ? `<div class="freq pend">${icon('alert')}<span class="small"><b>Falta a assinatura do responsável</b></span>${s.prof === UI.me ? `<button class="btn sm" data-a="freqAssinar" data-id="${s.id}">Colher assinatura</button>` : ''}</div>` : ''}</article>`;
}
function tEvolucao(p) {
  let l = S.sessoes.filter(s => s.pac === p.id).sort((a, b) => a.data < b.data ? 1 : -1);
  if (UI.evoFilter !== 'todas') l = l.filter(s => s.area === UI.evoFilter);
  return `<div class="sec-h"><div class="chips">${[['todas', 'Todas'], ['fono', 'Fono'], ['psico', 'Psico']].map(([k, n]) => `<button class="chip ${UI.evoFilter === k ? 'on' : ''}" data-a="evoFilter" data-f="${k}">${n}</button>`).join('')}</div><div class="row"><button class="btn" data-a="folhaFreq" data-id="${p.id}">${icon('file')}Folha de frequência</button><button class="btn pri" data-a="registroAvulso" data-id="${p.id}">${icon('plus')}Registrar sessão</button></div></div>
   ${painelHtml(p)}
   <h2 style="margin:22px 0 10px">Registros das sessões</h2>
   <div class="card">${l.length ? l.map(sesHtml).join('') : '<div class="empty">Nenhuma sessão registrada.</div>'}</div>`;
}
/* ---- painel de desempenho ---- */
function painelHtml(p) {
  const area = UI.evoFilter, ini0 = addDays(hoje(), -90);
  const ses = S.sessoes.filter(s => s.pac === p.id && s.data >= ini0 && (area === 'todas' || s.area === area));
  const tent = ses.flatMap(s => s.alvos || []), nt = tent.reduce((s, t) => s + totT(t), 0), na = tent.reduce((s, t) => s + t.a, 0);
  const metas = S.metas.filter(g => g.pac === p.id && g.status !== 'pausada' && (area === 'todas' || g.area === area || g.area === 'multi')).map(g => ({ g, r: regMeta(g.id) })).filter(x => x.r.length)
    .sort((a, b) => (a.g.status === 'atingida') - (b.g.status === 'atingida'));
  const cump = metas.filter(x => critStatus(x.g)?.ok).length, adq = S.metas.filter(g => g.pac === p.id && g.status === 'atingida' && (area === 'todas' || g.area === area)).length;
  const tiles = `<div class="stats four"><div class="stat"><b>${ses.length}</b><span>sessões em 90 dias</span></div><div class="stat"><b>${ses.length ? Math.round(nt / ses.length) : '—'}</b><span>tentativas por sessão</span></div><div class="stat"><b>${nt ? Math.round(na / nt * 100) + '%' : '—'}</b><span>respostas sem ajuda</span></div><div class="stat"><b>${cump}<small> / ${adq}</small></b><span>critério cumprido / metas adquiridas</span></div></div>`;
  if (!metas.length) return `<h2 style="margin:4px 0 10px">Desempenho</h2>${tiles}<div class="empty">O desempenho aparece quando as sessões tiverem tentativas registradas nos alvos (acerto, ajuda e erro).</div>`;
  return `<h2 style="margin:4px 0 10px">Desempenho</h2>${tiles}
   <div class="legend small"><span><i style="background:var(--ok)"></i>Sem ajuda</span><span><i style="background:var(--g-aj)"></i>Com ajuda</span><span><i style="background:var(--g-er)"></i>Erro</span><span><i class="ln"></i>Critério</span><span><i class="ft">!</i>Fatores do dia</span></div>
   <div class="stack">${metas.map(({ g, r }) => { const u = r.at(-1), c = critDe(g); return `<div class="card perf"><div class="row sp"><span class="row" style="gap:8px">${areaTag(g.area)}<b>${esc(g.texto)}</b>${faseTag(g)}</span><span class="small muted">última: <b style="color:var(--ink);font-size:18px">${indep(u)}%</b> sem ajuda</span></div>
    <div class="fig">${barras(r.slice(-14), c.pct)}</div>${g.status === 'andamento' ? critHtml(g) : ''}${ajResumo(r)}</div>`; }).join('')}</div>`;
}
function barras(r, crit) {
  const W = 860, H = 190, L = 38, R = 8, T = 20, B = 28, n = r.length, bw = Math.min(40, (W - L - R) / n * .62), y = v => T + (1 - v / 100) * (H - T - B), x = i => L + (i + .5) * (W - L - R) / n;
  const seg = (i, v0, v1, cor) => v1 > v0 ? `<rect x="${x(i) - bw / 2}" y="${y(v1)}" width="${bw}" height="${y(v0) - y(v1)}" style="fill:var(--${cor});stroke:var(--surface)" stroke-width="1.5"/>` : '';
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Respostas por sessão: sem ajuda, com ajuda e erro">
   ${[0, 50, 100].map(v => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" style="stroke:var(--line)"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end" font-size="12" style="fill:var(--muted)">${v}%</text>`).join('')}
   ${r.map((t, i) => { const tot = totT(t), pa = t.a / tot * 100, ph = t.h / tot * 100; const tip = `${fmtDY(t.data)}: ${Math.round(pa)}% sem ajuda, ${Math.round(ph)}% com ajuda${ajTxt(t.aj) ? ` (${ajTxt(t.aj)})` : ''}, ${Math.round(100 - pa - ph)}% erro${t.fatores.length || t.fatoresTx ? ` · fatores: ${[...t.fatores].join(', ')}` : ''}`;
     return `<g><title>${esc(tip)}</title>${seg(i, 0, pa, 'ok')}${seg(i, pa, pa + ph, 'g-aj')}${seg(i, pa + ph, 100, 'g-er')}<text x="${x(i)}" y="${pa >= 12 ? y(pa) + 15 : y(pa) - 5}" text-anchor="middle" font-size="12.5" font-weight="800" style="fill:${pa >= 12 ? 'var(--g-on)' : 'var(--ink)'}">${Math.round(pa)}</text><text x="${x(i)}" y="${H - 8}" text-anchor="middle" font-size="12" style="fill:var(--muted)">${fmtDY(t.data).slice(0, 5)}</text>${t.fatores.length ? `<circle cx="${x(i) + bw / 2}" cy="${T - 8}" r="7.5" style="fill:var(--warn)"/><text x="${x(i) + bw / 2}" y="${T - 4}" text-anchor="middle" font-size="11" font-weight="900" fill="#fff">!</text>` : ''}</g>`; }).join('')}
   <line x1="${L}" x2="${W - R}" y1="${y(crit)}" y2="${y(crit)}" style="stroke:var(--ink)" stroke-width="1.5" stroke-dasharray="5 4"/></svg>`;
}
function ajResumo(r) {
  const soma = l => { const s = {}; l.forEach(t => AJUDAS.forEach(([k]) => s[k] = (s[k] || 0) + (t.aj?.[k] || 0))); const tot = Object.values(s).reduce((a, b) => a + b, 0); const top = AJUDAS.filter(([k]) => s[k]).sort((a, b) => s[b[0]] - s[a[0]])[0]; return tot ? `${top[1].toLowerCase()} (${Math.round(s[top[0]] / tot * 100)}% das ajudas)` : ''; };
  const ag = soma(r.slice(-3)); if (!ag) return '';
  const an = r.length >= 6 ? soma(r.slice(0, 3)) : '';
  return `<p class="small muted" style="margin-top:8px">Ajuda mais usada ${an && an !== ag ? `no início: <b>${an}</b> → agora: <b>${ag}</b>` : `nas últimas sessões: <b>${ag}</b>`}.</p>`;
}
function grafico(pontos) {
  // pontos: [{d, v}] -> svg com viewBox fixo
  const W = 640, H = 200, L = 36, R = 16, T = 14, B = 30;
  const x = i => L + (pontos.length === 1 ? (W - L - R) / 2 : i * (W - L - R) / (pontos.length - 1)), y = v => T + (1 - v / 100) * (H - T - B);
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Evolução em porcentagem">
   ${[0, 50, 100].map(v => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" style="stroke:var(--line)"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end" font-size="12" style="fill:var(--muted)">${v}%</text>`).join('')}
   <polyline fill="none" style="stroke:var(--brand)" stroke-width="3" stroke-linejoin="round" points="${pontos.map((p, i) => `${x(i)},${y(p.v)}`).join(' ')}"/>
   ${pontos.map((p, i) => `<circle cx="${x(i)}" cy="${y(p.v)}" r="5.5" style="fill:var(--surface);stroke:var(--brand)" stroke-width="3"/><text x="${x(i)}" y="${y(p.v) - 12}" text-anchor="middle" font-size="13" font-weight="800" style="fill:var(--ink)">${p.v}%</text><text x="${x(i)}" y="${H - 8}" text-anchor="middle" font-size="12" style="fill:var(--muted)">${fmtDY(p.d).slice(0, 5)}</text>`).join('')}</svg>`;
}
function tChecklists(p) {
  const mids = [...new Set(S.aplicacoes.filter(a => a.pac === p.id).map(a => a.modelo))].filter(modelo);
  const ext = S.protExt.filter(x => x.pac === p.id).sort(desc);
  return `<div class="sec-h"><p class="muted small" style="max-width:60ch">Protocolos do app: 0 não realiza · 1 com ajuda total · 2 com ajuda parcial · 3 independente. O percentual é a soma dos pontos sobre o máximo possível. Em "Comparar itens", as dificuldades viram metas do plano.</p><div class="row"><button class="btn" data-a="protExt">${icon('plus')}Registrar resultado externo</button><button class="btn pri" data-a="escolherCk" data-id="${p.id}">${icon('plus')}Aplicar protocolo</button></div></div>
   ${mids.length ? `<div class="stack">${mids.map(mid => { const m = modelo(mid), aps = apsDe(p.id, mid); return `<div class="card"><div class="row sp"><div><h3 style="margin:0">${esc(m.nome)}</h3><span class="small muted">${areaTag(m.area)} ${aps.length} aplicaç${aps.length > 1 ? 'ões' : 'ão'}</span></div><div class="row"><button class="btn sm" data-a="verCk" data-m="${mid}">Comparar itens</button><button class="btn sm pri" data-a="aplicarCk" data-m="${mid}">Reaplicar</button></div></div><div class="fig">${grafico(aps.map(a => ({ d: a.data, v: pctAp(a, m) })))}</div></div>`; }).join('')}</div>` : '<div class="empty">Nenhum protocolo do app aplicado. A primeira aplicação cria a linha de base.</div>'}
   <div class="card" style="margin-top:16px"><div class="sec-h"><div><h3 style="margin:0">Protocolos aplicados fora do app</h3><span class="small muted">Testes padronizados e protocolos em papel: nome, resultado e o que foi observado.</span></div><button class="btn sm" data-a="protExt">${icon('plus')}Registrar resultado</button></div>
    ${ext.length ? ext.map(x => `<article class="ses" style="--c:${esc(prof(x.prof).cor)}"><div class="hd"><b>${esc(x.nome)}</b><span class="small muted">${fmtDY(x.data)} · ${esc(prof(x.prof).nome)}</span><span class="row" style="margin-left:auto"><button class="btn sm" data-a="metaDe" data-o="ext:${x.id}" data-t="">${icon('plus')}Criar meta</button><button class="btn sm icon" data-a="protExt" data-id="${x.id}" aria-label="Editar resultado">${icon('edit')}</button></span></div><p class="tx">${esc(x.resultado || '—')}</p></article>`).join('') : '<div class="empty">Nenhum resultado registrado.</div>'}</div>
   <p class="disclaimer" style="margin-top:16px">Os protocolos do app são roteiros de observação para acompanhar a evolução. Não substituem testes padronizados (como os aprovados no SATEPSI) nem protocolos fonoaudiológicos validados.</p>`;
}
function verCk(mid) {
  const p = pac(UI.pid), m = modelo(mid), aps = apsDe(p.id, mid).slice(-4);
  const esc4 = m.escala || ESCALA_PADRAO;
  modal({
    titulo: m.nome, wide: true,
    corpo: `<p class="small muted" style="margin-bottom:12px">${esc(p.nome)} · últimas ${aps.length} aplicações · ${esc4.map((e, i) => `${i} = ${esc(e)}`).join(' · ')}</p>
    <div class="scroll"><table class="cmp"><thead><tr><th>Item</th>${aps.map(a => `<th style="text-align:center">${fmtDY(a.data).slice(0, 5)}<br><span style="font-weight:600">${esc(primeiro(prof(a.prof).nome))}</span></th>`).join('')}</tr></thead><tbody>
    ${m.grupos.map(g => `<tr class="g"><td colspan="${aps.length + 1}">${esc(g.nome)}</td></tr>${g.itens.map(it => `<tr><td>${esc(it.t)}</td>${aps.map(a => { const v = a.resp[it.id]; return `<td class="s">${v == null ? '<span class="muted">–</span>' : `<span class="sc${v}" title="${esc(esc4[v])}">${v}</span>`}</td>`; }).join('')}</tr>`).join('')}`).join('')}
    <tr class="g"><td>Total</td>${aps.map(a => `<td class="s">${pctAp(a, m)}%</td>`).join('')}</tr></tbody></table></div>
    ${aps.filter(a => a.obs).map(a => `<p class="small" style="margin-top:8px"><b>${fmtDY(a.data)}:</b> ${esc(a.obs)}</p>`).join('')}
    ${(() => { const ul = aps.at(-1), dif = itensDe(m).filter(it => (ul.resp[it.id] ?? 0) <= 1); return dif.length ? `<h3 style="margin:20px 0 4px">Dificuldades na última aplicação</h3><p class="small muted" style="margin-bottom:10px">Itens com 0 ou 1 ponto. Toque em um item para criar uma meta no plano terapêutico.</p><div class="chips">${dif.slice(0, 30).map(it => `<button class="chip" data-a="metaDe" data-o="${mid}" data-t="${esc(it.t)}">${icon('plus')}${esc(it.t)}</button>`).join('')}</div>` : ''; })()}`,
    rodape: `<button class="btn" data-a="mclose">Fechar</button><button class="btn pri" data-a="aplicarCk" data-m="${mid}">Reaplicar</button>`
  });
}
function escolherCk(pid) {
  const p = pac(pid), areas = new Set(p.profs.map(id => prof(id).area));
  const ord = [...S.modelos].sort((a, b) => ((areas.has(b.area) || b.area === 'multi') - (areas.has(a.area) || a.area === 'multi')));
  modal({
    titulo: 'Escolha o protocolo',
    corpo: `<div class="list">${ord.map(m => `<button class="li" data-a="aplicarCk" data-m="${m.id}"><span class="b"><b>${esc(m.nome)}</b><span class="small muted">${esc(m.faixa)} · ${itensDe(m).length} itens</span></span>${areaTag(m.area)}</button>`).join('')}</div>`
  });
}

/* ---- aplicação do protocolo (tela cheia) ---- */
let CK = null;
function aplicarCk(mid) {
  fecharModal();
  const p = pac(UI.pid), m = modelo(mid), ant = apsDe(p.id, mid).at(-1);
  CK = { pac: p.id, mid, resp: {}, ant: ant ? ant.resp : {} };
  const esc4 = m.escala || ESCALA_PADRAO, n = itensDe(m).length;
  const ov = document.createElement('div'); ov.className = 'overlay'; ov.id = 'ov';
  ov.innerHTML = `<div class="ov-top"><div class="who"><b>${esc(m.nome)}</b><span>${esc(p.nome)} · ${idade(p.nasc)}</span></div><span><b id="ckN">0</b> de ${n}</span><button class="btn" data-a="ckFechar">Cancelar</button><button class="btn acc" data-a="ckSalvar">${icon('check')}Salvar</button></div>
  <div style="padding:clamp(14px,3vw,28px);max-width:980px;width:100%;margin:0 auto">
   <div class="row sp" style="margin-bottom:16px"><div class="scale-legend">${esc4.map((e, i) => `<span class="tag sc${i}">${i} · ${esc(e)}</span>`).join('')}</div>${ant ? `<button class="btn sm" data-a="ckRepetir">${icon('copy')}Repetir respostas de ${fmtDY(ant.data)} nos itens em branco</button>` : ''}</div>
   ${m.grupos.map(g => `<div class="ck-group"><h3>${esc(g.nome)}</h3>${g.itens.map(it => `<div class="ck-item"><div><div>${esc(it.t)}</div>${CK.ant[it.id] != null ? `<div class="prev">Anterior: ${esc(esc4[CK.ant[it.id]])}</div>` : ''}</div><div class="seg" role="group" aria-label="${esc(it.t)}">${[0, 1, 2, 3].map(v => `<button class="v${v}" data-a="ckSet" data-it="${it.id}" data-v="${v}" title="${esc(esc4[v])}" aria-pressed="false">${v}</button>`).join('')}</div></div>`).join('')}</div>`).join('')}
   <label class="f">Observações da aplicação<textarea id="ckObs" placeholder="Contexto, comportamento durante a avaliação, quem informou (criança, família, escola)…"></textarea></label>
   <p class="disclaimer" style="margin-top:14px">Roteiro de observação para acompanhamento clínico. Não substitui instrumentos padronizados.</p></div>`;
  document.body.append(ov);
}
function ckSet(it, v) {
  CK.resp[it] = v;
  document.querySelectorAll(`[data-a=ckSet][data-it="${it}"]`).forEach(b => { const on = +b.dataset.v === v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  $('#ckN').textContent = Object.keys(CK.resp).length;
}
function ckSalvar() {
  const m = modelo(CK.mid), n = itensDe(m).length, k = Object.keys(CK.resp).length;
  if (!k) { toast('Responda pelo menos um item'); return; }
  const go = () => { marcarRealizado(CK.pac, 'avaliacao'); S.aplicacoes.push({ id: uid('c'), pac: CK.pac, modelo: CK.mid, prof: UI.me, data: hoje(), resp: CK.resp, obs: $('#ckObs').value }); save(); $('#ov').remove(); CK = null; fecharModal(); UI.tab = 'checklists'; toast('Protocolo salvo'); render(); };
  if (k < n) confirmar(`${n - k} itens ficaram sem resposta e contarão como 0. Salvar assim?`, 'Salvar', go, false); else go();
}

/* ---- metas ---- */
function tMetas(p) {
  const l = S.metas.filter(g => g.pac === p.id);
  const grupo = (st, tit) => { const x = l.filter(g => g.status === st); return x.length ? `<div class="card"><h3>${tit}</h3>${x.map(g => `<div class="goal"><div class="row sp"><span class="row" style="gap:8px">${areaTag(g.area)}<b>${esc(g.texto)}</b>${faseTag(g)}</span><span class="row"><b>${g.progresso}%</b><button class="btn sm icon" data-a="editMeta" data-id="${g.id}" aria-label="Editar meta">${icon('edit')}</button></span></div><div class="bar"><i style="width:${g.progresso}%;background:var(--${g.area === 'psico' ? 'psico' : 'fono'})"></i></div>${origemTxt(g) || g.motivo ? `<p class="small" style="margin-top:6px"><b>Por quê:</b> ${esc([origemTxt(g), g.motivo].filter(Boolean).join(' — '))}</p>` : ''}${g.status === 'andamento' ? critHtml(g) : ''}<p class="small muted" style="margin-top:4px">${g.criterio ? `Critério de alcance: ${esc(g.criterio)} · ` : ''}Responsável: ${esc(prof(g.prof).nome)} · Prazo ${fmtDY(g.prazo)}</p></div>`).join('')}</div>` : ''; };
  const dv = S.devolutivas.filter(x => x.pac === p.id).sort(desc), pl = planoDe(p.id, UI.me), plS = planoSemana(p.id, UI.me);
  return `<div class="grid2" style="margin-bottom:18px"><div class="card"><div class="sec-h"><h3 style="margin:0">Devolutiva à família</h3><button class="btn sm ${dv.length ? '' : 'pri'}" data-a="devolutiva">${icon('msg')}${dv.length ? 'Nova devolutiva' : 'Registrar devolutiva'}</button></div>
     ${(() => { const pe = devPendentes(p); return dv.length && pe.length ? `<p class="crit" style="margin:0 0 8px">${icon('alert')}Falta a devolutiva de ${pe.map(a => AREAS[a].curto.toLowerCase()).join(' e ')}.</p>` : ''; })()}
     ${dv.length ? `<div class="list">${dv.map(x => `<button class="li" data-a="verDev" data-id="${x.id}"><span class="b"><span class="row" style="gap:8px"><b>${fmtDY(x.data)}</b>${areaTag(devArea(x))}</span><span class="small muted">${esc((x.profs || [x.prof]).map(id => primeiro(prof(id).nome)).join(' e '))}${x.acordo ? ' · ' + esc(x.acordo.slice(0, 100)) : ''}</span></span>${icon('right')}</button>`).join('')}</div>` : `<p class="small muted">Reunião em que a família conhece o resultado da avaliação e o plano. Ainda não registrada.${areasPac(p).length > 1 ? ' Pode ser conjunta (fono e psico) ou uma de cada área.' : ''}</p>`}</div>
    <div class="card"><div class="sec-h"><h3 style="margin:0">Planejamento da semana</h3><button class="btn sm ${plS ? '' : 'pri'}" data-a="planejar" data-id="${p.id}">${icon('edit')}${plS ? 'Revisar' : 'Planejar semana'}</button></div>
     ${pl ? `<p class="small muted">${plS ? 'Esta semana' : `Último: semana de ${fmtDY(pl.semana)}`} · ${pl.metas.length} meta${pl.metas.length === 1 ? '' : 's'} em foco</p>${pl.texto ? `<p class="small" style="margin-top:6px;white-space:pre-wrap">${esc(pl.texto)}</p>` : ''}` : '<p class="small muted">Revise o que já foi feito e escolha o que trabalhar nas sessões desta semana.</p>'}</div></div>
   <div class="sec-h"><p class="muted small" style="max-width:66ch">Cada meta mostra de onde veio e em que fase está: linha de base → intervenção → manutenção → generalização → adquirido. Quando a criança cumpre o critério (${S.clinica.crit.pct}% sem ajuda em ${S.clinica.crit.n} sessões seguidas, ou o da meta), o app avisa para avançar de fase.</p><button class="btn pri" data-a="novaMeta">${icon('plus')}Nova meta</button></div>
   <div class="stack">${grupo('andamento', 'Em andamento')}${grupo('atingida', 'Atingidas')}${grupo('pausada', 'Pausadas')}${l.length ? '' : '<div class="empty">Nenhuma meta. Defina metas com critério claro de alcance, por exemplo "80% de acerto em 3 sessões seguidas".</div>'}</div>`;
}
function origens(pid) {
  const mids = [...new Set(S.aplicacoes.filter(a => a.pac === pid).map(a => a.modelo))].filter(modelo);
  return [...mids.map(m => [m, 'Protocolo: ' + modelo(m).nome]), ...S.protExt.filter(x => x.pac === pid).map(x => ['ext:' + x.id, `Protocolo: ${x.nome} (${fmtDY(x.data)})`]), ['anamnese', 'Anamnese (relato da família)'], ['clinica', 'Observação clínica nas sessões']];
}
function formMeta(id, pre = {}) {
  const g = id ? S.metas.find(x => x.id === id) : { texto: pre.texto || '', area: me().area, prof: UI.me, criterio: '', prazo: addDays(hoje(), 90), progresso: 0, status: 'andamento', origem: pre.origem || '', motivo: pre.motivo || '' };
  modal({
    titulo: id ? 'Editar meta' : 'Nova meta',
    corpo: `<form class="form" id="fMeta"><label class="f full">Meta<input type="text" name="texto" value="${esc(g.texto)}" placeholder="Ex.: Produzir /s/ em início de palavra" required></label>
     <label class="f full">De onde veio <span class="h">por que trabalhar esta meta</span><select name="origem"><option value="">Não informado</option>${origens(UI.pid).map(([v, l]) => `<option value="${esc(v)}" ${g.origem === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>
     <label class="f full">O que foi observado<input type="text" name="motivo" value="${esc(g.motivo || '')}" placeholder="Ex.: no protocolo de sons, troca /s/ por /t/ em início de palavra"></label>
     <label class="f">Fase<select name="fase">${FASES.map(([k, l]) => `<option value="${k}" ${faseDe(g) === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
     <label class="f">Critério automático <span class="h">para avançar de fase</span><span class="row" style="gap:6px;flex-wrap:nowrap"><select name="cp" aria-label="Porcentagem sem ajuda">${[60, 70, 75, 80, 85, 90, 100].map(v => `<option value="${v}" ${critDe(g).pct === v ? 'selected' : ''}>${v}%</option>`).join('')}</select><span class="small">em</span><select name="cn" aria-label="Sessões seguidas">${[2, 3, 4, 5].map(v => `<option value="${v}" ${critDe(g).n === v ? 'selected' : ''}>${v} sessões</option>`).join('')}</select></span></label>
     <label class="f full">Critério de alcance <span class="h">descrição, opcional</span><input type="text" name="criterio" value="${esc(g.criterio)}" placeholder="Ex.: pede com palavra ou prancha em casa e na escola"></label>
     <label class="f">Área<select name="area">${Object.entries(AREAS).map(([k, a]) => `<option value="${k}" ${g.area === k ? 'selected' : ''}>${a.nome}</option>`).join('')}</select></label>
     <label class="f">Responsável<select name="prof">${S.profs.map(x => `<option value="${x.id}" ${g.prof === x.id ? 'selected' : ''}>${esc(x.nome)}</option>`).join('')}</select></label>
     <label class="f">Prazo<input type="date" name="prazo" value="${g.prazo}"></label>
     <label class="f">Situação<select name="status">${[['andamento', 'Em andamento'], ['atingida', 'Atingida'], ['pausada', 'Pausada']].map(([k, l]) => `<option value="${k}" ${g.status === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
     <label class="f full">Progresso: <output id="pv">${g.progresso}%</output><input type="range" name="progresso" min="0" max="100" step="5" value="${g.progresso}" oninput="this.form.querySelector('#pv').textContent=this.value+'%'"></label></form>`,
    rodape: `${id ? `<button class="btn danger" data-a="metaDel" data-id="${id}" style="margin-right:auto">${icon('trash')}Excluir</button>` : ''}<button class="btn" data-a="mclose">Cancelar</button><button class="btn pri" data-a="metaSalvar" data-id="${id || ''}">${icon('check')}Salvar</button>`
  });
}
function metaSalvar(id) {
  const f = form($('#fMeta')); if (!f.texto.trim()) { toast('Escreva a meta'); return; }
  let status = f.status, fase = f.fase;
  const antes = id ? S.metas.find(x => x.id === id).status : null;
  if (fase === 'adquirido' && antes === 'atingida' && status !== 'atingida') fase = 'manutencao'; // reabriu a meta
  else if (fase === 'adquirido') status = 'atingida'; else if (status === 'atingida') fase = 'adquirido';
  const d = { texto: f.texto.trim(), origem: f.origem, motivo: f.motivo.trim(), criterio: f.criterio, area: f.area, prof: f.prof, prazo: f.prazo, status, fase, progresso: status === 'atingida' ? 100 : +f.progresso,
    critPct: +f.cp === S.clinica.crit.pct ? null : +f.cp, critN: +f.cn === S.clinica.crit.n ? null : +f.cn };
  if (id) { const g = S.metas.find(x => x.id === id); if (faseDe(g) !== fase) d.faseDesde = hoje(); Object.assign(g, d); } else { S.metas.push({ id: uid('g'), pac: UI.pid, criado: hoje(), ...d }); UI.tab = 'metas'; }
  save(); fecharModal(); toast('Meta salva'); render();
}

/* ---- família ---- */
function tFamilia(p) {
  const l = S.familia.filter(f => f.pac === p.id).sort((a, b) => a.data < b.data ? 1 : -1);
  return `<div class="sec-h"><p class="muted small" style="max-width:62ch">Orientações para fazer em casa. Monte a mensagem, envie pelo WhatsApp do tablet e guarde o histórico do que foi orientado.</p><button class="btn pri" data-a="novaOri">${icon('msg')}Nova orientação</button></div>
   <div class="card">${l.length ? l.map(f => `<article class="ses" style="--c:${esc(prof(f.prof).cor)}"><div class="hd"><b>${fmtD(f.data)}</b><span class="small muted">${esc(prof(f.prof).nome)}</span></div>${f.itens.map(i => ORIENTACOES.find(o => o.id === i)).filter(Boolean).map(o => `<p><b>${esc(o.t)}.</b> ${esc(o.d)}</p>`).join('')}${f.texto ? `<p class="tx" style="margin-top:6px">${esc(f.texto)}</p>` : ''}</article>`).join('') : '<div class="empty">Nenhuma orientação registrada.</div>'}</div>`;
}
function msgOri(p, itens, extra) {
  const r = p.responsaveis[0] || {};
  const os = itens.map(i => ORIENTACOES.find(o => o.id === i)).filter(Boolean);
  return `Olá${r.nome ? ', ' + primeiro(r.nome) : ''}! Seguem as orientações para fazer em casa com ${primeiro(p.nome)}:\n\n${os.map((o, i) => `${i + 1}. ${o.t}: ${o.d}`).join('\n\n')}${extra ? `\n\n${extra}` : ''}\n\nQualquer dúvida, estamos à disposição.\n${me().nome} — ${S.clinica.nome}`;
}
function novaOri() {
  const p = pac(UI.pid), a = me().area;
  const ord = [...ORIENTACOES].sort((x, y) => (y.area === a) - (x.area === a));
  modal({
    titulo: 'Orientação para a família', wide: true,
    corpo: `<div class="grid2" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr)"><div><b class="small">Escolha as orientações</b><div class="list" style="margin-top:8px">${ord.map(o => `<label class="li" style="cursor:pointer"><input type="checkbox" class="oc" value="${o.id}" style="width:22px;height:22px"><span class="b"><b>${esc(o.t)}</b><span class="small muted">${esc(o.d)}</span></span>${areaTag(o.area)}</label>`).join('')}</div>
     <label class="f" style="margin-top:12px">Recado personalizado<textarea id="oExtra" placeholder="Ex.: Treinar as figuras do /s/ que foram na pasta."></textarea></label></div>
     <div><b class="small">Mensagem</b><textarea id="oMsg" style="min-height:360px;margin-top:8px" readonly></textarea><p class="small muted" id="oTel" style="margin-top:6px"></p></div></div>`,
    rodape: `<button class="btn" data-a="mclose">Cancelar</button><button class="btn" data-a="oriCopiar">${icon('copy')}Copiar</button><a class="btn" id="oWa" target="_blank" rel="noopener">${icon('whats')}WhatsApp</a><button class="btn pri" data-a="oriSalvar">${icon('check')}Salvar no histórico</button>`
  });
  const upd = () => {
    const it = [...document.querySelectorAll('.oc:checked')].map(c => c.value), txt = msgOri(p, it, $('#oExtra').value.trim());
    $('#oMsg').value = txt;
    const tel = (p.responsaveis[0]?.tel || '').replace(/\D/g, ''), num = tel.length >= 10 && tel.length <= 11 ? '55' + tel : tel;
    $('#oWa').href = `https://wa.me/${num}?text=${encodeURIComponent(txt)}`;
    $('#oTel').textContent = tel ? `Envio para ${p.responsaveis[0].nome} (${p.responsaveis[0].tel}).` : 'Sem telefone no cadastro: o WhatsApp abrirá para escolher o contato.';
  };
  document.querySelectorAll('.oc').forEach(c => c.addEventListener('change', upd)); $('#oExtra').addEventListener('input', upd); upd();
}

/* ---- equipe ---- */
function tEquipe(p) {
  const l = S.equipe.filter(e => e.pac === p.id).sort((a, b) => a.data < b.data ? -1 : 1);
  return `<div class="card"><h3>Discussão do caso</h3><p class="small muted" style="margin-bottom:8px">Recados entre fono e psico sobre este paciente: estratégias que funcionaram, combinados, relatos da família e da escola.</p>
   ${l.length ? l.map(e => { const x = prof(e.prof); return `<div class="note">${avProf(x, 'sm')}<div class="bub"><div class="row sp"><b class="small">${esc(x.nome)}</b><span class="tiny muted">${fmtD(e.data)}</span></div><p class="tx" style="white-space:pre-wrap">${esc(e.texto)}</p></div></div>`; }).join('') : '<div class="empty">Nenhum recado ainda.</div>'}
   <div class="row" style="margin-top:14px;align-items:flex-end;flex-wrap:nowrap"><textarea id="eqTx" placeholder="Escreva um recado para a equipe…" style="min-height:60px"></textarea><button class="btn pri" data-a="eqAdd">Enviar</button></div></div>`;
}

/* ---- relatório ---- */
function tRelatorio(p) {
  const t = hoje(), ini0 = UI.relPer ? addDays(t, -UI.relPer) : '0000-00-00';
  const daArea = id => UI.relArea === 'todas' || prof(id).area === UI.relArea;
  const ag = S.agenda.filter(a => a.pac === p.id && a.data >= ini0 && a.data <= t && daArea(a.prof));
  const re = ag.filter(a => a.status === 'realizado').length, fa = ag.filter(a => a.status === 'falta').length;
  const metas = S.metas.filter(g => g.pac === p.id && (UI.relArea === 'todas' || g.area === UI.relArea || g.area === 'multi'));
  const mids = [...new Set(S.aplicacoes.filter(a => a.pac === p.id && daArea(a.prof)).map(a => a.modelo))].filter(modelo);
  const ses = S.sessoes.filter(s => s.pac === p.id && s.data >= ini0 && daArea(s.prof)).sort((a, b) => a.data < b.data ? 1 : -1);
  const extR = S.protExt.filter(x => x.pac === p.id && daArea(x.prof)).sort((a, b) => a.data < b.data ? -1 : 1);
  const profsRel = [...new Set(ses.length ? ses.map(s => s.prof) : [UI.me])].map(prof);
  return `<div class="sec-h"><div class="row"><div class="chips">${[[90, '3 meses'], [180, '6 meses'], [365, '12 meses'], [0, 'Tudo']].map(([k, l]) => `<button class="chip ${UI.relPer === k ? 'on' : ''}" data-a="relPer" data-v="${k}">${l}</button>`).join('')}</div><div class="chips">${[['todas', 'Fono e psico'], ['fono', 'Só fono'], ['psico', 'Só psico']].map(([k, l]) => `<button class="chip ${UI.relArea === k ? 'on' : ''}" data-a="relArea" data-v="${k}">${l}</button>`).join('')}</div></div>
   <div class="row"><button class="btn" data-a="relCopiar">${icon('copy')}Copiar texto</button><button class="btn pri" data-a="relImprimir">${icon('print')}Imprimir / PDF</button></div></div>
  <article class="report" id="rel"><div class="row sp"><div><h1>Relatório de evolução</h1><p style="color:#5b6b72">${esc(S.clinica.nome)} · emitido em ${fmtDY(t)}</p></div></div>
   <h2>Identificação</h2><table><tr><td>Paciente</td><td>${esc(p.nome)}</td></tr><tr><td>Nascimento</td><td>${fmtDY(p.nasc)} (${idade(p.nasc)})</td></tr><tr><td>Responsável</td><td>${esc(p.responsaveis.map(r => r.nome).filter(Boolean).join(', '))}</td></tr><tr><td>Hipótese / diagnóstico</td><td>${esc(p.diagnostico)}${p.cid ? ` (CID ${esc(p.cid)})` : ''}</td></tr><tr><td>Período</td><td>${UI.relPer ? `${fmtDY(ini0)} a ${fmtDY(t)}` : `até ${fmtDY(t)}`}</td></tr></table>
   <h2>Queixa inicial</h2><p>${esc(p.queixa || '—')}</p>
   <h2>Frequência</h2><p>${re} sessões realizadas e ${fa} falta${fa === 1 ? '' : 's'} no período${re + fa ? `, com ${Math.round(re / (re + fa) * 100)}% de presença` : ''}.</p>
   <h2>Objetivos terapêuticos</h2>${metas.length ? `<table><thead><tr><th>Meta</th><th>Área</th><th>Fase</th><th style="text-align:right">Sem ajuda*</th><th style="text-align:right">Progresso</th></tr></thead><tbody>${metas.map(g => { const r = regMeta(g.id).filter(x => x.data >= ini0).slice(-3), ia = r.length ? Math.round(r.reduce((s, x) => s + x.a, 0) / r.reduce((s, x) => s + totT(x), 0) * 100) + '%' : '—'; return `<tr><td>${esc(g.texto)}${origemTxt(g) || g.motivo ? `<br><span style="font-size:12.5px;color:#5b6b72">${esc([origemTxt(g), g.motivo].filter(Boolean).join(' — '))}</span>` : ''}</td><td>${AREAS[g.area].curto}</td><td>${g.status === 'pausada' ? 'Pausada' : FASE_N[faseDe(g)]}</td><td class="n">${ia}</td><td class="n">${g.progresso}%</td></tr>`; }).join('')}</tbody></table><p style="font-size:13px;color:#5b6b72;margin-top:6px">*Respostas sem ajuda nas 3 últimas sessões do período.</p>` : '<p>Sem metas registradas.</p>'}
   <h2>Protocolos de avaliação e acompanhamento</h2>${mids.length ? `<table><thead><tr><th>Roteiro</th><th>Primeira</th><th>Última</th><th style="text-align:right">Variação</th></tr></thead><tbody>${mids.map(mid => { const m = modelo(mid), aps = apsDe(p.id, mid), a = pctAp(aps[0], m), b = pctAp(aps.at(-1), m); return `<tr><td>${esc(m.nome)}</td><td>${a}% (${fmtDY(aps[0].data)})</td><td>${b}% (${fmtDY(aps.at(-1).data)})</td><td class="n">${b - a > 0 ? '+' : ''}${b - a} pts</td></tr>`; }).join('')}</tbody></table><p style="font-size:13px;color:#5b6b72;margin-top:6px">Roteiros de observação clínica; não são testes padronizados.</p>` : ''}${extR.map(x => `<p style="margin-top:8px"><b>${esc(x.nome)} (${fmtDY(x.data)}):</b> ${esc(x.resultado)}</p>`).join('')}${mids.length || extR.length ? '' : '<p>Nenhum protocolo aplicado.</p>'}
   <h2>Síntese das sessões recentes</h2>${ses.length ? ses.slice(0, 4).map(s => `<p style="margin-bottom:8px"><b>${fmtDY(s.data)} (${AREAS[s.area].curto}):</b> ${esc(s.texto)}</p>`).join('') : '<p>Sem registros no período.</p>'}
   <h2>Considerações</h2><p contenteditable="true" style="min-height:60px;outline:1px dashed #ccc;padding:8px;border-radius:8px">Toque aqui para escrever as considerações e encaminhamentos antes de imprimir.</p>
   <div class="row" style="justify-content:space-around;gap:20px">${profsRel.map(x => `<div class="sig"><i></i><b>${esc(x.nome)}</b><span>${esc(AREAS[x.area].nome)} · ${esc(x.registro)}</span></div>`).join('')}</div></article>`;
}

/* ================= modo sessão ================= */
let SES = null, tmI = null;
function abrirSessao(opts) {
  fecharModal();
  const ag = opts.ag ? S.agenda.find(a => a.id === opts.ag) : null;
  const p = pac(ag ? ag.pac : opts.pac); if (!p) return;
  const area = me().area;
  const registro = opts.registro || (ag && ag.data < hoje());
  let metas = S.metas.filter(g => g.pac === p.id && g.status === 'andamento' && (g.area === area || g.area === 'multi'));
  const pl = registro ? null : planoSemana(p.id, UI.me);
  if (pl && pl.metas.length) { const so = metas.filter(g => pl.metas.includes(g.id)); if (so.length) metas = so; }
  SES = { pac: p.id, ag: ag && ag.data <= hoje() ? ag.id : null, area, registro, data: ag && registro ? ag.data : hoje(), dur: ag ? ag.dur : 45, t0: Date.now(), acc: 0, run: !registro,
    alvos: metas.map(g => ({ nome: g.texto, meta: g.id, a: 0, h: 0, e: 0, aj: {}, hist: [], prog: g.progresso })), participacao: 0, regulacao: 0, atividades: new Set(), fatores: new Set(), texto: '', casa: '' };
  const ult = S.sessoes.filter(s => s.pac === p.id && s.area === area).sort((a, b) => a.data < b.data ? 1 : -1)[0];
  const ov = document.createElement('div'); ov.className = 'overlay'; ov.id = 'ov';
  ov.innerHTML = `<div class="ov-top"><div class="who"><b>${esc(p.nome)}</b><span>${idade(p.nasc)} · ${esc(p.diagnostico)}</span></div>
   ${registro ? `<label class="row" style="color:#fff">Data <input type="date" id="sData" value="${SES.data}" style="width:auto"></label><label class="row" style="color:#fff">Min <input type="number" id="sDur" value="${SES.dur}" min="5" max="240" style="width:90px"></label>` : `<button class="btn" data-a="tmToggle" id="tmb">${icon('pause')}Pausar</button><div class="timer" id="tm" aria-live="off">00:00</div>`}
   <button class="btn" data-a="sesDescartar">Descartar</button><button class="btn acc" data-a="sesSalvar">${icon('check')}${registro ? 'Salvar registro' : 'Encerrar e salvar'}</button></div>
  <div class="ov-body"><div>
    ${pl ? `<div class="disclaimer" style="margin-bottom:14px;background:var(--fono-soft);color:var(--ink);white-space:pre-wrap"><b>Planejado para esta semana:</b> ${pl.texto ? esc(pl.texto) : `${pl.metas.length} meta(s) em foco`}</div>` : ''}
    ${ult ? `<div class="disclaimer" style="margin-bottom:14px"><b>Sessão anterior (${fmtD(ult.data)}):</b> ${esc(ult.texto)}${ult.fatores?.length || ult.fatoresTx ? `<br><b>Fatores do dia:</b> ${esc([...(ult.fatores || []), ult.fatoresTx].filter(Boolean).join(', '))}` : ''}${ult.casa ? `<br><b>Para casa:</b> ${esc(ult.casa)}` : ''}</div>` : ''}
    ${p.saude ? `<div class="disclaimer" style="margin-bottom:14px;background:var(--warn-soft)"><b>Atenção à saúde:</b> ${esc(p.saude)}</div>` : ''}
    <div class="sec-h"><h2>Alvos da sessão</h2><span class="small muted">Toque a cada tentativa. Se precisou de ajuda, toque no tipo de ajuda.</span></div>
    <div id="alvos">${alvosHtml()}</div>
    <div class="row" style="flex-wrap:nowrap;margin-bottom:18px"><input type="text" id="novoAlvo" placeholder="Novo alvo, ex.: /s/ inicial em palavras"><button class="btn" data-a="addAlvo">${icon('plus')}Adicionar</button></div>
    <div class="card"><h3>Atividades realizadas</h3><div class="chips">${ATIVIDADES[area].map(a => `<button class="chip" data-a="sAtv" data-v="${esc(a)}">${esc(a)}</button>`).join('')}</div></div></div>
   <div class="stack">
    <div class="card"><h3>Fatores do dia</h3><p class="small muted" style="margin:-4px 0 10px">O que pode ter influenciado a sessão. Aparece no gráfico de desempenho.</p><div class="chips">${FATORES.map(f => `<button class="chip" data-a="sFat" data-v="${esc(f)}" style="min-height:36px;font-size:13.5px">${esc(f)}</button>`).join('')}</div><input type="text" id="sFatTx" placeholder="Outro fator (opcional)" style="margin-top:10px"></div>
    <div class="card"><h3>Participação</h3><div class="scale5">${[1, 2, 3, 4, 5].map(v => `<button data-a="sEsc" data-k="participacao" data-v="${v}">${v}</button>`).join('')}</div><div class="row sp tiny muted" style="margin-top:4px"><span>pouco engajado</span><span>muito engajado</span></div>
     <h3 style="margin-top:16px">Regulação emocional</h3><div class="scale5">${[1, 2, 3, 4, 5].map(v => `<button data-a="sEsc" data-k="regulacao" data-v="${v}">${v}</button>`).join('')}</div><div class="row sp tiny muted" style="margin-top:4px"><span>desorganizado</span><span>bem regulado</span></div></div>
    <div class="card"><h3>Evolução</h3><div class="chips" style="margin-bottom:10px">${NOTAS_RAPIDAS.map(n => `<button class="chip" data-a="sNota" data-v="${esc(n)}" style="min-height:36px;font-size:13.5px">${esc(n)}</button>`).join('')}</div><textarea id="sTexto" style="min-height:150px" placeholder="O que foi trabalhado, como a criança respondeu, observações…"></textarea></div>
    <div class="card"><h3>Orientação para casa</h3><select id="sOri" style="margin-bottom:8px"><option value="">Escolher da biblioteca…</option>${ORIENTACOES.filter(o => o.area === area).map(o => `<option value="${o.id}">${esc(o.t)}</option>`).join('')}</select><textarea id="sCasa" placeholder="O que a família deve fazer até a próxima sessão"></textarea></div>
    <div class="card"><h3>Resumo para o responsável</h3><p class="small muted" style="margin:-4px 0 8px">Vai na frequência. O responsável lê e assina ao final. Se ficar em branco, usa o texto da evolução.</p><textarea id="sResumo" placeholder="Ex.: Hoje trabalhamos nomeação de figuras. Ele participou bem e pediu ajuda poucas vezes."></textarea></div></div></div>`;
  document.body.append(ov);
  $('#sTexto').addEventListener('input', e => SES.texto = e.target.value);
  $('#sCasa').addEventListener('input', e => SES.casa = e.target.value);
  $('#sOri').addEventListener('change', e => { const o = ORIENTACOES.find(x => x.id === e.target.value); if (o) { const c = $('#sCasa'); c.value = (c.value ? c.value + '\n' : '') + o.d; SES.casa = c.value; } e.target.value = ''; });
  if (!registro) { clearInterval(tmI); tmI = setInterval(tick, 1000); tick(); }
}
function tick() { if (!SES || SES.registro) return; const ms = SES.acc + (SES.run ? Date.now() - SES.t0 : 0), s = Math.floor(ms / 1000); const el = $('#tm'); if (el) el.textContent = `${pad(Math.floor(s / 60))}:${pad(s % 60)}`; }
function alvosHtml() {
  if (!SES.alvos.length) return '<div class="empty" style="margin-bottom:12px">Sem metas em andamento para a sua área. Adicione um alvo abaixo ou crie metas na ficha.</div>';
  return SES.alvos.map((t, i) => { const tot = t.a + t.h + t.e, g = t.meta ? S.metas.find(x => x.id === t.meta) : null; return `<div class="target"><div class="row sp"><span class="row" style="gap:8px"><b>${esc(t.nome)}</b>${g ? faseTag(g) : ''}</span><button class="btn sm ghost" data-a="undo" data-i="${i}" aria-label="Desfazer última contagem">${icon('undo')}Desfazer</button></div>
   ${g ? critHtml(g, false) : ''}
   <div class="cnt"><button class="tap a" data-a="cnt" data-i="${i}" data-k="a"><b id="t${i}a">${t.a}</b>Acerto<small>sem ajuda</small></button>
    <div class="ajg"><div class="ajh">Com ajuda <b id="t${i}h">${t.h}</b></div><div class="ajb">${AJUDAS.map(([k, n]) => `<button class="aj" data-a="cnt" data-i="${i}" data-k="h" data-j="${k}" aria-label="Com ajuda ${n.toLowerCase()}"><b id="t${i}j${k}">${t.aj[k] || 0}</b>${n}</button>`).join('')}</div></div>
    <button class="tap e" data-a="cnt" data-i="${i}" data-k="e"><b id="t${i}e">${t.e}</b>Erro</button><div class="pct"><span id="t${i}p">${tot ? Math.round(t.a / tot * 100) + '%' : '–'}</span><small>sem ajuda</small></div></div>
   ${t.meta ? `<div class="prog"><span class="small muted">Progresso da meta</span><button class="btn sm icon" data-a="prog" data-i="${i}" data-d="-5" aria-label="Diminuir">−</button><div class="bar"><i id="t${i}b" style="width:${t.prog}%"></i></div><b id="t${i}v" style="min-width:44px;text-align:right">${t.prog}%</b><button class="btn sm icon" data-a="prog" data-i="${i}" data-d="5" aria-label="Aumentar">+</button></div>` : ''}</div>`; }).join('');
}
function updAlvo(i) { const t = SES.alvos[i], tot = t.a + t.h + t.e; ['a', 'h', 'e'].forEach(k => $(`#t${i}${k}`).textContent = t[k]); AJUDAS.forEach(([k]) => $(`#t${i}j${k}`).textContent = t.aj[k] || 0); $(`#t${i}p`).textContent = tot ? Math.round(t.a / tot * 100) + '%' : '–'; }
function sesSalvar() {
  const texto = $('#sTexto').value.trim();
  if (!texto && !SES.alvos.some(t => t.a + t.h + t.e)) { toast('Escreva a evolução ou registre algum alvo'); $('#sTexto').focus(); return; }
  const data = SES.registro ? $('#sData').value || hoje() : hoje();
  const dur = SES.registro ? +$('#sDur').value || 45 : Math.max(1, Math.round((SES.acc + (SES.run ? Date.now() - SES.t0 : 0)) / 60000));
  S.sessoes.push({ id: uid('s'), pac: SES.pac, prof: UI.me, data, ag: SES.ag, dur, area: SES.area, participacao: SES.participacao, regulacao: SES.regulacao, atividades: [...SES.atividades], fatores: [...SES.fatores], fatoresTx: $('#sFatTx').value.trim(), texto, casa: $('#sCasa').value.trim(), resumo: $('#sResumo').value.trim() || texto, freq: null, hora: SES.registro ? '' : new Date(SES.t0).toTimeString().slice(0, 5), alvos: SES.alvos.filter(t => t.a + t.h + t.e).map(t => ({ nome: t.nome, meta: t.meta, a: t.a, h: t.h, e: t.e, aj: Object.fromEntries(Object.entries(t.aj).filter(([, v]) => v)) })) });
  SES.alvos.forEach(t => { if (t.meta) { const g = S.metas.find(x => x.id === t.meta); if (g) g.progresso = t.prog; } });
  if (SES.ag) { const a = S.agenda.find(x => x.id === SES.ag); if (a) a.status = 'realizado'; }
  const sid = S.sessoes.at(-1).id;
  save(); fecharSessao(); render(); freqModal(sid, true);
}
/* ---- frequência assinada pelo responsável ---- */
const sigSvg = (p, cls = '') => `<svg class="sigimg ${cls}" viewBox="0 0 600 200" aria-label="Assinatura"><path d="${esc(p)}" fill="none" stroke="#1b2a30" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const agoraISO = () => { const d = new Date(); return `${hoje()}T${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
const horaSes = s => s.hora || (s.ag && S.agenda.find(a => a.id === s.ag)?.hora) || '';
let SIG = null;
function sigInit(cv) {
  const r = cv.getBoundingClientRect(), dpr = window.devicePixelRatio || 1; cv.width = r.width * dpr; cv.height = r.height * dpr;
  const g = cv.getContext('2d'); g.scale(dpr, dpr); g.lineWidth = 2.6; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#1b2a30';
  SIG = { pts: [], w: r.width, h: r.height, g, cv }; let on = false, last = null;
  const P = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  cv.onpointerdown = e => { e.preventDefault(); cv.setPointerCapture?.(e.pointerId); on = true; last = P(e); SIG.pts.push([last]); cv.parentElement.classList.add('on'); };
  cv.onpointermove = e => { if (!on) return; const q = P(e); if (Math.hypot(q[0] - last[0], q[1] - last[1]) < 2) return; g.beginPath(); g.moveTo(last[0], last[1]); g.lineTo(q[0], q[1]); g.stroke(); SIG.pts.at(-1).push(q); last = q; };
  cv.onpointerup = cv.onpointercancel = () => { on = false; };
}
function sigPath() { if (!SIG) return ''; const k = 600 / SIG.w; return SIG.pts.filter(t => t.length > 2).map(t => 'M' + t.map(([x, y]) => `${Math.round(x * k)} ${Math.round(y * k)}`).join('L')).join(''); }
function freqModal(sid, aoSalvar = false) {
  const s = S.sessoes.find(x => x.id === sid); if (!s) return;
  const p = pac(s.pac), pr = prof(s.prof), rs = p.responsaveis.filter(r => r.nome), h = horaSes(s);
  modal({
    titulo: aoSalvar ? 'Sessão salva. Agora, a frequência' : 'Frequência da sessão',
    corpo: `<div class="freqhd">${avProf(pr, 'sm')}<div><b>${esc(p.nome)}</b><span class="small muted">${fmtD(s.data)}${h ? ', ' + h : ''} · ${s.dur} min · ${AREAS[s.area].nome}</span><span class="small muted">${esc(pr.nome)}${pr.registro ? ' · ' + esc(pr.registro) : ''}</span></div></div>
     <label class="f">Resumo da sessão <span class="h">O responsável lê este texto antes de assinar.</span><textarea id="fqRes" style="min-height:90px">${esc(s.resumo || s.texto || '')}</textarea></label>
     <div class="form" style="margin-top:14px"><label class="f">Quem assina<select id="fqQuem">${rs.map((r, i) => `<option value="${i}">${esc(r.nome)}${r.parentesco ? ` (${esc(r.parentesco)})` : ''}</option>`).join('')}<option value="o">Outra pessoa</option></select></label>
     <label class="f" id="fqOutroL" ${rs.length ? 'hidden' : ''}>Nome e parentesco<input type="text" id="fqOutro" placeholder="Ex.: Ana Souza, avó"></label></div>
     <div class="sigpad"><canvas id="fqCv" aria-label="Quadro para a assinatura do responsável"></canvas><span class="sigtip">Assine aqui com o dedo</span><span class="sigline"></span><button class="btn sm" data-a="fqLimpar" type="button">${icon('undo')}Limpar</button></div>
     <p id="fqWarn" class="small" style="color:var(--bad);margin-top:8px"></p>`,
    rodape: `<button class="btn" data-a="mclose" style="margin-right:auto">Assinar depois</button><button class="btn pri" data-a="fqSalvar" data-id="${sid}">${icon('check')}Confirmar assinatura</button>`
  });
  if (!rs.length) $('#fqQuem').value = 'o';
  $('#fqQuem').onchange = e => { $('#fqOutroL').hidden = e.target.value !== 'o'; };
  requestAnimationFrame(() => sigInit($('#fqCv')));
}
function folhaFreq(pid) {
  const p = pac(pid), m = UI.fqMes || hoje().slice(0, 7);
  const l = S.sessoes.filter(s => s.pac === pid && s.data.startsWith(m) && (UI.evoFilter === 'todas' || s.area === UI.evoFilter)).sort((a, b) => (a.data + horaSes(a)) < (b.data + horaSes(b)) ? -1 : 1);
  const nm = new Date(m + '-15T12:00').toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }), ass = l.filter(s => s.freq).length;
  modal({
    titulo: 'Folha de frequência', wide: true,
    corpo: `<div class="row sp" style="margin-bottom:14px"><div class="row"><button class="btn icon sm" data-a="fqMes" data-p="${pid}" data-d="-1" aria-label="Mês anterior">${icon('left')}</button><b style="min-width:150px;text-align:center">${nm}</b><button class="btn icon sm" data-a="fqMes" data-p="${pid}" data-d="1" aria-label="Próximo mês">${icon('right')}</button></div><button class="btn pri" data-a="relImprimir">${icon('print')}Imprimir / PDF</button></div>
     <article class="report freqrep"><h1>Folha de frequência</h1><p style="color:#5b6b72;margin-bottom:12px">${esc(S.clinica.nome)} · ${nm}${UI.evoFilter !== 'todas' ? ' · ' + AREAS[UI.evoFilter].nome : ''}</p>
      <table class="id"><tr><td>Paciente</td><td>${esc(p.nome)}</td><td>Convênio</td><td>${esc(p.convenio || '—')}</td></tr><tr><td>Responsável</td><td colspan="3">${esc(p.responsaveis.map(r => r.nome).filter(Boolean).join(', ') || '—')}</td></tr></table>
      ${l.length ? `<table class="fq"><thead><tr><th>Data</th><th>Profissional</th><th>Resumo da sessão</th><th>Assinatura do responsável</th></tr></thead><tbody>${l.map(s => { const pr = prof(s.prof), h = horaSes(s); return `<tr><td><b>${fmtDY(s.data).slice(0, 5)}</b><br><span class="muted">${h || ''}${h ? ' · ' : ''}${s.dur} min</span></td><td>${esc(pr.nome)}<br><span class="muted">${AREAS[s.area].curto}</span></td><td>${esc(s.freq?.resumo || s.resumo || s.texto || '')}</td><td class="as">${s.freq ? `${sigSvg(s.freq.ass)}<span class="muted">${esc(s.freq.nome)}${s.freq.parentesco ? ` (${esc(s.freq.parentesco)})` : ''}</span>` : `<span class="pend">Falta assinar</span>${pr.id === UI.me ? `<button class="btn sm noprint" data-a="freqAssinar" data-id="${s.id}">Colher assinatura</button>` : ''}`}</td></tr>`; }).join('')}</tbody></table>
      <p style="margin-top:12px">${l.length} sess${l.length > 1 ? 'ões' : 'ão'} no mês, ${ass} assinada${ass === 1 ? '' : 's'}.</p><div class="row" style="justify-content:space-around;gap:20px">${[...new Set(l.map(s => s.prof))].map(prof).map(x => `<div class="sig"><i></i><b>${esc(x.nome)}</b><span>${esc(AREAS[x.area].nome)}${x.registro ? ' · ' + esc(x.registro) : ''}</span></div>`).join('')}</div>` : '<p style="margin-top:16px">Nenhuma sessão registrada neste mês.</p>'}</article>`
  });
}
function fecharSessao() { vozParar(); clearInterval(tmI); SES = null; $('#ov')?.remove(); fecharModal(); }

/* ================= modelos de protocolo ================= */
function vModelos() {
  const bloco = a => { const l = S.modelos.filter(m => m.area === a); return l.length ? `<h2 style="margin:22px 0 12px">${AREAS[a].nome}</h2><div class="pgrid">${l.map(m => { const usos = S.aplicacoes.filter(x => x.modelo === m.id).length; return `<div class="pcard" style="cursor:default"><div class="row sp"><span class="nm">${esc(m.nome)}</span>${m.base ? '<span class="tag">Padrão</span>' : '<span class="tag warn">Da clínica</span>'}</div><span class="small muted">${esc(m.faixa)} · ${itensDe(m).length} itens · ${usos} aplicaç${usos === 1 ? 'ão' : 'ões'}</span><span class="small">${esc(m.desc)}</span><div class="row" style="margin-top:auto"><button class="btn sm" data-a="verModelo" data-m="${m.id}">Ver itens</button><button class="btn sm" data-a="dupModelo" data-m="${m.id}">${icon('copy')}Duplicar</button>${m.base ? '' : `<button class="btn sm" data-a="editModelo" data-m="${m.id}">${icon('edit')}Editar</button>`}</div></div>`; }).join('')}</div>` : ''; };
  return {
    titulo: 'Protocolos',
    html: `<div class="sec-h"><p class="muted" style="max-width:66ch">Protocolos de avaliação e acompanhamento. Os padrões vêm com o app; duplique um para adaptar ou cadastre os protocolos da clínica (fono, psicologia e ABA). Para testes padronizados em papel, registre o resultado na ficha do paciente.</p><button class="btn pri" data-a="novoModelo">${icon('plus')}Novo protocolo</button></div>
     ${bloco('fono')}${bloco('psico')}${bloco('multi')}
     <p class="disclaimer" style="margin-top:22px">Roteiros de observação elaborados a partir de marcos do desenvolvimento amplamente usados na prática clínica. Não são instrumentos padronizados nem substituem avaliação formal.</p>`
  };
}
function verModelo(mid) {
  const m = modelo(mid);
  modal({ titulo: m.nome, corpo: `<p class="muted small" style="margin-bottom:10px">${esc(m.desc)} · Escala: ${(m.escala || ESCALA_PADRAO).map((e, i) => `${i} ${esc(e)}`).join(', ')}</p>${m.grupos.map(g => `<h3 style="margin:14px 0 6px">${esc(g.nome)}</h3><ul style="margin:0;padding-left:20px">${g.itens.map(i => `<li>${esc(i.t)}</li>`).join('')}</ul>`).join('')}` });
}
function formModelo(mid, dup) {
  const m = mid ? modelo(mid) : null;
  const txt = m ? m.grupos.map(g => `# ${g.nome}\n${g.itens.map(i => i.t).join('\n')}`).join('\n\n') : '# Grupo 1\nPrimeiro item\nSegundo item';
  const editId = m && !dup ? m.id : '';
  modal({
    titulo: editId ? 'Editar protocolo' : 'Novo protocolo', wide: true,
    corpo: `<form class="form" id="fMod"><label class="f full">Nome<input type="text" name="nome" value="${esc(m ? (dup ? m.nome + ' (cópia)' : m.nome) : '')}" required></label>
     <label class="f">Área<select name="area">${Object.entries(AREAS).map(([k, a]) => `<option value="${k}" ${m?.area === k ? 'selected' : ''}>${a.nome}</option>`).join('')}</select></label>
     <label class="f">Faixa etária / público<input type="text" name="faixa" value="${esc(m?.faixa || '')}"></label>
     <label class="f">Escala<select name="escala"><option value="p">Não realiza · Ajuda total · Ajuda parcial · Independente</option><option value="s" ${m && (m.escala || [])[0] === ESCALA_SONS[0] ? 'selected' : ''}>Ausente · Só imitação · Espontâneo com erros · Adquirido</option></select></label>
     <label class="f">Descrição<input type="text" name="desc" value="${esc(m?.desc || '')}"></label>
     <label class="f full">Itens <span class="h">um por linha. Comece uma linha com # para criar um grupo.</span><textarea name="itens" style="min-height:300px;font-family:inherit">${esc(txt)}</textarea></label></form>`,
    rodape: `${editId && !S.aplicacoes.some(a => a.modelo === editId) ? `<button class="btn danger" data-a="modDel" data-m="${editId}" style="margin-right:auto">${icon('trash')}Excluir</button>` : ''}<button class="btn" data-a="mclose">Cancelar</button><button class="btn pri" data-a="modSalvar" data-m="${editId}">${icon('check')}Salvar</button>`
  });
}
function modSalvar(editId) {
  const f = form($('#fMod')); if (!f.nome.trim()) { toast('Dê um nome ao protocolo'); return; }
  const antigo = editId ? modelo(editId) : null, porTexto = {};
  if (antigo) itensDe(antigo).forEach(i => porTexto[i.t] = i.id);
  const grupos = []; let g = null;
  f.itens.split('\n').map(l => l.trim()).filter(Boolean).forEach(l => {
    if (l.startsWith('#')) { g = { nome: l.replace(/^#+\s*/, '') || 'Grupo', itens: [] }; grupos.push(g); }
    else { if (!g) { g = { nome: 'Itens', itens: [] }; grupos.push(g); } g.itens.push({ id: porTexto[l] || uid('i'), t: l }); }
  });
  if (!grupos.some(x => x.itens.length)) { toast('Inclua pelo menos um item'); return; }
  const d = { nome: f.nome.trim(), area: f.area, faixa: f.faixa, desc: f.desc, escala: f.escala === 's' ? ESCALA_SONS : ESCALA_PADRAO, grupos: grupos.filter(x => x.itens.length), base: false };
  if (antigo) Object.assign(antigo, d); else S.modelos.push({ id: uid('m'), ...d });
  save(); fecharModal(); toast('Protocolo salvo'); render();
}

/* ================= ajustes ================= */
function vConfig() {
  return {
    titulo: 'Ajustes',
    html: `<div class="grid2"><div class="stack">
     <div class="card"><div class="sec-h"><div class="row">${avProf(prof(UI.me), 'lg')}<div><h3 style="margin:0">${esc(prof(UI.me).nome)}</h3><span class="small muted">${esc(AREAS[prof(UI.me).area].nome)}</span></div></div><button class="btn sm" data-a="meuPerfil">${icon('edit')}Foto e PIN</button></div></div>
     <div class="card"><h3>Clínica</h3><form class="form" id="fCli"><label class="f full">Nome da clínica<input type="text" name="nome" value="${esc(S.clinica.nome)}"></label>
      <label class="f">Reaplicar protocolos a cada<select name="reav">${[30, 60, 90, 120, 180].map(d => `<option value="${d}" ${+S.clinica.reavaliacaoDias === d ? 'selected' : ''}>${d} dias</option>`).join('')}</select></label>
      <label class="f">Salas <span class="h">separadas por vírgula</span><input type="text" name="salas" value="${esc(S.clinica.salas.join(', '))}"></label>
      <label class="f full">Critério de aquisição padrão <span class="h">quando o app sugere avançar a meta de fase; cada meta pode ter o seu</span><span class="row" style="gap:8px;flex-wrap:nowrap"><select name="cp" aria-label="Porcentagem sem ajuda">${[60, 70, 75, 80, 85, 90, 100].map(v => `<option value="${v}" ${S.clinica.crit.pct === v ? 'selected' : ''}>${v}% sem ajuda</option>`).join('')}</select><span class="small">em</span><select name="cn" aria-label="Sessões seguidas">${[2, 3, 4, 5].map(v => `<option value="${v}" ${S.clinica.crit.n === v ? 'selected' : ''}>${v} sessões seguidas</option>`).join('')}</select></span></label></form><div class="row" style="margin-top:14px"><button class="btn pri" data-a="cliSalvar">${icon('check')}Salvar</button></div></div>
     <div class="card"><div class="sec-h"><h3 style="margin:0">Profissionais</h3><button class="btn sm" data-a="profForm">${icon('plus')}Adicionar</button></div><div class="list">${S.profs.map(p => `<button class="li" data-a="profForm" data-id="${p.id}">${avProf(p, 'sm')}<span class="b"><b>${esc(p.nome)}</b><span class="small muted">${esc(AREAS[p.area].nome)} · ${esc(p.registro)}</span></span>${icon('edit')}</button>`).join('')}</div></div></div>
    <div class="stack">
     <div class="card"><h3>Cópia de segurança</h3><p class="small muted" style="margin-bottom:12px">Os dados ficam guardados neste tablet. Faça uma cópia toda semana e guarde em local seguro. A mesma cópia serve para levar os dados a outro tablet.</p>
      <div class="row"><button class="btn" data-a="exportar">${icon('down')}Baixar cópia</button><button class="btn" data-a="exportarCopiar">${icon('copy')}Copiar dados</button><label class="btn">${icon('up')}Restaurar cópia<input type="file" id="imp" accept=".json,application/json" hidden></label></div></div>
     <div class="card"><h3>Guia do app</h3><p class="small muted" style="margin-bottom:12px">Fluxograma com o caminho de cada atendimento e o mapa de todas as telas.</p><a class="btn" href="fluxo.html">${icon('book')}Ver como o app funciona</a></div>
     <div class="card"><h3>Privacidade (LGPD)</h3><p class="small">Dados de saúde de crianças são dados sensíveis. Use PIN em cada profissional, mantenha o tablet com senha de tela, não compartilhe o aparelho fora da equipe e registre o consentimento dos responsáveis para o tratamento dos dados.</p></div>
     <div class="card"><h3>Dados de demonstração</h3><p class="small muted" style="margin-bottom:12px">${S.demo ? 'O app está com pacientes fictícios para apresentação.' : 'O app está com os dados da clínica.'}</p>
      <div class="row"><button class="btn" data-a="restaurarDemo">Recarregar demonstração</button><button class="btn danger" data-a="zerar">Começar do zero</button></div></div></div></div>`,
    depois: () => { $('#imp').addEventListener('change', importar); }
  };
}
function avProf(p, cls = '') { return p.foto ? `<span class="av ${cls} foto" style="background:${esc(p.cor)}"><img src="${esc(p.foto)}" alt=""></span>` : `<span class="av ${cls}" style="background:${esc(p.cor)}">${esc(ini(p.nome))}</span>`; }
function fotoCampo(p) {
  const f = UI.fotoTmp === undefined ? p.foto : UI.fotoTmp;
  return `<div class="fotoc" id="fotoC">${avProf({ ...p, foto: f, nome: p.nome || '?' }, 'xl')}<div class="stack" style="gap:8px"><b>Foto de perfil</b><span class="small muted">Aparece na tela de entrada, no topo e nos recados.</span><div class="row"><label class="btn sm">${icon('camera')}${f ? 'Trocar foto' : 'Escolher foto'}<input type="file" accept="image/*" id="fotoIn" hidden></label>${f ? `<button type="button" class="btn sm ghost danger" data-a="fotoTirar">Remover</button>` : ''}</div></div></div>`;
}
function fotoRedraw(p) { const c = $('#fotoC'); if (c) c.outerHTML = fotoCampo(p); }
function fotoLer(file, cb) {
  const fr = new FileReader();
  fr.onload = () => { const im = new Image(); im.onload = () => { const t = 256, c = document.createElement('canvas'); c.width = c.height = t; const k = Math.min(im.width, im.height), g = c.getContext('2d'); g.drawImage(im, (im.width - k) / 2, (im.height - k) / 2, k, k, 0, 0, t, t); cb(c.toDataURL('image/jpeg', .82)); }; im.onerror = () => toast('Não foi possível abrir essa imagem'); im.src = fr.result; };
  fr.readAsDataURL(file);
}
document.addEventListener('change', e => {
  if (e.target.id !== 'fotoIn' || !e.target.files[0]) return;
  const ref = UI.fotoRef; fotoLer(e.target.files[0], url => { UI.fotoTmp = url; fotoRedraw(ref); });
});
function meuPerfil() {
  const p = prof(UI.me); UI.fotoTmp = undefined; UI.fotoRef = p;
  modal({
    titulo: 'Meu perfil',
    corpo: `${fotoCampo(p)}
     <p class="small muted" style="margin:14px 0 4px">${esc(p.nome)} · ${esc(AREAS[p.area].nome)}${p.registro ? ' · ' + esc(p.registro) : ''}</p>
     <h3 style="margin:18px 0 4px">Trocar PIN</h3><p class="small muted" style="margin-bottom:10px">Deixe em branco se não quiser trocar.</p>
     <form class="form" id="fMeu" autocomplete="off"><label class="f full">PIN atual<input type="password" name="atual" inputmode="numeric" maxlength="4" autocomplete="off"></label>
     <label class="f">Novo PIN<input type="password" name="novo" inputmode="numeric" maxlength="4" autocomplete="new-password"></label>
     <label class="f">Repita o novo PIN<input type="password" name="novo2" inputmode="numeric" maxlength="4" autocomplete="new-password"></label></form>
     <p id="meuWarn" class="small" style="color:var(--bad);margin-top:10px"></p>`,
    rodape: `<button class="btn" data-a="sair" style="margin-right:auto">${icon('lock')}Bloquear</button><button class="btn" data-a="mclose">Cancelar</button><button class="btn pri" data-a="meuSalvar">${icon('check')}Salvar</button>`
  });
}
function profForm(id) {
  const p = id ? prof(id) : { nome: '', area: 'fono', registro: '', cor: PAL[S.profs.length % PAL.length], pin: '' };
  UI.fotoTmp = undefined; UI.fotoRef = p;
  modal({
    titulo: id ? 'Editar profissional' : 'Novo profissional',
    corpo: `${fotoCampo(p)}<form class="form" id="fProf" style="margin-top:16px"><label class="f full">Nome<input type="text" name="nome" value="${esc(p.nome)}" required></label>
     <label class="f">Área<select name="area"><option value="fono" ${p.area === 'fono' ? 'selected' : ''}>Fonoaudiologia</option><option value="psico" ${p.area === 'psico' ? 'selected' : ''}>Psicologia</option></select></label>
     <label class="f">Registro<input type="text" name="registro" value="${esc(p.registro)}" placeholder="CRFa ou CRP"></label>
     <label class="f">Cor na agenda<input type="color" name="cor" value="${esc(p.cor)}" style="min-height:46px;width:100%"></label>
     <label class="f">PIN de 4 números<input type="password" name="pin" inputmode="numeric" maxlength="4" pattern="[0-9]{4}" value="" placeholder="${id ? 'Deixe em branco para manter' : '4 números'}"></label></form>${id && id !== UI.me ? '<p class="small muted" style="margin-top:10px">Use o PIN aqui só se a pessoa esqueceu o dela. Para trocar o próprio PIN, cada profissional toca no seu nome, no topo da tela.</p>' : ''}<p id="prWarn" class="small" style="color:var(--bad);margin-top:10px"></p>`,
    rodape: `${id && S.profs.length > 1 ? `<button class="btn danger" data-a="profDel" data-id="${id}" style="margin-right:auto">${icon('trash')}Remover</button>` : ''}<button class="btn" data-a="mclose">Cancelar</button><button class="btn pri" data-a="profSalvar" data-id="${id || ''}">${icon('check')}Salvar</button>`
  });
}
function exportJSON() { return JSON.stringify({ ...S, exportado: new Date().toISOString() }); }
function importar(e) {
  const f = e.target.files[0]; if (!f) return;
  const r = new FileReader();
  r.onload = () => { try { const d = JSON.parse(r.result); if (!d.v || !Array.isArray(d.pacientes) || !Array.isArray(d.profs)) throw 0; confirmar(`Restaurar a cópia com ${d.pacientes.length} pacientes? Os dados atuais deste tablet serão substituídos.`, 'Restaurar', () => { delete d.exportado; S = d; save(); UI.me = null; try { sessionStorage.removeItem('crescer.me'); } catch (x) {} fecharModal(); toast('Cópia restaurada'); render(); }); } catch (x) { toast('Arquivo inválido'); } };
  r.readAsText(f);
}

/* ================= sugestões dos testes ================= */
function relSug() {
  const l = S.sugestoes || [];
  return `Sugestões para o app — ${S.clinica.nome}\n${fmtDY(hoje())}\n\n` + (l.length ? l.map((x, i) => `${i + 1}. [${x.tipo}] ${x.tela}\n${x.texto}\n(${prof(x.prof).nome}, ${fmtDY(x.data)})`).join('\n\n') : 'Nenhuma sugestão registrada.');
}
function sugestaoModal() {
  const tab = (TABS.find(t => t[0] === UI.tab) || [])[1];
  const tela = { inicio: 'Início', agenda: 'Agenda', pacientes: 'Pacientes', paciente: 'Ficha do paciente' + (tab ? ' — ' + tab : ''), modelos: 'Protocolos', config: 'Ajustes' }[UI.view] || 'Geral';
  const l = S.sugestoes || [];
  modal({
    titulo: 'Sugestões para o app', wide: true,
    corpo: `<p class="small muted">Anote o que está faltando, o que não funcionou ou ideias de melhoria. No final, envie a lista para quem está desenvolvendo o app.</p>
     <form class="form" id="fSug" style="margin-top:12px"><label class="f">Tipo<select name="tipo">${['Está faltando', 'Não funcionou', 'Difícil de usar', 'Ideia de melhoria'].map(t => `<option>${t}</option>`).join('')}</select></label>
      <label class="f">Tela<input type="text" name="tela" value="${esc(tela)}"></label>
      <label class="f full">O que você sugere?<textarea name="texto" placeholder="Ex.: Precisamos controlar as guias autorizadas pelo convênio de cada paciente."></textarea></label></form>
     <div class="row" style="margin-top:10px"><button class="btn pri" data-a="sugAdd">${icon('plus')}Adicionar à lista</button></div>
     <h3 style="margin:20px 0 8px">Lista para enviar (${l.length})</h3>
     ${l.length ? `<div class="list">${l.map((x, i) => `<div class="li" style="cursor:default"><span class="b"><b>${esc(x.tipo)} · ${esc(x.tela)}</b><span class="small" style="display:block;white-space:pre-wrap">${esc(x.texto)}</span><span class="tiny muted">${esc(prof(x.prof).nome)} · ${fmtDY(x.data)}</span></span><button class="btn sm icon" data-a="sugDel" data-i="${i}" aria-label="Remover sugestão">${icon('trash')}</button></div>`).join('')}</div>` : '<div class="empty">Nenhuma sugestão ainda.</div>'}`,
    rodape: `<button class="btn" data-a="mclose">Fechar</button><button class="btn" data-a="sugCopiar">${icon('copy')}Copiar lista</button><a class="btn pri" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(relSug())}">${icon('whats')}Enviar por WhatsApp</a>`
  });
}

/* ================= ações ================= */
const A = {
  anamnese: d => formAnamnese(d.id || UI.pid),
  anaSalvar: d => anaSalvar(d.id, d.ag || null),
  agAnamnese: d => { const a = S.agenda.find(x => x.id === d.ag); fecharModal(); formAnamnese(a.pac, a.id); },
  agAvaliar: d => { const a = S.agenda.find(x => x.id === d.ag); fecharModal(); UI.pid = a.pac; UI.view = 'paciente'; UI.tab = 'checklists'; render(); escolherCk(a.pac); },
  agDevolutiva: d => { const a = S.agenda.find(x => x.id === d.ag); fecharModal(); UI.pid = a.pac; UI.view = 'paciente'; UI.tab = 'metas'; render(); formDev(null, a.id); },
  protExt: d => formProtExt(d.id || null),
  extSalvar: d => extSalvar(d.id || null),
  extDel: d => confirmar('Excluir este resultado de protocolo?', 'Excluir', () => { S.protExt = S.protExt.filter(x => x.id !== d.id); S.metas.forEach(g => { if (g.origem === 'ext:' + d.id) g.origem = ''; }); save(); render(); }),
  metaDe: d => formMeta(null, { origem: d.o, texto: d.t || '', motivo: d.t ? 'Dificuldade na avaliação: ' + d.t.charAt(0).toLowerCase() + d.t.slice(1) : '' }),
  devolutiva: () => formDev(null),
  verDev: d => { const x = S.devolutivas.find(v => v.id === d.id), p = pac(x.pac); modal({ titulo: `Devolutiva de ${fmtDY(x.data)}`, wide: true, corpo: `<p class="small muted"><span class="row" style="gap:8px">${areaTag(devArea(x))}${esc((x.profs || [x.prof]).map(id => prof(id).nome).join(' e '))}${x.participantes ? ' · com ' + esc(x.participantes) : ''}</span></p><div style="margin-top:12px">${devVivoHtml(p, devArea(x))}</div>${x.texto ? `<h4 style="margin:14px 0 4px">O que foi conversado</h4><p style="white-space:pre-wrap">${esc(x.texto)}</p>` : ''}${x.acordo ? `<div class="casa" style="margin-top:14px;padding:12px;border-radius:12px;background:var(--warn-soft)"><b>Combinados:</b> ${esc(x.acordo)}</div>` : ''}`, rodape: `<button class="btn" data-a="mclose">Fechar</button><button class="btn" data-a="devCopiarId" data-id="${x.id}">${icon('copy')}Copiar</button><button class="btn" data-a="devEdit" data-id="${x.id}">${icon('edit')}Editar</button>` }); },
  devEdit: d => formDev(d.id),
  devSalvar: d => devSalvar(d.id || null, d.ag || null),
  devDel: d => confirmar('Excluir esta devolutiva?', 'Excluir', () => { S.devolutivas = S.devolutivas.filter(x => x.id !== d.id); save(); render(); }),
  devCopiar: () => copiar(devTextoCompleto({ ...devDoForm(), pac: UI.pid })),
  devCopiarId: d => copiar(devTextoCompleto(S.devolutivas.find(v => v.id === d.id))),
  planejar: d => planejar(d.id),
  plSalvar: d => plSalvar(d.id),
  metaAtingida: d => { const g = S.metas.find(x => x.id === d.id); const tx = $('#plTx')?.value; g.status = 'atingida'; g.progresso = 100; save(); toast('Meta marcada como atingida'); planejar(d.p); if (tx != null) $('#plTx').value = tx; },
  sugestao: () => sugestaoModal(),
  sugAdd: () => { const f = form($('#fSug')); if (!f.texto.trim()) { toast('Escreva a sugestão'); return; } (S.sugestoes = S.sugestoes || []).push({ tipo: f.tipo, tela: f.tela, texto: f.texto.trim(), prof: UI.me, data: hoje() }); save(); toast('Sugestão anotada'); sugestaoModal(); },
  sugDel: d => { S.sugestoes.splice(+d.i, 1); save(); sugestaoModal(); },
  sugCopiar: () => copiar(relSug()),
  nav: d => { UI.view = d.v; fecharModal(); render(); window.scrollTo(0, 0); },
  sair: () => { fecharModal(); UI.me = null; UI.pinProf = null; UI.pin = ''; try { sessionStorage.removeItem('crescer.me'); } catch (e) {} render(); },
  pickProf: d => { UI.pinProf = d.id; UI.pin = ''; render(); },
  pinKey: d => {
    if (d.k === 'c') UI.pin = UI.pin.slice(0, -1); else if (UI.pin.length < 4) UI.pin += d.k;
    if (UI.pin.length === 4) {
      if (UI.pin === prof(UI.pinProf).pin) { UI.me = UI.pinProf; UI.view = 'inicio'; try { sessionStorage.setItem('crescer.me', UI.me); } catch (e) {} UI.pin = ''; render(); return; }
      UI.pin = ''; render(); $('#pin')?.classList.add('shake'); return;
    }
    document.querySelectorAll('#pin i').forEach((el, i) => el.classList.toggle('f', i < UI.pin.length));
  },
  mclose: () => fecharModal(),
  mok: () => { const f = modalCb.ok; fecharModal(); f && f(); },
  novoMenu: () => modal({ titulo: 'Criar', corpo: `<div class="list"><button class="li" data-a="novoAg">${icon('cal')}<span class="b"><b>Agendamento</b><span class="small muted">Marcar atendimento, com repetição semanal</span></span></button><button class="li" data-a="novoPac">${icon('users')}<span class="b"><b>Paciente</b><span class="small muted">Cadastro da criança e dos responsáveis</span></span></button><button class="li" data-a="escolherPacSessao">${icon('play')}<span class="b"><b>Sessão</b><span class="small muted">Iniciar atendimento ou registrar evolução</span></span></button></div>` }),
  escolherPacSessao: () => { const l = S.pacientes.filter(p => p.status === 'ativo' && p.profs.includes(UI.me)); modal({ titulo: 'Sessão com qual paciente?', corpo: `<div class="list">${l.map(p => `<button class="li" data-a="sessaoPac" data-id="${p.id}"><span class="av sm" style="background:${corP(p.id)}">${esc(ini(p.nome))}</span><span class="b"><b>${esc(p.nome)}</b><span class="small muted">${idade(p.nasc)}</span></span></button>`).join('') || '<div class="empty">Nenhum paciente vinculado a você.</div>'}</div>` }); },
  novoAg: () => formAg(),
  novoAgEm: (d, el, e) => { if (e.target !== el) return; const r = el.getBoundingClientRect(); const m = Math.floor(((e.clientY - r.top) / HH * 60 + H0 * 60) / 15) * 15; formAg({ data: d.d, hora: fromMin(Math.min(Math.max(m, H0 * 60), (H1 - 1) * 60)), prof: ['meus', 'todos'].includes(UI.agFilter) ? UI.me : UI.agFilter }); },
  novoAgPac: d => formAg({ pac: d.id }),
  agSalvar: d => agSalvar(d.id || null),
  agSalvarForcar: d => agSalvar(d.id || null, true),
  agEdit: d => formAg({}, d.id),
  agDel: d => confirmar('Excluir este agendamento?', 'Excluir', () => { S.agenda = S.agenda.filter(a => a.id !== d.id); save(); render(); toast('Agendamento excluído'); }),
  agStatus: d => { S.agenda.find(a => a.id === d.id).status = d.s; save(); render(); verAg(d.id); },
  verAg: d => verAg(d.id),
  agWeek: d => { UI.agWeek = +d.d === 0 ? 0 : UI.agWeek + +d.d; UI.agDay = null; render(); },
  agFilter: d => { UI.agFilter = d.f; render(); },
  agDay: d => { UI.agDay = d.d; render(); },
  pFilter: d => { UI.pFilter = d.f; render(); },
  novoPac: () => formPac(),
  editPac: d => formPac(d.id),
  pacSalvar: d => pacSalvar(d.id || null),
  pacDel: d => confirmar('Excluir o paciente e todo o histórico dele (agenda, anamnese, sessões, protocolos, plano)? Isso não pode ser desfeito. Para encerrar o acompanhamento, prefira marcar como Alta.', 'Excluir definitivamente', () => { const id = d.id; S.pacientes = S.pacientes.filter(p => p.id !== id); LISTAS.forEach(k => S[k] = S[k].filter(x => x.pac !== id)); save(); UI.view = 'pacientes'; render(); toast('Paciente excluído'); }),
  abrirPac: d => { fecharModal(); UI.pid = d.id; UI.view = 'paciente'; UI.tab = 'resumo'; render(); window.scrollTo(0, 0); },
  tab: d => { UI.tab = d.t; render(); },
  evoFilter: d => { UI.evoFilter = d.f; render(); },
  sessao: d => abrirSessao({ ag: d.ag }),
  sessaoPac: d => { const a = S.agenda.find(x => x.pac === d.id && x.prof === UI.me && tipoAg(x) === 'sessao' && x.data === hoje() && ['agendado', 'confirmado'].includes(x.status)); abrirSessao(a ? { ag: a.id } : { pac: d.id }); },
  registroAvulso: d => abrirSessao({ pac: d.id, registro: true }),
  freqAssinar: d => freqModal(d.id),
  folhaFreq: d => { UI.fqMes = hoje().slice(0, 7); folhaFreq(d.id); },
  fqMes: d => { const [y, m] = (UI.fqMes || hoje().slice(0, 7)).split('-').map(Number), n = new Date(y, m - 1 + +d.d, 1); UI.fqMes = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}`; folhaFreq(d.p); },
  fqLimpar: () => { const cv = $('#fqCv'); if (!cv) return; cv.parentElement.classList.remove('on'); sigInit(cv); },
  fqSalvar: d => {
    const s = S.sessoes.find(x => x.id === d.id), p = pac(s.pac), w = $('#fqWarn'), q = $('#fqQuem').value, ass = sigPath();
    let nome, parentesco = '';
    if (q === 'o') { nome = $('#fqOutro').value.trim(); if (!nome) { w.textContent = 'Escreva o nome de quem está assinando.'; $('#fqOutro').focus(); return; } }
    else { const r = p.responsaveis.filter(r => r.nome)[+q]; nome = r.nome; parentesco = r.parentesco || ''; }
    if (!ass) { w.textContent = 'Falta a assinatura. Peça para o responsável assinar no quadro.'; return; }
    const resumo = $('#fqRes').value.trim();
    s.resumo = resumo; s.freq = { resumo, nome, parentesco, ass, em: agoraISO() };
    save(); fecharModal(); toast('Frequência assinada'); render();
  },
  tmToggle: () => { if (SES.run) { SES.acc += Date.now() - SES.t0; SES.run = false; $('#tmb').innerHTML = `${icon('play')}Continuar`; } else { SES.t0 = Date.now(); SES.run = true; $('#tmb').innerHTML = `${icon('pause')}Pausar`; } tick(); },
  cnt: d => { const t = SES.alvos[+d.i]; t[d.k]++; if (d.j) t.aj[d.j] = (t.aj[d.j] || 0) + 1; t.hist.push(d.j ? 'h:' + d.j : d.k); updAlvo(+d.i); },
  undo: d => { const t = SES.alvos[+d.i], k = t.hist.pop(); if (!k) return; if (k.startsWith('h:')) { t.h--; t.aj[k.slice(2)]--; } else t[k]--; updAlvo(+d.i); },
  sFat: (d, el) => { if (SES.fatores.has(d.v)) SES.fatores.delete(d.v); else SES.fatores.add(d.v); el.classList.toggle('on'); },
  avancar: d => { avancarMeta(d.id); if ($('#mbg') && $('#plTx')) { const tx = $('#plTx').value; planejar(S.metas.find(x => x.id === d.id).pac); $('#plTx').value = tx; } else render(); },
  voz: (d, el) => voz(el),
  prog: d => { const t = SES.alvos[+d.i]; t.prog = Math.max(0, Math.min(100, t.prog + +d.d)); $(`#t${d.i}b`).style.width = t.prog + '%'; $(`#t${d.i}v`).textContent = t.prog + '%'; },
  addAlvo: () => { const v = $('#novoAlvo').value.trim(); if (!v) return; SES.alvos.push({ nome: v, meta: null, a: 0, h: 0, e: 0, aj: {}, hist: [], prog: 0 }); $('#novoAlvo').value = ''; $('#alvos').innerHTML = alvosHtml(); },
  sAtv: (d, el) => { if (SES.atividades.has(d.v)) SES.atividades.delete(d.v); else SES.atividades.add(d.v); el.classList.toggle('on'); },
  sEsc: (d, el) => { SES[d.k] = +d.v; el.parentElement.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === el)); },
  sNota: d => { const t = $('#sTexto'); t.value = (t.value ? t.value.replace(/\s*$/, '') + (/[.!?]$/.test(t.value.trim()) ? ' ' : '. ') : '') + d.v + '.'; SES.texto = t.value; },
  sesSalvar: () => sesSalvar(),
  sesDescartar: () => confirmar('Descartar esta sessão? Nada será salvo.', 'Descartar', fecharSessao),
  escolherCk: d => escolherCk(d.id),
  aplicarCk: d => aplicarCk(d.m),
  verCk: d => verCk(d.m),
  ckSet: d => ckSet(d.it, +d.v),
  ckRepetir: () => { for (const k in CK.ant) if (CK.resp[k] == null) ckSet(k, CK.ant[k]); toast('Respostas anteriores aplicadas. Ajuste o que mudou.'); },
  ckFechar: () => confirmar('Sair sem salvar o protocolo?', 'Sair', () => { $('#ov')?.remove(); CK = null; }),
  ckSalvar: () => ckSalvar(),
  novaMeta: () => formMeta(),
  editMeta: d => formMeta(d.id),
  metaSalvar: d => metaSalvar(d.id || null),
  metaDel: d => confirmar('Excluir esta meta?', 'Excluir', () => { S.metas = S.metas.filter(g => g.id !== d.id); save(); render(); }),
  novaOri: () => novaOri(),
  oriCopiar: () => copiar($('#oMsg').value),
  oriSalvar: () => { const it = [...document.querySelectorAll('.oc:checked')].map(c => c.value), ex = $('#oExtra').value.trim(); if (!it.length && !ex) { toast('Escolha ao menos uma orientação'); return; } S.familia.push({ id: uid('f'), pac: UI.pid, prof: UI.me, data: hoje(), itens: it, texto: ex }); save(); fecharModal(); toast('Orientação registrada'); render(); },
  eqAdd: () => { const v = $('#eqTx').value.trim(); if (!v) return; S.equipe.push({ id: uid('e'), pac: UI.pid, prof: UI.me, data: hoje(), texto: v }); save(); render(); },
  relPer: d => { UI.relPer = +d.v; render(); },
  relArea: d => { UI.relArea = d.v; render(); },
  relCopiar: () => copiar($('#rel').innerText),
  relImprimir: () => { try { window.print(); } catch (e) { toast('Impressão indisponível aqui. Use Copiar texto.'); } },
  novoModelo: () => formModelo(),
  verModelo: d => verModelo(d.m),
  dupModelo: d => formModelo(d.m, true),
  editModelo: d => formModelo(d.m),
  modSalvar: d => modSalvar(d.m || null),
  modDel: d => confirmar('Excluir este protocolo?', 'Excluir', () => { S.modelos = S.modelos.filter(m => m.id !== d.m); save(); render(); }),
  cliSalvar: () => { const f = form($('#fCli')); S.clinica.nome = f.nome.trim() || S.clinica.nome; S.clinica.reavaliacaoDias = +f.reav; S.clinica.salas = f.salas.split(',').map(s => s.trim()).filter(Boolean); if (!S.clinica.salas.length) S.clinica.salas = ['Sala 1']; S.clinica.crit = { pct: +f.cp || 80, n: +f.cn || 3 }; save(); toast('Ajustes salvos'); render(); },
  profForm: d => profForm(d.id),
  meuPerfil: () => meuPerfil(),
  fotoTirar: () => { UI.fotoTmp = null; fotoRedraw(UI.fotoRef); },
  meuSalvar: () => {
    const p = prof(UI.me), f = form($('#fMeu')), w = $('#meuWarn');
    if (f.atual || f.novo || f.novo2) {
      if (f.atual !== p.pin) { w.textContent = 'O PIN atual não confere.'; return; }
      if (!/^\d{4}$/.test(f.novo)) { w.textContent = 'O novo PIN precisa ter 4 números.'; return; }
      if (f.novo !== f.novo2) { w.textContent = 'Os dois campos do novo PIN estão diferentes.'; return; }
      p.pin = f.novo;
    }
    if (UI.fotoTmp !== undefined) p.foto = UI.fotoTmp || null;
    save(); fecharModal(); toast(f.novo ? 'PIN trocado' : 'Perfil salvo'); render();
  },
  profSalvar: d => {
    const f = form($('#fProf')); if (!f.nome.trim()) { $('#prWarn').textContent = 'Informe o nome.'; return; }
    if ((!d.id || f.pin) && !/^\d{4}$/.test(f.pin)) { $('#prWarn').textContent = 'O PIN precisa ter 4 números.'; return; }
    const x = { nome: f.nome.trim(), area: f.area, registro: f.registro, cor: f.cor };
    if (f.pin) x.pin = f.pin;
    if (UI.fotoTmp !== undefined) x.foto = UI.fotoTmp || null;
    if (d.id) Object.assign(prof(d.id), x); else S.profs.push({ id: uid('pr'), ...x });
    save(); fecharModal(); toast('Profissional salvo'); render();
  },
  profDel: d => { if (d.id === UI.me) { toast('Você não pode remover o próprio perfil em uso'); return; } confirmar('Remover este profissional? O histórico de atendimentos dele continua nos prontuários.', 'Remover', () => { S.profs = S.profs.filter(p => p.id !== d.id); S.pacientes.forEach(p => p.profs = p.profs.filter(x => x !== d.id)); save(); render(); }); },
  exportar: () => { try { const b = new Blob([exportJSON()], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `backup-${S.clinica.nome.replace(/\W+/g, '-').toLowerCase()}-${hoje()}.json`; document.body.append(a); a.click(); a.remove(); toast('Cópia baixada'); } catch (e) { toast('Download indisponível aqui. Use Copiar dados.'); } },
  exportarCopiar: () => copiar(exportJSON()),
  restaurarDemo: () => confirmar('Substituir os dados atuais pelos pacientes fictícios de demonstração?', 'Recarregar', () => { const sg = S.sugestoes; S = gerarDemo(); if (sg) S.sugestoes = sg; save(); A.sair(); }),
  zerar: () => confirmar('Apagar todos os pacientes, agendas e registros deste tablet? Profissionais, ajustes e modelos são mantidos. Faça uma cópia antes.', 'Apagar tudo', () => { S = { ...S, pacientes: [], demo: false }; LISTAS.forEach(k => S[k] = []); save(); render(); toast('Dados apagados'); })
};
document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]'); if (!el) return;
  const f = A[el.dataset.a]; if (!f) return;
  if (el.tagName === 'A') return;
  e.preventDefault(); f(el.dataset, el, e);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && $('#mbg')) fecharModal();
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role=button][data-a]')) { e.preventDefault(); e.target.click(); }
  if (e.key === 'Enter' && e.target.id === 'novoAlvo') A.addAlvo();
  if (!UI.me && UI.pinProf && /^[0-9]$/.test(e.key) && !$('#mbg')) A.pinKey({ k: e.key });
  if (!UI.me && UI.pinProf && e.key === 'Backspace') A.pinKey({ k: 'c' });
});
// bloqueio automático depois de 15 minutos sem uso
let idleT; const idle = () => { clearTimeout(idleT); idleT = setTimeout(() => { if (UI.me && !SES && !CK) A.sair(); }, 15 * 60 * 1000); };
['pointerdown', 'keydown'].forEach(ev => document.addEventListener(ev, idle, { passive: true })); idle();
setInterval(() => { if (UI.me && UI.view === 'inicio' && !$('#mbg') && !$('#ov')) render(); }, 60000);
try { if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) {}
render();
}
