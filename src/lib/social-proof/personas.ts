import { OPENING_STYLES, type OpeningStyle } from "./openings";

export type FluencyLevel =
  | "impecavel"
  | "informal_correta"
  | "internetes"
  | "pouca_escolaridade"
  | "caps_lock"
  | "ditado_voz"
  | "corretor_automatico";

export type CommentIntent =
  | "elogio_simples"
  | "desabafo_pessoal"
  | "pergunta_pratica"
  | "concordancia_com_ressalva"
  | "discordancia_educada"
  | "discordancia_firme"
  | "tangente_nada_a_ver"
  | "marcar_amiga"
  | "cetica_desconfiada"
  | "religiosa_carinhosa"
  | "piada_autoironia"
  | "dica_caseira"
  | "chegou_atrasada";

export type LengthTier =
  | "micro_1_3_palavras"
  | "so_emoji"
  | "curto_1_frase"
  | "medio_2_3_frases"
  | "textao_4_6_frases";

export type AgeBracket = "38-44" | "45-52" | "53-60" | "61-70" | "70+";

export interface PersonaCard {
  index: number;
  ageBracket: AgeBracket;
  /** Identificadores estáveis ajudam a manter o lote variado sem expor esse dado no comentário. */
  regionId: string;
  region: string;
  lifeContextId: string;
  lifeContext: string;
  fluency: FluencyLevel;
  fluencyInstruction: string;
  intent: CommentIntent;
  intentInstruction: string;
  lengthTier: LengthTier;
  lengthInstruction: string;
  opening: OpeningStyle;
  emojiHabit: string;
  authorAddress: string;
  focusSnippet: string;
}

const AGE_WEIGHTS: Array<{ value: AgeBracket; weight: number }> = [
  { value: "38-44", weight: 14 },
  { value: "45-52", weight: 32 },
  { value: "53-60", weight: 30 },
  { value: "61-70", weight: 17 },
  { value: "70+", weight: 7 },
];

interface PersonaDetail {
  id: string;
  description: string;
}

// Origem é um detalhe de bastidor, não uma deixa para o modelo repetir cidade em todo comentário.
const REGIONS: PersonaDetail[] = [
  { id: "bh", description: "Belo Horizonte (atenta, sem pressa)" },
  { id: "juiz-de-fora", description: "Juiz de Fora (acolhedora e observadora)" },
  { id: "uberlandia", description: "Uberlândia (prática e direta)" },
  { id: "campinas", description: "Campinas (rotina corrida, fala simples)" },
  { id: "santos", description: "Santos (leve, bem-humorada)" },
  { id: "sao-jose-dos-campos", description: "São José dos Campos (objetiva e curiosa)" },
  { id: "rio", description: "Rio de Janeiro (espontânea, despachada)" },
  { id: "niteroi", description: "Niterói (atenta aos detalhes)" },
  { id: "vitoria", description: "Vitória (calma e franca)" },
  { id: "recife", description: "Recife (calorosa e expressiva)" },
  { id: "salvador", description: "Salvador (bem-humorada e firme)" },
  { id: "fortaleza", description: "Fortaleza (direta, conversa fácil)" },
  { id: "joao-pessoa", description: "João Pessoa (tranquila e carinhosa)" },
  { id: "natal", description: "Natal (leve e prática)" },
  { id: "sao-luis", description: "São Luís (observadora, fala própria)" },
  { id: "belem", description: "Belém (acolhedora e curiosa)" },
  { id: "manaus", description: "Manaus (franca e bem-humorada)" },
  { id: "porto-alegre", description: "Porto Alegre (direta e crítica)" },
  { id: "curitiba", description: "Curitiba (discreta e objetiva)" },
  { id: "florianopolis", description: "Florianópolis (leve, gosta de rotina simples)" },
  { id: "campo-grande", description: "Campo Grande (conversa mansa, pé no chão)" },
  { id: "cuiaba", description: "Cuiabá (prática, sem frescura)" },
  { id: "brasilia", description: "Brasília (organizada e analítica)" },
  { id: "goiania", description: "Goiânia (falante e acolhedora)" },
  { id: "interior-parana", description: "interior do Paraná (reservada, atenta)" },
  { id: "brasileira-fora", description: "brasileira morando fora do país há anos (nostálgica, mas sem idealizar)" },
];

