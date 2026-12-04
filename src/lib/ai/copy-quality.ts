export type QuoteTheme = "humor_cotidiano" | "liberdade" | "corpo" | "menopausa" | "motivacao";

export type QuoteCandidate = {
  text: string;
  theme?: QuoteTheme;
};

const BANNED_QUOTE_PATTERNS = [
  /melhor vers[aã]o/i,
  /idade [eé] s[oó] um n[uú]mero/i,
  /se priorize/i,
  /construir a vida que/i,
  /agrega valor/i,
  /investir no pr[oó]prio/i,
  /retorno mais s[oó]lido/i,
  /corpo carrega a hist[oó]ria/i,
  /ritual de carinho/i,
];

const UNSUPPORTED_PERSONAL_PATTERNS = [
  /\bj[aá] passei\b/i,
  /\bme salvou\b/i,
  /\bvivia\b/i,
  /\bsempre sofri\b/i,
  /\btempo demais\b/i,
  /\bnaquele dia\b/i,
  /\bcomo eu\b/i,
];

const AGE_DEPRECATING_PATTERNS = [
  /depois dos (cinquenta|50)/i,
  /na nossa idade/i,
  /para a sua idade/i,
  /j[aá] n[aã]o (sabemos|podemos|conseguimos)/i,
  /velha demais/i,
];

const BANNED_REVIEW_DISCLAIMER_PATTERNS = [
  /n[aã]o substitui (procedimentos?|tratamentos?|consultas?|acompanhamento)/i,
  /n[aã]o (substitui|dispensa) (um |uma |o |a )?(dermatologista|m[eé]dico|profissional)/i,
  /procur(ar|e) (um |uma )?(dermatologista|m[eé]dico|profissional)/i,
  /consult(ar|e) (um |uma )?(dermatologista|m[eé]dico|profissional)/i,
  /procedimento est[eé]tico/i,
];

const REVIEW_CLICHE_PATTERNS = [
  /m[aá]gica dos ativos/i,
  /pele madura agradece/i,
  /sem milagre/i,
  /segredinho/i,
  /glow poderoso/i,
  /queridinho/i,
  /produto dos sonhos/i,
];

const GENERIC_OPENING_PATTERNS = [
  /^hoje eu vim falar/i,
  /^vamos falar/i,
  /^amiga[,!]?/i,
  /^preciso te contar/i,
  /^se tem uma coisa que/i,
  /^quando o assunto [eé]/i,
];

const PERSONAL_CLAIM_PATTERNS = [
  /\beu usei\b/i,
  /\bna minha pele\b/i,
  /\btestei\b/i,
  /\bmeu favorito\b/i,
  /\bvirou meu\b/i,
  /\bpercebi na minha\b/i,
  /\bna minha rotina\b/i,
];

const SENSORY_PATTERNS = [
  /textura (leve|densa|gel|cremosa|fluida)/i,
  /absorve|absorveu|seca r[aá]pido|deixa a pele|toque seco|pegajos/i,
  /cheiro|fragr[aâ]ncia|aroma/i,
];

const LEGACY_ESTUDEI_HEADINGS = [
  "a promessa da industria",
  "afinal o que tem na formula",
  "o que a ciencia diz sobre esses ativos",
  "e a nossa pele madura ganha o que com isso",
  "manual de sobrevivencia",
  "e hype ou e milagre",
];

const STOP_WORDS = new Set(["aquela", "aquele", "assim", "ainda", "ativos", "beleza", "coisa", "comigo", "como", "creme", "dessa", "desse", "entre", "essa", "esse", "formula", "marca", "muito", "nossa", "outros", "outro", "pele", "produto", "rosto", "sobre", "tambem", "texto", "toda", "todo", "tratamento", "voce"]);

export function normalizeCopy(value: string) {
  return value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
}

function meaningfulWords(value: string) {
  return new Set(normalizeCopy(value).split(" ").filter((word) => word.length >= 5 && !STOP_WORDS.has(word)));
}

function similarity(left: string, right: string) {
  const a = meaningfulWords(left);
  const b = meaningfulWords(right);
  if (!a.size || !b.size) return 0;
  const shared = [...a].filter((word) => b.has(word)).length;
  return shared / Math.min(a.size, b.size);
}

export function validateQuoteBatch(candidates: QuoteCandidate[], existingQuotes: string[]) {
  const errors: string[] = [];
  if (candidates.length !== 15) errors.push(`O lote trouxe ${candidates.length} frases; são necessárias exatamente 15.`);

  const normalized = candidates.map((candidate) => normalizeCopy(candidate.text));
  if (new Set(normalized).size !== normalized.length) errors.push("Há frases repetidas dentro do lote.");

  for (const candidate of candidates) {
    const text = candidate.text.trim();
    if (text.length < 28 || text.length > 220) errors.push(`Tamanho inadequado: "${text.slice(0, 55)}".`);
    if (BANNED_QUOTE_PATTERNS.some((pattern) => pattern.test(text))) errors.push(`Clichê ou tema bloqueado: "${text.slice(0, 55)}".`);
    if (existingQuotes.some((existing) => normalizeCopy(existing) === normalizeCopy(text) || similarity(existing, text) >= 0.78)) {
      errors.push(`Muito parecida com uma pílula publicada: "${text.slice(0, 55)}".`);
    }
  }

  return { valid: errors.length === 0, errors: Array.from(new Set(errors)) };
}

export function parseQuoteLines(text: string): QuoteCandidate[] {
  return text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).map((text) => ({ text }));
}

