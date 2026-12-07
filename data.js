/* Conteúdo clínico de referência e dados de demonstração.
   Os protocolos do app são roteiros de observação para acompanhamento,
   não instrumentos padronizados ou validados. */

const AREAS = {
  fono: { nome: 'Fonoaudiologia', curto: 'Fono' },
  psico: { nome: 'Psicologia', curto: 'Psico' },
  multi: { nome: 'Interdisciplinar', curto: 'Equipe' }
};

const ESCALA_PADRAO = ['Não realiza', 'Com ajuda total', 'Com ajuda parcial', 'Independente'];
const ESCALA_SONS = ['Ausente', 'Só em imitação', 'Espontâneo com erros', 'Adquirido'];

// Modelos base: grupos -> itens. Os ids dos itens são gerados uma vez e guardados.
const MODELOS_BASE = [
  { id: 'm-ling', nome: 'Marcos de linguagem e comunicação', area: 'fono', faixa: '1 a 5 anos',
    desc: 'Compreensão, expressão e uso social da linguagem oral.',
    grupos: [
      ['Compreensão', ['Responde ao próprio nome', 'Compreende ordens simples com apoio de gesto', 'Compreende ordens simples sem gesto', 'Identifica partes do corpo', 'Compreende ordens com duas etapas', 'Compreende noções espaciais (dentro, fora, em cima, embaixo)', 'Compreende perguntas "o quê", "onde" e "quem"', 'Compreende perguntas "por quê" e "como"']],
      ['Expressão', ['Usa gestos para se comunicar (apontar, dar tchau)', 'Fala palavras isoladas com intenção comunicativa', 'Combina duas palavras', 'Usa frases de 3 a 4 palavras', 'Nomeia objetos e figuras do dia a dia', 'Usa pronomes (eu, meu, você)', 'Faz perguntas', 'Relata fatos recentes em sequência', 'Reconta uma história curta']],
      ['Uso social (pragmática)', ['Inicia a interação comunicativa', 'Faz pedidos verbais', 'Respeita turnos na conversa', 'Mantém o assunto da conversa']]
    ] },
  { id: 'm-sons', nome: 'Sons da fala (português brasileiro)', area: 'fono', faixa: '2 a 7 anos', escala: ESCALA_SONS,
    desc: 'Inventário de fonemas e estruturas silábicas, observado em nomeação e fala espontânea.',
    grupos: [
      ['Plosivas', ['/p/ — pato', '/b/ — bola', '/t/ — tatu', '/d/ — dado', '/k/ — casa', '/g/ — gato']],
      ['Nasais', ['/m/ — mão', '/n/ — navio', '/ɲ/ — ninho (nh)']],
      ['Fricativas', ['/f/ — faca', '/v/ — vaca', '/s/ — sapo', '/z/ — zebra', '/ʃ/ — chave', '/ʒ/ — janela']],
      ['Líquidas', ['/l/ — lua', '/ʎ/ — palhaço (lh)', '/ɾ/ — barata (r fraco)', '/R/ — rato (r forte)']],
      ['Estruturas silábicas', ['S no fim da sílaba — pasta', 'R no fim da sílaba — porta', 'Encontro com L — planta', 'Encontro com R — prato']]
    ] },
  { id: 'm-mo', nome: 'Motricidade orofacial e alimentação', area: 'fono', faixa: 'todas as idades',
    desc: 'Respiração, postura oral, mastigação, deglutição e praxias.',
    grupos: [
      ['Respiração e repouso', ['Respiração predominantemente nasal', 'Lábios fechados em repouso', 'Língua em repouso na papila (atrás dos dentes de cima)']],
      ['Mastigação e deglutição', ['Mastiga sólidos com lábios fechados', 'Mastigação bilateral alternada', 'Aceita texturas variadas (pastoso, sólido, misto)', 'Deglute sem projetar a língua', 'Bebe em copo aberto sem escape', 'Usa canudo']],
      ['Praxias', ['Movimentos de língua sob comando (elevar, lateralizar, estalar)', 'Movimentos de lábios (bico, sorriso)', 'Sopro dirigido (bolhas, apito)']]
    ] },
  { id: 'm-social', nome: 'Comunicação social e interação', area: 'multi', faixa: 'TEA e atrasos do desenvolvimento',
    desc: 'Atenção compartilhada, imitação, brincar e comunicação funcional. Pode ser preenchido por fono e psico.',
    grupos: [
      ['Atenção e engajamento', ['Responde quando chamado pelo nome', 'Contato visual durante a interação', 'Segue o apontar do adulto (atenção compartilhada)', 'Mostra ou aponta para compartilhar interesse']],
      ['Imitação e brincar', ['Imita ações com objetos', 'Imita gestos e movimentos', 'Brincar funcional (usa o brinquedo para o fim dele)', 'Brincar simbólico (faz de conta)', 'Brinca junto com outra criança']],
      ['Comunicação funcional', ['Faz pedidos (gesto, figura, fala ou CAA)', 'Recusa de forma funcional', 'Escolhe entre duas opções', 'Usa prancha ou aplicativo de CAA quando disponível']]
    ] },
  { id: 'm-escrita', nome: 'Consciência fonológica e pré-alfabetização', area: 'fono', faixa: '4 a 8 anos',
    desc: 'Habilidades que sustentam a leitura e a escrita.',
    grupos: [
      ['Rima e aliteração', ['Identifica palavras que rimam', 'Produz uma rima', 'Identifica palavras que começam com o mesmo som']],
      ['Sílabas', ['Separa palavras em sílabas', 'Junta sílabas para formar palavras', 'Identifica a sílaba inicial', 'Retira ou troca sílabas (manipulação)']],
      ['Sons e letras', ['Identifica o som inicial (fonema)', 'Reconhece as letras do próprio nome', 'Associa letra e som']]
    ] },
  { id: 'm-emo', nome: 'Regulação emocional e comportamento', area: 'psico', faixa: '3 a 12 anos',
    desc: 'Reconhecimento de emoções, autorregulação e comportamento na sessão.',
    grupos: [
      ['Reconhecer emoções', ['Nomeia emoções básicas (alegria, tristeza, raiva, medo)', 'Reconhece emoções em figuras e em outras pessoas', 'Relaciona a emoção com a situação que a causou']],
      ['Autorregulação', ['Tolera esperar a vez', 'Tolera frustração (perder, ouvir "não")', 'Usa estratégia de calma com ajuda (respiração, cantinho da calma)', 'Usa estratégia de calma sozinho', 'Faz transições entre atividades sem desorganizar']],
      ['Comportamento na sessão', ['Segue os combinados da sessão', 'Permanece na atividade pelo tempo esperado', 'Pede ajuda de forma adequada', 'Comportamentos disruptivos pouco frequentes']]
    ] },
  { id: 'm-hs', nome: 'Habilidades sociais', area: 'psico', faixa: '4 a 12 anos',
    desc: 'Convivência, cooperação e empatia.',
    grupos: [
      ['Convivência', ['Cumprimenta e se despede', 'Compartilha materiais', 'Espera a vez em jogos', 'Aceita as ideias do outro na brincadeira']],
      ['Conflito e empatia', ['Resolve pequenos conflitos com ajuda', 'Demonstra empatia (consola, oferece ajuda)', 'Faz e mantém amizades (relato da família ou da escola)']]
    ] },
  { id: 'm-fe', nome: 'Atenção e funções executivas', area: 'psico', faixa: '4 a 12 anos',
    desc: 'Atenção sustentada, controle inibitório, planejamento e flexibilidade.',
    grupos: [
      ['Atenção', ['Mantém atenção em atividade dirigida (5 a 10 min)', 'Retoma a atividade depois de se distrair', 'Segue instruções com várias etapas']],
      ['Controle e planejamento', ['Espera o sinal antes de agir (controle de impulso)', 'Planeja a sequência de passos (montar, construir)', 'Aceita mudança de regra ou de rotina', 'Organiza os materiais ao final']]
    ] }
];