const LIFE_CONTEXTS: PersonaDetail[] = [
  { id: "teacher-retired", description: "professora aposentada que lê tudo com atenção" },
  { id: "small-business", description: "dona de uma lojinha que conta cada centavo antes de comprar" },
  { id: "grandmother", description: "avó coruja que mistura qualquer assunto com os netos" },
  { id: "separated", description: "recém-separada redescobrindo a própria vaidade depois dos 50" },
  { id: "minimal-routine", description: "mulher prática que odeia rotina complicada de dez passos" },
  { id: "public-worker", description: "servidora pública metódica que pesquisa tudo antes de usar" },
  { id: "beauty-professional", description: "manicure que ouve histórias de clientes o dia inteiro" },
  { id: "active", description: "mulher que faz caminhada e não aceita discurso derrotista sobre idade" },
  { id: "reserved-reader", description: "leitora reservada que quase nunca comenta na internet" },
  { id: "empty-nester", description: "mãe de filhos adultos que agora mora com um cachorro" },
  { id: "cook", description: "cozinheira de mão cheia que testa receita até dar certo" },
  { id: "artisan", description: "artesã que vende peças e gosta de aprender coisas novas" },
  { id: "driver", description: "motorista que passa o dia no trânsito e aproveita o áudio dos textos" },
  { id: "office", description: "mulher de escritório que vive entre reunião, café e lista de tarefas" },
  { id: "sales", description: "vendedora que conversa com gente diferente o dia inteiro" },
  { id: "librarian", description: "leitora de clube do livro que adora uma boa troca de ideias" },
  { id: "gardener", description: "apaixonada por plantas, varanda e mexer na terra" },
  { id: "traveler", description: "mulher que começou a viajar sozinha depois dos cinquenta" },
  { id: "music", description: "fã de música antiga que tem uma playlist para cada humor" },
  { id: "volunteer", description: "voluntária de bairro que conhece todo mundo da vizinhança" },
  { id: "student", description: "voltou a estudar depois de adulta e se orgulha disso" },
  { id: "entrepreneur", description: "empreendedora que trabalha de casa e protege o próprio horário" },
  { id: "rural", description: "mulher do interior acostumada a começar o dia cedo" },
  { id: "apartment", description: "moradora de apartamento que encontra paz nas pequenas rotinas" },
  { id: "dancer", description: "frequenta aula de dança e ri quando erra o passo" },
  { id: "biker", description: "pedala aos fins de semana para espairecer a cabeça" },
  { id: "cinephile", description: "cinéfila que compara a vida com cenas de novela e filme" },
  { id: "budget", description: "organiza as contas da casa numa caderneta, sem romantizar aperto" },
  { id: "coffee", description: "tem o café da manhã como pequeno ritual de autocuidado" },
  { id: "sisterhood", description: "vive trocando áudio com irmãs e amigas de longa data" },
];