export function validateAccessoryTrace(notes: string, detailsUsed: string[], humorApplied: boolean, review: string) {
  const errors = vitrineCopyErrors(review);
  if (!review.trim()) errors.push("O texto da Vitrine ficou vazio.");
  if (!humorApplied) errors.push("Faltou a observação de humor elegante.");
  if (AGE_DEPRECATING_PATTERNS.some((pattern) => pattern.test(review))) {
    errors.push("O humor diminuiu a mulher por causa da idade.");
  }
  for (const pattern of UNSUPPORTED_PERSONAL_PATTERNS) {
    const claimedInReview = review.match(pattern)?.[0];
    if (claimedInReview && !normalizeCopy(notes).includes(normalizeCopy(claimedInReview))) {
      errors.push(`O texto inventou uma vivência pessoal: "${claimedInReview}".`);
    }
  }

  const notesWords = meaningfulWords(notes);
  if (notes.trim()) {
    if (!detailsUsed.length) {
      errors.push("As notas pessoais não foram aproveitadas.");
    } else {
      const traceable = detailsUsed.some((detail) => [...meaningfulWords(detail)].some((word) => notesWords.has(word)));
      if (!traceable) errors.push("Os detalhes declarados não correspondem às notas pessoais.");
    }
  } else if (detailsUsed.length) {
    errors.push("Foram declarados detalhes pessoais sem notas fornecidas.");
  }

  return { valid: errors.length === 0, errors };
}

function plainText(value: string) {
  return value.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
}

function firstSentence(value: string) {
  return plainText(value).split(/[.!?]/)[0]?.trim() || "";
}

function vitrineCopyErrors(review: string) {
  const narration = /\b(?:andei\s+(?:estudando|pesquisando|analisando)|ao\s+(?:estudar|analisar|pesquisar)\s+(?:a\s+(?:fórmula|proposta|composição)|o\s+produto))\b/i;
  return narration.test(plainText(review)) ? ["Na Vitrine, troque a narração da pesquisa por um motivo concreto para escolher o produto."] : [];
}

export function validateReviewCopy(text: string, options: {
  vitrineCopy?: string;
  evidenceText?: string;
  notesText?: string;
  sensoryEvidenceText?: string;
  isEstudei?: boolean;
  isHealthExplainer?: boolean;
  enforceEditorialDiversity?: boolean;
} = {}) {
  const errors = vitrineCopyErrors(options.vitrineCopy || "");
  if (!options.isHealthExplainer) {
    for (const pattern of BANNED_REVIEW_DISCLAIMER_PATTERNS) {
      const match = text.match(pattern)?.[0];
      if (match) errors.push(`Disclaimer genérico bloqueado: "${match}".`);
    }
  }
  if (options.enforceEditorialDiversity) {
    for (const pattern of REVIEW_CLICHE_PATTERNS) {
      const match = text.match(pattern)?.[0];
      if (match) errors.push(`Muleta editorial repetitiva: "${match}".`);
    }
    const opening = firstSentence(text);
    if (GENERIC_OPENING_PATTERNS.some((pattern) => pattern.test(opening))) {
      errors.push(`Abertura genérica demais: "${opening.slice(0, 80)}".`);
    }
  }
  if (options.evidenceText) {
    const evidenceWords = meaningfulWords(options.evidenceText);
    const textWords = meaningfulWords(text);
    const overlap = [...evidenceWords].filter((word) => textWords.has(word));
    if (evidenceWords.size && overlap.length < 2) {
      errors.push("O texto não trouxe nenhum dado concreto rastreável do produto, ativo ou pesquisa.");
    }
  }
  if (!options.notesText?.trim()) {
    const claims = PERSONAL_CLAIM_PATTERNS.flatMap((pattern) => text.match(pattern)?.slice(0, 1) ?? []);
    if (claims.length) errors.push(`A IA usou linguagem de experiência pessoal (${claims.join(", ")}). Com as notas em branco, descreva o que a pesquisa mostrou.`);
  }
  if (Object.prototype.hasOwnProperty.call(options, "sensoryEvidenceText") && !options.sensoryEvidenceText?.trim() && SENSORY_PATTERNS.some((pattern) => pattern.test(text))) {
    errors.push("O texto descreveu sensorial sem informação confirmada.");
  }
  if (options.isEstudei) {
    const normalized = normalizeCopy(text);
    const repeatedHeadings = LEGACY_ESTUDEI_HEADINGS.filter((heading) => normalized.includes(heading));
    if (repeatedHeadings.length >= 4) {
      errors.push("O artigo repetiu o molde antigo de títulos fixos do Estudei.");
    }
  }
  return { valid: errors.length === 0, errors };
}

export function friendlyAiError(error: unknown) {
  const raw = error instanceof Error ? error.message : String(error || "");
  const message = raw.toLowerCase();
  if (message.includes("404") || message.includes("not_found") || message.includes("model/")) {
    return "O modelo de inspiração foi atualizado e não respondeu como esperado. Tente novamente em instantes.";
  }
  if (message.includes("timeout") || message.includes("timed out") || message.includes("fetch failed")) {
    return "A inspiração demorou mais do que o combinado. Tente novamente em instantes.";
  }
  if (message.includes("incompleta") || message.includes("json") || message.includes("formata")) {
    return "As frases vieram incompletas. Tente gerar um novo lote.";
  }
  return "Não consegui concluir a geração agora. Tente novamente em instantes.";
}