// Biblioteca de orientações para a família
const ORIENTACOES = [
  { id: 'o1', area: 'fono', t: 'Leitura compartilhada', d: 'Leiam juntos 10 minutos por dia um livro com figuras. Aponte, nomeie e pergunte "o que é isso?". Espere a resposta antes de ajudar.' },
  { id: 'o2', area: 'fono', t: 'Narrar a rotina', d: 'Durante o banho, a comida e a troca de roupa, fale em frases curtas o que vocês estão fazendo: "agora vamos lavar a mão".' },
  { id: 'o3', area: 'fono', t: 'Esperar a vez de falar', d: 'Depois de perguntar, conte até 5 em silêncio antes de responder pela criança. Esse tempo ajuda ela a tentar.' },
  { id: 'o4', area: 'fono', t: 'Ampliar o que a criança diz', d: 'Quando ela falar uma palavra, repita acrescentando uma: se disser "bola", responda "bola azul!". Não peça para repetir.' },
  { id: 'o5', area: 'fono', t: 'Treino do som da semana', d: 'Use as figuras enviadas por 5 minutos por dia, de forma lúdica. Elogie as tentativas, não só os acertos.' },
  { id: 'o6', area: 'fono', t: 'Sopro e bolhas', d: 'Brinquem de fazer bolhas de sabão, apagar velinhas ou soprar bolinhas de papel com canudo.' },
  { id: 'o7', area: 'fono', t: 'Mastigação e texturas', d: 'Ofereça alimentos com textura (frutas em pedaços, legumes cozidos firmes). Refeições sentados à mesa e sem telas.' },
  { id: 'o8', area: 'fono', t: 'Copo aberto e canudo', d: 'Prefira copo aberto ou com canudo em vez de mamadeira e copo com bico.' },
  { id: 'o9', area: 'psico', t: 'Nomear as emoções', d: 'Quando a criança se irritar ou chorar, nomeie e valide: "você ficou bravo porque o jogo acabou". Depois ofereça uma saída.' },
  { id: 'o10', area: 'psico', t: 'Cantinho da calma', d: 'Combine um lugar tranquilo com almofada e objetos que acalmam. Use antes da crise, não como castigo.' },
  { id: 'o11', area: 'psico', t: 'Rotina visual', d: 'Monte um quadro com figuras da rotina do dia. Revise de manhã e marque cada etapa concluída.' },
  { id: 'o12', area: 'psico', t: 'Elogio específico', d: 'Elogie o comportamento que quer ver de novo, dizendo exatamente o que gostou: "que legal que você esperou a sua vez".' },
  { id: 'o13', area: 'psico', t: 'Tempo especial', d: '15 minutos por dia de brincadeira escolhida e guiada pela criança, com o adulto sem celular e sem dar ordens.' },
  { id: 'o14', area: 'psico', t: 'Avisar antes das mudanças', d: 'Avise 5 minutos antes de terminar uma atividade ou sair de casa. Um timer visual ajuda.' },
  { id: 'o15', area: 'psico', t: 'Jogos de esperar a vez', d: 'Jogos de tabuleiro simples, dominó ou memória ajudam a treinar espera, regras e a lidar com perder.' }
];