const FLUENCY_OPTIONS: Array<{ value: FluencyLevel; weight: number; instruction: string }> = [
  {
    value: "impecavel",
    weight: 20,
    instruction: "Escrita correta, pontuação no lugar, vocabulário articulado mas natural.",
  },
  {
    value: "informal_correta",
    weight: 30,
    instruction: "Escrita de conversa de WhatsApp: boa ortografia, mas frases soltas, 'pra', 'tá', 'né'.",
  },
  {
    value: "internetes",
    weight: 18,
    instruction: "Digita rápido no celular: abrevia algumas palavras (vc, tbm, pq, qdo, hj), pouca vírgula, começa frase com minúscula.",
  },
  {
    value: "pouca_escolaridade",
    weight: 14,
    instruction: "Mulher simples com pouca intimidade com a escrita: omita acentos, troque 1 ou 2 grafias de forma realista (como juntar palavras 'concerteza'/'agenti' ou esquecer plural/pontuação), mas mantenha compreensível e humana, sem caricatura.",
  },
  {
    value: "caps_lock",
    weight: 5,
    instruction: "ESCREVE TUDO EM LETRA MAIÚSCULA (CAPS LOCK LIGADO), como muitas tias e avós fazem no celular sem perceber que parece grito, mas o tom é simpático.",
  },
  {
    value: "ditado_voz",
    weight: 7,
    instruction: "Usa o microfone do teclado para ditar: texto corrido quase sem vírgula nem ponto, ritmo de fala emendada.",
  },
  {
    value: "corretor_automatico",
    weight: 6,
    instruction: "Digita sem óculos de perto: deixe 1 letrinha trocada de teclado ou 1 palavra levemente traída pelo corretor automático.",
  },
];

const INTENT_OPTIONS: Array<{ value: CommentIntent; weight: number; instruction: string }> = [
  {
    value: "elogio_simples",
    weight: 14,
    instruction: "Apenas aprova ou agradece de forma simples e direta, sem discurso longo.",
  },
  {
    value: "desabafo_pessoal",
    weight: 20,
    instruction: "Conta um episódio real da própria vida (corpo, sono, pele, casamento, trabalho ou envelhecimento) conectado ao tema.",
  },
  {
    value: "pergunta_pratica",
    weight: 11,
    instruction: "Fica com uma dúvida prática sobre como aplicar aquilo na vida real, preço, clima quente ou pele sensível.",
  },
  {
    value: "concordancia_com_ressalva",
    weight: 12,
    instruction: "Gosta do ponto principal, mas faz um 'porém' baseado na realidade financeira, falta de tempo ou rotina pesada.",
  },
  {
    value: "discordancia_educada",
    weight: 9,
    instruction: "Pensa diferente ou teve experiência contrária ao texto. Educada, mas clara. Proibido usar a palavra 'discordo'.",
  },
  {
    value: "discordancia_firme",
    weight: 5,
    instruction: "Acha que o texto romantiza ou simplifica demais a questão e diz isso sem rodeios, de mulher adulta para mulher adulta. Proibido usar a palavra 'discordo'.",
  },
  {
    value: "tangente_nada_a_ver",
    weight: 8,
    instruction: "Puxa um assunto meio lateral ou nada a ver (fala do calor da cidade dela, lembra de uma novela, comenta da neta, pergunta se a autora é de tal lugar ou conta algo aleatório do dia).",
  },
  {
    value: "marcar_amiga",
    weight: 4,
    instruction: "Cita o nome de uma amiga ou irmã no comentário dizendo que lembrou dela ou que vai mandar no zap.",
  },
  {
    value: "cetica_desconfiada",
    weight: 4,
    instruction: "Meio pé atrás: questiona se funciona mesmo depois dos 55 ou diz que já gastou dinheiro à toa com promessas parecidas.",
  },
  {
    value: "religiosa_carinhosa",
    weight: 4,
    instruction: "Mulher de fé que deixa um carinho simples desejar paz/saúde, sem pregação longa.",
  },
  {
    value: "piada_autoironia",
    weight: 10,
    instruction: "Faz piada de si mesma (dos calores, do esquecimento, da preguiça ou do espelho).",
  },
  {
    value: "dica_caseira",
    weight: 5,
    instruction: "Compartilha um truque próprio, hábito antigo ou alternativa barata que faz em casa.",
  },
  {
    value: "chegou_atrasada",
    weight: 4,
    instruction: "Comenta que só encontrou esse texto agora ou que caiu aqui por acaso pesquisando outra coisa.",
  },
];

const LENGTH_OPTIONS: Array<{ value: LengthTier; weight: number; instruction: string }> = [
  {
    value: "micro_1_3_palavras",
    weight: 18,
    instruction: "CURTÍSSIMO: entre 1 e 4 palavras no máximo (tipo quem só deixa presença: 'gostei', 'bom demais', 'pura vdd', 'top', 'muito bom').",
  },
  {
    value: "so_emoji",
    weight: 7,
    instruction: "APENAS EMOJIS: entre 2 e 5 emojis seguidos, ZERO palavras.",
  },
  {
    value: "curto_1_frase",
    weight: 33,
    instruction: "CURTO: apenas 1 frase direta (entre 6 e 16 palavras).",
  },
  {
    value: "medio_2_3_frases",
    weight: 28,
    instruction: "MÉDIO: 2 a 3 frases (entre 20 e 50 palavras).",
  },
  {
    value: "textao_4_6_frases",
    weight: 14,
    instruction: "TEXTÃO DE DESABAFO: 4 a 6 frases (entre 55 e 115 palavras), contando história com começo, meio e fim.",
  },
];

const EMOJI_HABITS = [
  "Não usa nenhum emoji.",
  "Não usa nenhum emoji.",
  "Usa apenas 1 emoji no final.",
  "Usa emojis típicos de tia/avó (🌹, 🙏, 😘, ❤️, 🌻).",
  "Usa risada escrita ('kkkk', 'rsrs' ou 'hahaha') em vez de emoji.",
  "Espalha 2 ou 3 emojis pelo texto.",
];

const AUTHOR_ADDRESS_OPTIONS = [
  "Não cita o nome da autora.",
  "Não cita o nome da autora.",
  "Não cita o nome da autora.",
  "Chama de 'Lu'.",
  "Chama de 'Luana'.",
  "Chama de 'querida' ou 'amiga'.",
  "Chama de 'menina' ou 'moça'.",
];

function pickWeighted<T extends { weight: number }>(items: T[], rng: () => number = Math.random): T {
  const total = items.reduce((sum, item) => sum + item.weight, 0);
  let roll = rng() * total;
  for (const item of items) {
    roll -= item.weight;
    if (roll <= 0) return item;
  }
  return items[items.length - 1];
}

function pickRandom<T>(items: T[], rng: () => number = Math.random): T {
  return items[Math.floor(rng() * items.length)];
}

function drawWithoutReplacement<T>(items: T[], count: number, rng: () => number): T[] {
  const pool = [...items];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return Array.from({ length: count }, (_, index) => pool[index % pool.length]);
}

export function extractFocusSnippets(sourceText: string): string[] {
  const sentences = (sourceText || "")
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 25 && s.length <= 220);
  if (sentences.length === 0) return ["o tema geral da postagem"];
  return sentences;
}

export function chooseCommentCount(existingCommentCount: number, rng: () => number = Math.random): number {
  if (existingCommentCount >= 14) return Math.floor(rng() * 2) + 2; // 2 a 3
  if (existingCommentCount >= 7) return Math.floor(rng() * 3) + 2; // 2 a 4
  // Post com poucos ou nenhum comentário: entre 3 e 7, com distribuição variada
  const weights = [
    { value: 3, weight: 22 },
    { value: 4, weight: 28 },
    { value: 5, weight: 24 },
    { value: 6, weight: 16 },
    { value: 7, weight: 10 },
  ];
  return pickWeighted(weights, rng).value;
}