const ATIVIDADES = {
  fono: ['Nomeação de figuras', 'Leitura compartilhada', 'Treino articulatório', 'Praxias orofaciais', 'CAA / pranchas', 'Consciência fonológica', 'Brincar simbólico', 'Jogo de turnos', 'Treino de mastigação', 'Orientação aos pais'],
  psico: ['Ludoterapia', 'Jogo de regras', 'Psicoeducação emocional', 'Técnica de respiração', 'Habilidades sociais', 'Treino de atenção', 'Histórias sociais', 'Desenho / expressão', 'Orientação aos pais']
};

const NOTAS_RAPIDAS = ['Chegou bem regulado', 'Precisou de pausas', 'Boa adesão às atividades', 'Resistência no início', 'Responsável participou', 'Usou CAA espontaneamente', 'Generalizou fora da atividade', 'Encerrou bem'];

// Tipos de ajuda, da mais intrusiva para a menos intrusiva: [chave, nome, sigla]
const AJUDAS = [['ft', 'Física total', 'FT'], ['fp', 'Física parcial', 'FP'], ['mo', 'Modelo', 'M'], ['ge', 'Gestual', 'G'], ['ve', 'Verbal', 'V'], ['vi', 'Visual', 'Vi']];

// O que pode ter influenciado a sessão
const FATORES = ['Dormiu mal', 'Doente ou indisposto', 'Mudança de medicação', 'Não tomou a medicação', 'Não se alimentou bem', 'Chegou agitado', 'Rotina diferente em casa', 'Acompanhante diferente', 'Crise antes da sessão'];

// Fases de cada meta (alvo), na ordem do ensino
const FASES = [['base', 'Linha de base'], ['intervencao', 'Intervenção'], ['manutencao', 'Manutenção'], ['generalizacao', 'Generalização'], ['adquirido', 'Adquirido']];

// Tipos de agendamento, na ordem do acompanhamento.
const TIPOS = { anamnese: 'Anamnese', avaliacao: 'Avaliação', devolutiva: 'Devolutiva', sessao: 'Sessão', reuniao: 'Reunião' };

// Roteiro da anamnese (entrevista com a família): [grupo, [[chave, pergunta, exemplo]]]
const ANAMNESE = [
  ['Gestação e nascimento', [['gestacao', 'Gestação', 'Planejada? Intercorrências, medicações, pré-natal'], ['parto', 'Parto', 'Tipo de parto, semanas, peso ao nascer'], ['neonatal', 'Primeiros dias', 'UTI, icterícia, teste da orelhinha e do pezinho']]],
  ['Desenvolvimento', [['motor', 'Motor', 'Quando sustentou a cabeça, sentou, engatinhou e andou'], ['linguagem', 'Linguagem', 'Balbucio, primeiras palavras, primeiras frases, compreensão'], ['esfincter', 'Controle dos esfíncteres', 'Desfralde de dia e de noite']]],
  ['Saúde', [['doencas', 'Saúde geral', 'Doenças, internações, cirurgias, otites, alergias, medicações'], ['audicao', 'Audição e visão', 'Exames feitos, suspeitas da família'], ['sono', 'Sono', 'Horários, ronco, boca aberta, despertares'], ['alimentacao', 'Alimentação', 'Amamentação, mamadeira, chupeta, mastigação, seletividade']]],
  ['Comportamento e rotina', [['brincar', 'Brincar e interação', 'Do que brinca, com quem, contato visual, interesse por outras crianças'], ['comportamento', 'Comportamento', 'Birras, medos, agitação, sensibilidade a sons e texturas'], ['rotina', 'Rotina', 'Quem cuida, tempo de tela, atividades da semana']]],
  ['Escola', [['escola', 'Vida escolar', 'Adaptação, aprendizagem, relato dos professores']]],
  ['Família', [['familia', 'Família', 'Com quem mora, irmãos, casos na família de atraso de fala, dificuldade escolar, TEA, TDAH']]],
  ['Queixa e expectativas', [['queixa', 'Queixa da família', 'Quando percebeu, o que mais preocupa'], ['tratamentos', 'Atendimentos anteriores', 'Terapias, médicos, exames e laudos'], ['expectativas', 'Expectativas', 'O que a família espera do acompanhamento']]]
];