export function drawPersonaBatch(count: number, sourceText: string, rng: () => number = Math.random): PersonaCard[] {
  const snippets = extractFocusSnippets(sourceText);
  const availableOpenings = [...OPENING_STYLES];
  const selectedRegions = drawWithoutReplacement(REGIONS, count, rng);
  const selectedLifeContexts = drawWithoutReplacement(LIFE_CONTEXTS, count, rng);
  const cards: PersonaCard[] = [];

  let emojiOnlyCount = 0;
  let capsLockCount = 0;
  let lowSchoolingCount = 0;
  let microCount = 0;
  const intentCounts = new Map<CommentIntent, number>();

  for (let i = 0; i < count; i++) {
    const ageBracket = pickWeighted(AGE_WEIGHTS, rng).value;
    const region = selectedRegions[i];
    const lifeContext = selectedLifeContexts[i];

    // Sorteia tamanho respeitando limites do lote
    let lengthChoice = pickWeighted(LENGTH_OPTIONS, rng);
    if (lengthChoice.value === "so_emoji" && emojiOnlyCount >= 1) {
      lengthChoice = LENGTH_OPTIONS.find((l) => l.value === "curto_1_frase")!;
    }
    if (lengthChoice.value === "micro_1_3_palavras" && microCount >= 2) {
      lengthChoice = LENGTH_OPTIONS.find((l) => l.value === "medio_2_3_frases")!;
    }
    if (lengthChoice.value === "so_emoji") emojiOnlyCount++;
    if (lengthChoice.value === "micro_1_3_palavras") microCount++;

    // Sorteia intenção coerente com o tamanho
    let intentChoice = pickWeighted(INTENT_OPTIONS, rng);
    if (lengthChoice.value === "so_emoji" || lengthChoice.value === "micro_1_3_palavras") {
      intentChoice = INTENT_OPTIONS.find((it) => it.value === "elogio_simples")!;
    } else {
      let guard = 0;
      while ((intentCounts.get(intentChoice.value) || 0) >= 2 && guard < 10) {
        intentChoice = pickWeighted(INTENT_OPTIONS, rng);
        guard++;
      }
    }
    intentCounts.set(intentChoice.value, (intentCounts.get(intentChoice.value) || 0) + 1);

    // Sorteia fluência respeitando tetos para não ficar caricato
    let fluencyChoice = pickWeighted(FLUENCY_OPTIONS, rng);
    if (fluencyChoice.value === "caps_lock" && (capsLockCount >= 1 || lengthChoice.value === "textao_4_6_frases")) {
      fluencyChoice = FLUENCY_OPTIONS.find((f) => f.value === "informal_correta")!;
    }
    if (fluencyChoice.value === "pouca_escolaridade" && lowSchoolingCount >= Math.max(1, Math.floor(count / 3))) {
      fluencyChoice = FLUENCY_OPTIONS.find((f) => f.value === "internetes")!;
    }
    if (fluencyChoice.value === "caps_lock") capsLockCount++;
    if (fluencyChoice.value === "pouca_escolaridade") lowSchoolingCount++;

    // Abertura única dentro do lote
    const openingIndex = Math.floor(rng() * availableOpenings.length);
    const opening = availableOpenings.splice(openingIndex, 1)[0] || pickRandom(OPENING_STYLES, rng);

    const focusSnippet = snippets[i % snippets.length];

    cards.push({
      index: i + 1,
      ageBracket,
      regionId: region.id,
      region: region.description,
      lifeContextId: lifeContext.id,
      lifeContext: lifeContext.description,
      fluency: fluencyChoice.value,
      fluencyInstruction: fluencyChoice.instruction,
      intent: intentChoice.value,
      intentInstruction: intentChoice.instruction,
      lengthTier: lengthChoice.value,
      lengthInstruction: lengthChoice.instruction,
      opening,
      emojiHabit: lengthChoice.value === "so_emoji" ? "Usa apenas 2 a 4 emojis e nenhuma palavra." : pickRandom(EMOJI_HABITS, rng),
      authorAddress: lengthChoice.value === "so_emoji" || lengthChoice.value === "micro_1_3_palavras"
        ? "Não cita o nome da autora."
        : pickRandom(AUTHOR_ADDRESS_OPTIONS, rng),
      focusSnippet,
    });
  }

  return cards;
}