/* ---------- dados de demonstração (fictícios) ---------- */
function gerarDemo() {
  let s = 7;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const pick = a => a[Math.floor(rnd() * a.length)];
  const d0 = new Date(); d0.setHours(0, 0, 0, 0);
  const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const addD = (n) => { const d = new Date(d0); d.setDate(d.getDate() + n); return d; };
  const anos = (a, m = 0) => { const d = new Date(d0); d.setMonth(d.getMonth() - a * 12 - m); d.setDate(1 + Math.floor(rnd() * 27)); return ymd(d); };
  let n = 1; const id = p => `${p}${(n++).toString(36)}`;

  const profs = [
    { id: 'pr1', nome: 'Ana Ribeiro', area: 'fono', registro: 'CRFa 2-00001', cor: '#0f7f80', pin: '1234' },
    { id: 'pr2', nome: 'Beatriz Nunes', area: 'fono', registro: 'CRFa 2-00002', cor: '#2b8fbd', pin: '1234' },
    { id: 'pr3', nome: 'Carla Moura', area: 'psico', registro: 'CRP 06/00003', cor: '#9a5aa6', pin: '1234' }
  ];
  const P = (nome, nasc, sexo, resp, tel, diag, cid, queixa, profIds, extra = {}) => ({
    id: id('p'), nome, nasc, sexo, responsaveis: [{ nome: resp, parentesco: sexo === 'F' ? 'Mãe' : 'Mãe', tel }],
    escola: extra.escola || 'Escola Municipal Jardim das Flores', serie: extra.serie || '', convenio: extra.convenio || 'Particular',
    diagnostico: diag, cid, queixa, saude: extra.saude || '', profs: profIds, status: extra.status || 'ativo', criado: ymd(addD(-120)), notas: ''
  });
  const pacientes = [
    P('Miguel Santos', anos(4, 3), 'M', 'Juliana Santos', '11 98888-0001', 'Transtorno do espectro autista', 'F84.0', 'Pouca fala funcional, dificuldade de interação e crises nas transições.', ['pr1', 'pr3'], { convenio: 'Plano Vida Plena', serie: 'Infantil 2' }),
    P('Helena Oliveira', anos(3, 1), 'F', 'Patrícia Oliveira', '11 98888-0002', 'Atraso de linguagem expressiva', 'F80.1', 'Fala poucas palavras para a idade; compreensão preservada.', ['pr1'], { serie: 'Maternal' }),
    P('Davi Costa', anos(6, 2), 'M', 'Renata Costa', '11 98888-0003', 'Transtorno dos sons da fala', 'F80.0', 'Troca de sons (r, s) e fala pouco inteligível para estranhos.', ['pr2'], { serie: '1º ano' }),
    P('Laura Mendes', anos(7, 5), 'F', 'Camila Mendes', '11 98888-0004', 'Dificuldade de leitura e escrita (em investigação)', 'F81.0', 'Dificuldade para ler e escrever; insegurança e choro na escola.', ['pr2', 'pr3'], { serie: '2º ano', convenio: 'Plano Vida Plena' }),
    P('Theo Almeida', anos(5, 0), 'M', 'Fernanda Almeida', '11 98888-0005', 'Gagueira do desenvolvimento', 'F98.5', 'Repetições e bloqueios na fala; evita falar em grupo.', ['pr1', 'pr3'], { serie: 'Infantil 3' }),
    P('Alice Ferreira', anos(8, 4), 'F', 'Luciana Ferreira', '11 98888-0006', 'Ansiedade de separação', 'F93.0', 'Medo intenso de ficar longe da mãe, queixas físicas antes da escola.', ['pr3'], { serie: '3º ano' }),
    P('Arthur Lima', anos(2, 7), 'M', 'Vanessa Lima', '11 98888-0007', 'Atraso de fala e respiração oral', 'F80.1', 'Fala poucas palavras, baba e dorme de boca aberta.', ['pr2'], { saude: 'Rinite alérgica. Avaliação otorrino pendente.' }),
    P('Sofia Rocha', anos(6, 9), 'F', 'Daniela Rocha', '11 98888-0008', 'TDAH (em acompanhamento médico)', 'F90.0', 'Desatenção, impulsividade e dificuldade para seguir regras.', ['pr3'], { serie: '1º ano', saude: 'Acompanha com neuropediatra.' }),
    P('Gael Pereira', anos(4, 8), 'M', 'Aline Pereira', '11 98888-0009', 'Transtorno do espectro autista (não verbal)', 'F84.0', 'Não verbal; usa CAA em implantação; seletividade alimentar.', ['pr1', 'pr3'], { convenio: 'Plano Vida Plena', saude: 'Seletividade alimentar importante.' }),
    P('Isabela Martins', anos(5, 6), 'F', 'Tatiane Martins', '11 98888-0010', 'Em avaliação', '', 'Escola relatou trocas na fala.', ['pr2'], { serie: 'Infantil 3' }),
    P('Lucas Barbosa', anos(3, 9), 'M', 'Priscila Barbosa', '11 98888-0011', 'Primeiro contato', '', 'Família procurou a clínica porque ele fala pouco e não forma frases.', ['pr1'], { status: 'espera' })
  ];
  const [mig, hel, dav, lau, the, ali, art, sof, gae, isa, luc] = pacientes;

  // horários fixos semanais: [paciente, prof, diaSemana(1=seg), hora]
  const slots = [
    [mig, 'pr1', 1, '08:00'], [mig, 'pr3', 3, '09:00'], [mig, 'pr1', 4, '08:00'],
    [hel, 'pr1', 2, '09:00'], [dav, 'pr2', 1, '10:00'], [dav, 'pr2', 4, '10:00'],
    [lau, 'pr2', 2, '14:00'], [lau, 'pr3', 5, '14:00'], [the, 'pr1', 3, '15:00'], [the, 'pr3', 2, '16:00'],
    [ali, 'pr3', 1, '17:00'], [art, 'pr2', 3, '08:00'], [sof, 'pr3', 4, '13:00'],
    [gae, 'pr1', 2, '10:00'], [gae, 'pr3', 4, '10:00'], [gae, 'pr1', 5, '09:00'],
    [mig, 'pr1', 6, '09:00'], [hel, 'pr1', 1, '14:00'], [dav, 'pr2', 5, '16:00'], [sof, 'pr3', 1, '15:00'],
    [the, 'pr1', 5, '11:00'], [ali, 'pr3', 3, '11:00'], [art, 'pr2', 1, '16:00'], [gae, 'pr1', 3, '14:00']
  ];
  const textos = {
    fono: ['Trabalhamos nomeação com figuras do cotidiano. Respondeu bem a pistas visuais e aumentou as tentativas espontâneas.', 'Atividade de turnos com jogo de encaixe. Manteve a atenção por mais tempo que na semana anterior.', 'Treino do som-alvo em palavras isoladas, com bom desempenho em imitação. Ainda troca em fala espontânea.', 'Leitura compartilhada com perguntas abertas. Precisou de modelo para formar frases de três palavras.', 'Praxias e sopro em formato de brincadeira. Melhor vedamento labial durante as atividades.'],
    psico: ['Ludoterapia com fantoches sobre situações da escola. Conseguiu nomear raiva e tristeza com apoio.', 'Jogo de regras com espera de turno. Uma frustração ao perder, regulou com respiração guiada.', 'Psicoeducação com termômetro das emoções. Identificou sinais do corpo antes de ficar bravo.', 'Orientação à mãe sobre rotina visual e elogio específico. Família receptiva.', 'Atividade de desenho sobre a família. Trouxe conteúdos de medo de separação.']
  };
  const agenda = [], sessoes = [];
  for (let w = -10; w <= 3; w++) {
    for (const [p, prof, dow, hora] of slots) {
      const base = new Date(d0); base.setDate(base.getDate() - ((base.getDay() + 6) % 7) + w * 7 + (dow - 1));
      const data = ymd(base);
      const passado = base < d0;
      const hojeD = ymd(base) === ymd(d0);
      let status = passado ? (rnd() < 0.1 ? 'falta' : 'realizado') : (w === 0 && rnd() < 0.5 ? 'confirmado' : 'agendado');
      if (hojeD) status = 'confirmado';
      const ag = { id: id('a'), tipo: 'sessao', pac: p.id, prof, data, hora, dur: 45, status, sala: prof === 'pr3' ? 'Sala 3' : (prof === 'pr1' ? 'Sala 1' : 'Sala 2'), obs: '' };
      agenda.push(ag);
      // a última sessão realizada da Carla fica sem registro para aparecer o alerta
      if (status === 'realizado' && !(w === -1 && prof === 'pr3' && p === ali)) {
        const area = prof === 'pr3' ? 'psico' : 'fono';
        sessoes.push({ id: id('s'), pac: p.id, prof, data, ag: ag.id, dur: 45, area, participacao: 3 + Math.round(rnd() * 2), regulacao: 2 + Math.round(rnd() * 3), atividades: [pick(ATIVIDADES[area]), pick(ATIVIDADES[area])].filter((v, i, a) => a.indexOf(v) === i), texto: pick(textos[area]), casa: rnd() < 0.4 ? pick(ORIENTACOES.filter(o => o.area === area)).d : '', alvos: [] });
      }
    }
  }
  // dois faltas seguidas para gerar alerta
  agenda.filter(a => a.pac === sof.id && a.data < ymd(d0)).sort((a, b) => a.data < b.data ? 1 : -1).slice(0, 2).forEach(a => { a.status = 'falta'; });
  for (let i = sessoes.length - 1; i >= 0; i--) { const s2 = sessoes[i]; const a = agenda.find(x => x.id === s2.ag); if (a.status === 'falta') sessoes.splice(i, 1); }

  // jornada de quem está chegando: anamnese, avaliação e devolutiva marcadas na agenda
  const util = n => { const d = addD(n); while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() + (n < 0 ? -1 : 1)); return ymd(d); };
  const AG = (p, prof, tipo, data, hora, dur, status, obs = '') => { const a = { id: id('a'), tipo, pac: p.id, prof, data, hora, dur, status, sala: prof === 'pr3' ? 'Sala 3' : (prof === 'pr1' ? 'Sala 1' : 'Sala 2'), obs }; agenda.push(a); return a; };
  AG(isa, 'pr2', 'anamnese', util(-12), '11:00', 60, 'realizado', 'Entrevista com a mãe');
  AG(isa, 'pr2', 'avaliacao', util(-5), '11:00', 45, 'realizado');
  AG(isa, 'pr2', 'avaliacao', util(1), '11:00', 45, 'agendado', 'Concluir protocolos');
  AG(isa, 'pr2', 'devolutiva', util(8), '11:00', 60, 'agendado', 'Apresentar avaliação e plano aos pais');
  AG(luc, 'pr1', 'anamnese', util(3), '13:00', 60, 'agendado', 'Primeira conversa com a família');
  [mig, hel, dav, lau, the, ali, art, sof, gae].forEach(p => AG(p, p.profs[0], 'anamnese', util(-118), '11:00', 60, 'realizado'));

  // metas
  const metas = [];
  const M = (p, prof, area, texto, criterio, prog, status = 'andamento', motivo = '') => metas.push({ id: id('g'), pac: p.id, prof, area, texto, criterio, prazo: ymd(addD(60 + Math.floor(rnd() * 60))), status, progresso: prog, criado: ymd(addD(-80)), origem: '', motivo });
  M(mig, 'pr1', 'fono', 'Fazer pedidos usando palavra ou CAA', '80% dos pedidos em 3 sessões seguidas', 55, 'andamento', 'Na avaliação não fazia pedidos verbais; puxava o adulto pela mão.');
  M(mig, 'pr3', 'psico', 'Fazer transições entre atividades sem crise', 'Até 1 desorganização por sessão em 4 sessões', 40, 'andamento', 'Crises em quase toda troca de atividade na avaliação.');
  M(mig, 'pr1', 'multi', 'Responder ao nome em casa, na escola e na clínica', 'Relato positivo da família e da escola', 35);
  M(hel, 'pr1', 'fono', 'Combinar duas palavras com função comunicativa', '10 combinações diferentes por sessão', 70, 'andamento', 'Usava só palavras isoladas na avaliação.');
  M(dav, 'pr2', 'fono', 'Produzir /s/ em início de palavra', '90% de acerto em palavras', 80, 'andamento', 'Troca /s/ por /t/ em início de palavra (sapo → tapo).');
  M(dav, 'pr2', 'fono', 'Produzir /ɾ/ em encontros (prato, branco)', '80% de acerto em palavras', 30, 'andamento', 'Omite o r dos encontros (prato → pato).');
  M(lau, 'pr2', 'fono', 'Segmentar palavras em sílabas e fonemas', '90% de acerto em lista de 20 palavras', 60, 'andamento', 'Segmenta sílabas só com apoio; não identifica fonema inicial.');
  M(lau, 'pr3', 'psico', 'Reduzir ansiedade em situações de leitura', 'Lê em voz alta na sessão sem choro', 45);
  M(the, 'pr1', 'fono', 'Usar fala suave e lenta em conversa', 'Redução de 50% dos bloqueios na amostra de fala', 50, 'andamento', 'Bloqueios e repetições em cerca de 12% das sílabas da amostra.');
  M(the, 'pr3', 'psico', 'Participar de conversa em grupo', 'Relato da escola: fala em roda 2x por semana', 30);
  M(ali, 'pr3', 'psico', 'Ficar na escola sem a mãe com estratégia de enfrentamento', '5 dias seguidos sem buscar a mãe', 65, 'andamento', 'Não conseguia ficar sem a mãe nem 15 minutos.');
  M(art, 'pr2', 'fono', 'Manter lábios fechados em repouso', 'Observado em 80% da sessão', 40, 'andamento', 'Lábios entreabertos e língua baixa em repouso.');
  M(sof, 'pr3', 'psico', 'Esperar a vez em jogos de regras', '3 jogos completos sem interromper', 55, 'andamento', 'Interrompia o jogo em média 4 vezes por partida.');
  M(gae, 'pr1', 'fono', 'Usar a prancha de CAA para pedir', '20 pedidos por sessão com até ajuda parcial', 45, 'andamento', 'Sem forma de comunicação funcional para pedir.');
  M(gae, 'pr3', 'psico', 'Tolerar novos alimentos à mesa (com a família)', 'Aceita 3 alimentos novos no prato', 25);
  M(hel, 'pr1', 'fono', 'Nomear 50 figuras do cotidiano', '50 palavras no inventário', 100, 'atingida');

  // fases: quase todas em intervenção; Helena já mantém as combinações
  metas.forEach(g => g.fase = g.status === 'atingida' ? 'adquirido' : 'intervencao');
  { const g = metas.find(x => x.pac === hel.id && x.texto.startsWith('Combinar')); g.fase = 'manutencao'; g.faseDesde = ymd(addD(-24)); }

  // tentativas nos alvos de cada sessão: a independência cresce e a ajuda fica menos intrusiva com o tempo
  { const pd0 = s => new Date(s + "T12:00").getTime(), ts = sessoes.map(s => pd0(s.data)), ini = Math.min(...ts), fim = Math.max(...ts);
    const cedo = [4, 3, 2, 1, .5, .5], tarde = [.2, .5, 1, 2, 3, 1.5];
    for (const s of sessoes) {
      const fr = (pd0(s.data) - ini) / (fim - ini || 1);
      if (rnd() < .12) s.fatores = [pick(FATORES)];
      s.alvos = metas.filter(g => g.pac === s.pac && g.status === 'andamento' && g.prof === s.prof).map(g => {
        const alvo = g.progresso / 100 * .95, p = Math.min(.95, Math.max(.05, .15 + (alvo - .15) * fr + (rnd() - .5) * .18 - (s.fatores ? .15 : 0)));
        const n = 8 + Math.floor(rnd() * 5), a = Math.round(n * p), h = Math.round((n - a) * (.55 + .25 * rnd())), e = n - a - h, aj = {};
        const w = cedo.map((c, i) => c * (1 - fr) + tarde[i] * fr), sw = w.reduce((x, y) => x + y, 0);
        for (let k = 0; k < h; k++) { let r = rnd() * sw, i = 0; while (r > w[i]) r -= w[i++]; const key = AJUDAS[i][0]; aj[key] = (aj[key] || 0) + 1; }
        return { nome: g.texto, meta: g.id, a, h, e, aj };
      });
    }
    // Davi bateu o critério no /s/ nas 3 últimas sessões (aparece o aviso para avançar de fase)
    const gs = metas.find(g => g.pac === dav.id && g.texto.includes('/s/'));
    sessoes.filter(s => s.alvos.some(a => a.meta === gs.id)).sort((a, b) => a.data < b.data ? -1 : 1).slice(-3).forEach((s, i) => { const t = s.alvos.find(a => a.meta === gs.id); t.a = [9, 10, 9][i]; t.h = 1; t.e = [0, 0, 1][i]; t.aj = { ve: 1 }; });
  }

  // aplicações de checklist em três momentos, com melhora
  const aplicacoes = [];
  const usar = [[mig, 'm-social', 'pr1'], [mig, 'm-emo', 'pr3'], [mig, 'm-ling', 'pr1'], [hel, 'm-ling', 'pr1'], [dav, 'm-sons', 'pr2'], [lau, 'm-escrita', 'pr2'], [lau, 'm-emo', 'pr3'], [the, 'm-hs', 'pr3'], [ali, 'm-emo', 'pr3'], [art, 'm-mo', 'pr2'], [art, 'm-ling', 'pr2'], [sof, 'm-fe', 'pr3'], [gae, 'm-social', 'pr1'], [gae, 'm-emo', 'pr3']];
  const modelos = MODELOS_BASE.map(clonarModelo);
  for (const [p, mid, prof] of usar) {
    const m = modelos.find(x => x.id === mid);
    const itens = m.grupos.flatMap(g => g.itens);
    const base = itens.map(() => Math.floor(rnd() * 2.2));
    [-84, -45, -9].forEach((dd, k) => {
      const resp = {};
      itens.forEach((it, i) => { resp[it.id] = Math.min(3, base[i] + (k > 0 && rnd() < 0.55 ? 1 : 0) + (k > 1 && rnd() < 0.45 ? 1 : 0)); });
      aplicacoes.push({ id: id('c'), pac: p.id, modelo: mid, prof, data: ymd(addD(dd)), resp, obs: k === 2 ? 'Reaplicação de acompanhamento.' : (k === 0 ? 'Aplicação inicial.' : '') });
    });
    // a linha de base de cada aplicação seguinte parte da anterior
    const ap = aplicacoes.filter(a => a.pac === p.id && a.modelo === mid);
    for (let k = 1; k < ap.length; k++) for (const key in ap[k].resp) ap[k].resp[key] = Math.max(ap[k].resp[key], ap[k - 1].resp[key]);
  }
  // Isabela: primeira aplicação na avaliação desta semana
  { const m = modelos.find(x => x.id === 'm-sons'), resp = {}; m.grupos.flatMap(g => g.itens).forEach((it, i) => resp[it.id] = [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 1, 3, 2, 1, 2, 3, 1, 1, 2, 0, 1, 0, 0][i] ?? 2); aplicacoes.push({ id: id('c'), pac: isa.id, modelo: 'm-sons', prof: 'pr2', data: util(-5), resp, obs: 'Avaliação inicial. Trocas nas fricativas e omissão de r em encontros.' }); }
  // de onde veio cada meta: o protocolo da mesma área aplicado ao paciente
  for (const g of metas) { const ap = aplicacoes.find(a => a.pac === g.pac && (modelos.find(m => m.id === a.modelo).area === g.area)); if (ap && g.motivo) g.origem = ap.modelo; else if (g.motivo) g.origem = 'clinica'; }
  // reavaliação vencida para um caso (alerta)
  aplicacoes.filter(a => a.pac === sof.id).forEach((a, i) => { a.data = ymd(addD(-200 + i * 50)); });

  // protocolos aplicados fora do app (padronizados, em papel)
  const protExt = [
    { id: id('x'), pac: dav.id, prof: 'pr2', data: ymd(addD(-84)), nome: 'Avaliação fonológica (prova de nomeação)', resultado: 'Processos fonológicos ativos: frontalização de fricativas e redução de encontro consonantal. Inteligibilidade baixa para pessoas de fora.' },
    { id: id('x'), pac: mig.id, prof: 'pr3', data: ymd(addD(-90)), nome: 'Entrevista de rastreio de autismo com a família', resultado: 'Resultado de risco alto. Família já tinha laudo do neuropediatra; usado para orientar o plano.' }
  ];
  metas.filter(g => g.pac === dav.id && g.area === 'fono').forEach(g => g.origem = 'ext:' + protExt[0].id);

  // anamneses (entrevista com a família)
  const anamneses = [mig, hel, dav, lau, the, ali, sof, gae, isa].map(p => ({ id: id('n'), pac: p.id, prof: p.profs[0], data: p === isa ? util(-12) : util(-118), informante: `${p.responsaveis[0].nome} (mãe)`,
    r: { parto: pick(['Cesárea, 39 semanas, sem intercorrências.', 'Parto normal, 40 semanas, 3,2 kg.', 'Cesárea, 37 semanas, ficou 2 dias em observação.']), motor: pick(['Sentou aos 6 meses e andou com 1 ano e 1 mês.', 'Andou com 1 ano e 3 meses, sem atrasos relatados.']), linguagem: p === mig || p === gae ? 'Balbuciou pouco; primeiras palavras perto dos 2 anos e depois parou de falar algumas.' : pick(['Primeiras palavras com 1 ano e 2 meses; frases depois dos 3 anos.', 'Falou as primeiras palavras com 1 ano; família acha a fala "enrolada".']), sono: pick(['Dorme bem, das 21h às 7h.', 'Acorda à noite; ronca às vezes.', 'Dorme de boca aberta.']), alimentacao: p === gae ? 'Seletividade importante: aceita poucos alimentos, sempre da mesma marca.' : pick(['Mamou no peito até 1 ano. Come de tudo.', 'Usou chupeta até os 3 anos. Prefere alimentos pastosos.']), escola: p.serie ? `Está no ${p.serie}. ${pick(['Professora relata que participa pouco nas rodas.', 'Adaptação tranquila.', 'Escola pediu avaliação.'])}` : '', familia: pick(['Mora com os pais e um irmão mais velho.', 'Mora com a mãe e a avó. Tio teve atraso de fala.', 'Filha única; pai trabalha em outra cidade durante a semana.']), queixa: p.queixa, expectativas: pick(['Que consiga se comunicar melhor na escola.', 'Que fique mais tranquilo e independente.', 'Entender o que está acontecendo e saber como ajudar em casa.']) } }));

  // devolutivas: família conheceu avaliação e plano (Theo ainda não, para mostrar a etapa pendente)
  // conjunta quando o paciente tem fono e psico; a Laura só teve a da fono (falta a da psico)
  const areaPr = pr => pr === 'pr3' ? 'psico' : 'fono';
  const devolutivas = [mig, hel, dav, lau, ali, art, sof, gae].map(p => { const areas = [...new Set(p.profs.map(areaPr))], so = p === lau ? 'fono' : (areas.length > 1 ? 'multi' : areas[0]);
    return { id: id('d'), pac: p.id, prof: p.profs[0], profs: so === 'multi' ? p.profs : p.profs.filter(x => areaPr(x) === so), area: so, data: ymd(addD(-76)), participantes: p.responsaveis[0].nome,
      texto: pick(['A família perguntou quanto tempo dura o tratamento. Explicamos que depende da evolução e que a reavaliação mostra o caminho.', 'Mãe relatou alívio por entender as dificuldades. Tirou dúvidas sobre como ajudar em casa sem pressionar.', 'Pais perguntaram se a escola precisa saber. Combinamos de enviar um resumo para a professora.']),
      acordo: pick(['2 sessões por semana. Família vai reforçar as orientações em casa e trazer o retorno da escola.', '1 sessão por semana e reavaliação em 3 meses. Mãe vai manter o caderno de rotina.']) }; });

  // planejamento da semana (alguns já feitos para aparecer no modo sessão)
  const seg = (() => { const d = new Date(d0); d.setDate(d.getDay() === 0 ? d.getDate() + 1 : d.getDate() - ((d.getDay() + 6) % 7)); return ymd(d); })();
  const planos = [
    { id: id('w'), pac: mig.id, prof: 'pr1', semana: seg, metas: metas.filter(g => g.pac === mig.id && g.area !== 'psico' && g.status === 'andamento').map(g => g.id), texto: 'Começar com a rotina visual (combinado com a psico). Prancha com 6 figuras de pedidos. Bolhas de sabão para pedir "mais".' },
    { id: id('w'), pac: dav.id, prof: 'pr2', semana: seg, metas: metas.filter(g => g.pac === dav.id && g.texto.includes('/s/')).map(g => g.id), texto: '/s/ em frases curtas com o jogo da memória. O /ɾ/ fica para a próxima semana.' }
  ];

  const equipe = [
    { id: id('e'), pac: mig.id, prof: 'pr3', data: ymd(addD(-6)), texto: 'Miguel está mais regulado quando a sessão começa com a rotina visual. Sugiro usarmos o mesmo quadro na fono.' },
    { id: id('e'), pac: mig.id, prof: 'pr1', data: ymd(addD(-5)), texto: 'Combinado! Vou começar com o quadro na quinta. Ele tem pedido "mais" com a prancha espontaneamente.' },
    { id: id('e'), pac: lau.id, prof: 'pr2', data: ymd(addD(-10)), texto: 'A Laura chora quando peço leitura em voz alta. Podemos alinhar uma estratégia de exposição gradual?' },
    { id: id('e'), pac: gae.id, prof: 'pr1', data: ymd(addD(-3)), texto: 'Mãe relatou que Gael aceitou banana amassada essa semana. Vale reforçar na orientação.' }
  ];
  const familia = [
    { id: id('f'), pac: mig.id, prof: 'pr3', data: ymd(addD(-12)), itens: ['o11', 'o14'], texto: '' },
    { id: id('f'), pac: dav.id, prof: 'pr2', data: ymd(addD(-7)), itens: ['o5'], texto: 'Figuras do /s/ estão na pasta do Davi.' }
  ];
  // frequência: o responsável assina cada sessão; as mais recentes de alguns pacientes ficam pendentes
  const assin = () => { let x = 30 + rnd() * 30, y = 120, p = `M${x | 0} ${y}`; const n = 6 + (rnd() * 4 | 0); for (let i = 0; i < n; i++) { const nx = x + 40 + rnd() * 30, ny = 80 + rnd() * 70; p += ` C${(x + 15) | 0} ${(y - 60 - rnd() * 30) | 0} ${(nx - 15) | 0} ${(ny + 50 + rnd() * 20) | 0} ${nx | 0} ${ny | 0}`; x = nx; y = ny; } return p + ` M40 ${150 + (rnd() * 10 | 0)} L${(x - 20) | 0} ${140 + (rnd() * 10 | 0)}`; };
  const pendF = new Set(pacientes.filter((p, i) => i % 3 === 0).map(p => p.id));
  const sigs = {};
  sessoes.sort((a, b) => a.data < b.data ? -1 : 1).forEach(s => {
    const p = pacientes.find(x => x.id === s.pac), r = p.responsaveis[0], ag = agenda.find(a => a.id === s.ag);
    s.resumo = s.texto;
    s.freq = { resumo: s.texto, nome: r.nome, parentesco: r.parentesco, ass: sigs[p.id] || (sigs[p.id] = assin()), em: `${s.data}T${ag ? ag.hora : '10:00'}` };
  });
  pacientes.filter(p => pendF.has(p.id)).forEach(p => { const l = sessoes.filter(s => s.pac === p.id); if (l.length) l.at(-1).freq = null; });
  return { v: 5, clinica: { nome: 'Clínica Espaço Desenvolver', reavaliacaoDias: 90, crit: { pct: 80, n: 3 }, salas: ['Sala 1', 'Sala 2', 'Sala 3'] }, profs, pacientes, agenda, sessoes, modelos, aplicacoes, metas, equipe, familia, anamneses, protExt, devolutivas, planos, demo: true };
}

function clonarModelo(m) {
  return {
    id: m.id, nome: m.nome, area: m.area, faixa: m.faixa || '', desc: m.desc || '', escala: m.escala || ESCALA_PADRAO, base: true,
    grupos: m.grupos.map(([nome, itens], gi) => ({ nome, itens: itens.map((t, ii) => ({ id: `${m.id}-${gi}-${ii}`, t })) }))
  };
}
