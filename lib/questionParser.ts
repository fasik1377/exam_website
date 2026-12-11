/**
 * Turns the plain text of an uploaded exam document into structured questions —
 * multiple choice and true/false.
 *
 * Multiple choice:
 *   1. Question text            Q1) / Question 1: / 1- also work
 *   A. choice  B) choice  (c) choice    — one per line or several on one line
 *   Answer: B                  Ans: b / Correct answer - B / a "*" on the right choice
 *   Explanation: why ...       optional, may span several lines
 *
 * True / false (any of these):
 *   a "True or False" / "Part I: True/False" heading before the questions
 *   1. The Nile is the longest river. (True/False)
 *   1. True or False: Water boils at 100 °C at sea level.
 *   Answer: True  /  Answer: F  /  choices "A. True  B. False"
 *
 * Plus an "Answer key" section at the end: "1. B  2-C  3) True  4. F".
 *
 * Reading passages: a long block of unnumbered text before numbered questions ("Read the passage
 * below and answer questions 21–25." followed by the text) is attached to those questions as their
 * passage. Paragraph breaks inside passages, questions and explanations are kept.
 */

export type QuestionType = "mcq" | "truefalse";

export type ParsedQuestion = {
  number: number | null;
  type: QuestionType;
  /** Reading passage shared by a group of questions ("" when there is none). */
  passage: string;
  prompt: string;
  choices: string[];
  correctAnswer: number; // -1 when unknown
  explanation: string;
  issues: string[];
};

export const TRUE_FALSE = ["True", "False"];

const QUESTION = /^(?:q(?:uestion)?\s*\.?\s*)?(\d{1,3})\s*([.)\-:–])\s*(.+)$/i;
/** Lines that open a new block (a passage or instructions) rather than continuing a choice or explanation. */
const BLOCK_START = /^(?:read\b|reading\b|passage\b|comprehension\b|directions?\b|instructions?\b|text\s*(?:[ivx]+|\d+)\b|ምንባ|አንብ|መመሪያ|ትእዛዝ)/i;
// English and Amharic (ምንባብ = passage, አንብ… = read).
const PASSAGE_WORDS = /\bpassage\b|\bread\s+the\s+(?:following|text|story|paragraph|passage)|\bcomprehension\b|\btext\s+below\b|ምንባ|አንብ/i;
const QUESTION_RANGE = /(?:questions?|items?|numbers?|nos?\.?|ከ)\s*(\d{1,3})\s*(?:-|–|—|to|through|and|እስከ)\s*(\d{1,3})/i;
const CHOICE = /^\(?([a-h])\s*[.)\]:–-]\s*(.*)$/i;
const ANSWER = /^(?:the\s+)?(?:correct\s+)?(?:answer|ans|key)\s*(?:is)?\s*[:.\-–=]?\s*\(?(true|false|[a-h]|t)\)?(?:[\s.).:,-]|$)/i;
const EXPLANATION = /^(?:explanation|explain|reason|solution|rationale)\s*[:.\-–]\s*(.*)$/i;
const KEY_HEADER = /^(?:answer\s*key|answers?|key)\s*[:.\-–]?\s*$/i;
const KEY_PAIR = /(\d{1,3})\s*[.)\-:=–]?\s*\(?(true|false|[a-h])\)?(?![a-z])/gi;
const KEY_ONLY = /^\(?(true|false|[a-ht])\)?\.?$/i; // "12. B" / "12. True" / "12. T" on its own line
const MARK = /^\*+\s*|\s*\*+$|\s*\((?:correct|answer)\)\s*$|\s*✓\s*$/i;
const TF_HEADER = /\btrue\s*(?:or|\/|-|and)\s*false\b/i;
const MCQ_HEADER = /\b(?:multiple\s*choice|choose\s+the\s+(?:correct|best)|select\s+the\s+(?:correct|best))\b/i;
const SECTION = /^(?:part|section)\s+(?:[ivx]+|\d+|[a-d])\b/i;
const TF_TAG = /\s*[([]\s*(?:true\s*(?:or|\/)\s*false|t\s*\/\s*f)\s*[)\]]\s*$/i;
const TF_PREFIX = /^(?:true\s*(?:or|\/)\s*false|t\s*\/\s*f)\s*[:.\-–]\s*/i;

const letterIndex = (letter: string) => letter.toUpperCase().charCodeAt(0) - 65;
const isTrueFalseChoices = (choices: string[]) => choices.length === 2 && /^true\.?$/i.test(choices[0].trim()) && /^false\.?$/i.test(choices[1].trim());

/** Resolves an answer token ("B", "true", "F") for a question of the given type. */
function answerFor(token: string, type: QuestionType) {
  const t = token.toLowerCase();
  if (type === "truefalse") {
    if (t === "true" || t === "t" || t === "a") return 0;
    if (t === "false" || t === "f" || t === "b") return 1;
    return -1;
  }
  if (t === "true" || t === "false") return -1;
  return letterIndex(t);
}

/** Splits "A. 2  B. 4  C. 6  D. 8" into separate choice lines. */
function splitInlineChoices(line: string): string[] {
  if (!/^\(?a\s*[.)]/i.test(line) || !/\s\(?b\s*[.)]\s/i.test(line)) return [line];
  return line.split(/\s+(?=\(?[b-h]\s*[.)]\s)/i);
}

/**
 * Restores line structure when a PDF or paste flattened questions into long lines. Only lines
 * that really hold several choices count ("... B. ... C. ..."): an ordinary long paragraph, such
 * as a reading passage, is left alone so it is not cut into fake questions.
 */
function restoreLines(text: string) {
  const lines = text.split("\n");
  const flattened = lines.filter((l) => l.length > 220 && /\s\(?B\s*[.)]\s+\S/.test(l) && /\s\(?C\s*[.)]\s+\S/.test(l)).length;
  if (flattened < Math.max(1, lines.filter((l) => l.trim()).length * 0.2)) return text;
  return text
    .replace(/\s+(?=(?:q(?:uestion)?\s*)?\d{1,3}\s*[.)]\s+\S)/gi, "\n")
    .replace(/\s+(?=\(?[A-H]\s*[.)]\s+\S)/g, "\n")
    .replace(/\s+(?=(?:answer|ans|explanation)\s*[:.-])/gi, "\n");
}

type Draft = ParsedQuestion & { tfHint: boolean; answerToken: string | null; section: number };

/**
 * Adds a line to running text. A blank line before it starts a new paragraph; a line that follows
 * a finished sentence starts a new line (Word paragraphs); otherwise it continues the sentence
 * (a PDF line that was wrapped).
 */
function joinText(previous: string, line: string, gap: boolean) {
  if (!previous) return line;
  if (gap) return `${previous}\n\n${line}`;
  if (/[.?!:;"”’)]$/.test(previous) && /^[\p{Lu}\p{Script=Ethiopic}"“‘(\d]/u.test(line)) return `${previous}\n${line}`;
  return `${previous} ${line}`;
}

const FENCE = /^[ \t]*```[ \t]*([\w+#.-]*)[^\n]*\n([\s\S]*?)\n?[ \t]*```[ \t]*$/gm;

/**
 * Parses questions, keeping ``` code blocks exactly as written: they are set aside while the
 * text is analysed (so numbered code lines aren't mistaken for questions) and put back after.
 */
export function parseQuestions(raw: string): { questions: ParsedQuestion[]; warnings: string[] } {
  const blocks: string[] = [];
  const stashed = raw.replace(/\r\n?/g, "\n").replace(FENCE, (_, lang: string, code: string) => {
    blocks.push("```" + lang + "\n" + code.replace(/\s+$/, "") + "\n```");
    return `\n⟦CODE${blocks.length - 1}⟧\n`;
  })
    // Multi-line $$ … $$ maths is kept whole too (its lines are not questions or choices).
    .replace(/\$\$[^$]*\n[^$]*\$\$/g, (math) => {
      blocks.push(math.replace(/\s*\n\s*/g, " "));
      return ` ⟦CODE${blocks.length - 1}⟧ `;
    });
  const result = parseText(stashed);
  if (!blocks.length) return result;
  const restore = (text: string) => text.replace(/\s*⟦CODE(\d+)⟧\s*/g, (_, i: string) => (blocks[Number(i)].startsWith("$$") ? ` ${blocks[Number(i)]} ` : `\n${blocks[Number(i)]}\n`)).trim();
  for (const q of result.questions) {
    q.prompt = restore(q.prompt);
    q.passage = restore(q.passage);
    q.explanation = restore(q.explanation);
    q.choices = q.choices.map(restore);
    validate(q);
  }
  return result;
}

function parseText(raw: string): { questions: ParsedQuestion[]; warnings: string[] } {
  const warnings: string[] = [];
  const text = restoreLines(raw.replace(/\r\n?/g, "\n").replace(/[ \t]/g, " ").replace(/[•▪●]/g, ""));
  // Keep track of blank lines: they mark paragraph breaks inside passages and long questions.
  const lines: { text: string; gap: boolean }[] = [];
  let blank = false;
  for (const rawLine of text.split("\n")) {
    const parts = splitInlineChoices(rawLine.trim()).map((l) => l.trim()).filter(Boolean);
    if (!parts.length) { blank = true; continue; }
    parts.forEach((part, i) => lines.push({ text: part, gap: blank && i === 0 }));
    blank = false;
  }

  const drafts: Draft[] = [];
  let current: Draft | null = null;
  let mode: "prompt" | "choices" | "explanation" | "key" = "prompt";
  let tfSection = false;
  let section = 0;
  let lastNumber: number | null = null;
  const answerKey = new Map<number, string>();

  const start = (number: number | null, prompt: string): Draft => {
    let tfHint = tfSection;
    if (TF_TAG.test(prompt) || TF_PREFIX.test(prompt)) { tfHint = true; prompt = prompt.replace(TF_TAG, "").replace(TF_PREFIX, ""); }
    return { number, type: "mcq", passage: "", prompt: prompt.trim(), choices: [], correctAnswer: -1, explanation: "", issues: [], tfHint, answerToken: null, section };
  };
  const finish = () => {
    if (current && (current.prompt || current.choices.length)) drafts.push(current);
    current = null;
  };
  /** Is "12." a real next question, or just a number inside a paragraph ("20 - 30 percent ...")? */
  const plausible = (n: number, separator: string) => {
    if (lastNumber === null || n === 1) return true;
    if (separator === "." || separator === ")") return n > lastNumber && n <= lastNumber + 3;
    return n === lastNumber + 1;
  };

  for (const { text: line, gap } of lines) {
    if (KEY_HEADER.test(line)) { finish(); mode = "key"; continue; }
    if (mode === "key") {
      let matched = false;
      for (const m of line.matchAll(KEY_PAIR)) { answerKey.set(Number(m[1]), m[2]); matched = true; }
      if (matched) continue;
      mode = "prompt";
    }

    const answer = line.match(ANSWER);
    if (answer && current) { current.answerToken = answer[1]; mode = "choices"; continue; }

    const explanation = line.match(EXPLANATION);
    if (explanation && current) { current.explanation = explanation[1].trim(); mode = "explanation"; continue; }

    const question = line.match(QUESTION);
    if (question && KEY_ONLY.test(question[3].trim())) {
      answerKey.set(Number(question[1]), question[3].replace(/[^a-z]/gi, ""));
      continue;
    }
    if (question && plausible(Number(question[1]), question[2])) {
      finish();
      lastNumber = Number(question[1]);
      current = start(lastNumber, question[3]);
      mode = "prompt";
      continue;
    }

    // Section headings switch the default question type for what follows.
    if (!CHOICE.test(line) && line.length < 120 && (TF_HEADER.test(line) || MCQ_HEADER.test(line)) && (SECTION.test(line) || !current || current.choices.length || mode !== "prompt")) {
      finish();
      section++;
      tfSection = TF_HEADER.test(line) && !MCQ_HEADER.test(line);
      continue;
    }

    const choice = line.match(CHOICE);
    if (choice && current && (mode === "prompt" || mode === "choices") && letterIndex(choice[1]) === current.choices.length) {
      let value = choice[2].trim();
      if (MARK.test(value)) { current.answerToken = choice[1]; value = value.replace(MARK, "").trim(); }
      current.choices.push(value);
      mode = "choices";
      continue;
    }
    // "*B. text" — answer marked with a leading star.
    const starred = line.replace(/^\*+\s*/, "").match(CHOICE);
    if (line.startsWith("*") && starred && current && letterIndex(starred[1]) === current.choices.length) {
      current.answerToken = starred[1];
      current.choices.push(starred[2].trim());
      mode = "choices";
      continue;
    }

    // A passage or new instructions after a finished question start a new block instead of
    // being glued onto its last choice or its explanation.
    const leavesQuestion = current && current.number !== null && (
      (mode === "choices" && (BLOCK_START.test(line) || line.length > 150 || (gap && line.length > 80))) ||
      (mode === "explanation" && BLOCK_START.test(line))
    );
    if (!current || leavesQuestion) {
      finish();
      current = start(null, line);
      mode = "prompt";
      continue;
    }
    if (mode === "explanation") current.explanation = joinText(current.explanation, line, gap);
    else if (mode === "choices" && current.choices.length) current.choices[current.choices.length - 1] += ` ${line}`;
    else current.prompt = joinText(current.prompt, line, gap);
  }
  finish();

  // Unnumbered blocks: reading passages are attached to the questions after them; anything else
  // (titles, instructions) is skipped and also ends the previous passage.
  const questions: ParsedQuestion[] = [];
  let skipped = 0, passages = 0;
  let passage: { text: string; section: number; from: number | null; to: number | null } | null = null;
  for (const d of drafts) {
    if (d.number === null && !d.choices.length) {
      const isPassage = d.prompt.length >= 150 || PASSAGE_WORDS.test(d.prompt);
      if (isPassage && d.prompt.length >= 60) {
        const range = d.prompt.match(QUESTION_RANGE);
        passage = { text: d.prompt, section: d.section, from: range ? Number(range[1]) : null, to: range ? Number(range[2]) : null };
        passages++;
      } else {
        // A short title or instruction inside a numbered range does not end the passage.
        if (!(passage?.to && d.section === passage.section)) passage = null;
        skipped++;
      }
      continue;
    }
    if (passage && (d.section !== passage.section || (passage.to !== null && d.number !== null && d.number > passage.to))) passage = null;
    const inRange = passage && (passage.from === null || d.number === null || d.number >= passage.from);

    const token = d.answerToken ?? (d.number !== null ? answerKey.get(d.number) ?? null : null);
    const tfAnswer = token !== null && /^(true|false|t|f)$/i.test(token);
    const isTrueFalse = isTrueFalseChoices(d.choices) || (!d.choices.length && (d.tfHint || tfAnswer));
    if (!isTrueFalse && !d.choices.length) { skipped++; continue; }
    const type: QuestionType = isTrueFalse ? "truefalse" : "mcq";
    const q: ParsedQuestion = {
      number: d.number, type, passage: inRange && passage ? passage.text : "", prompt: d.prompt, choices: type === "truefalse" ? [...TRUE_FALSE] : d.choices,
      correctAnswer: token !== null ? answerFor(token, type) : -1, explanation: d.explanation, issues: [],
    };
    questions.push(validate(q));
  }
  if (passages) warnings.push(`${passages} reading passage${passages === 1 ? " was" : "s were"} found and attached to ${passages === 1 ? "its" : "their"} questions. Check them below.`);
  if (skipped) warnings.push(`${skipped} block${skipped === 1 ? "" : "s"} of text without answer choices (titles or instructions) were skipped.`);
  if (!questions.length) warnings.push("No questions were recognised. Number your questions, start choices with A., B., C., D., and mark true/false questions with a “True or False” heading or (True/False).");
  return { questions, warnings };
}

/** Recomputes the problems that block publishing a question. */
export function validate(q: ParsedQuestion) {
  q.issues = [];
  if (q.prompt.trim().length < 3) q.issues.push("Question text is missing");
  if (q.type === "mcq") {
    if (q.choices.filter((c) => c.trim()).length < 2) q.issues.push("Needs at least two choices");
    if (q.choices.some((c) => !c.trim())) q.issues.push("A choice is empty");
  }
  if (q.correctAnswer < 0 || q.correctAnswer >= q.choices.length) q.issues.push(q.type === "truefalse" ? "Choose True or False" : "Correct answer not found — select it");
  return q;
}

/** Switches a parsed question between the two formats, keeping what still makes sense. */
export function convertType(q: ParsedQuestion, type: QuestionType): ParsedQuestion {
  if (q.type === type) return q;
  if (type === "truefalse") return validate({ ...q, type, choices: [...TRUE_FALSE], correctAnswer: q.correctAnswer > 1 ? -1 : q.correctAnswer });
  return validate({ ...q, type, choices: isTrueFalseChoices(q.choices) ? ["", "", "", ""] : q.choices, correctAnswer: -1 });
}

export const TEMPLATE = `Grade 12 Mathematics — Unit 1 practice questions

Part I: Choose the correct answer

1. What is the value of x if 3x + 6 = 21?
A. x = 3
B. x = 5
C. x = 7
D. x = 9
Answer: B
Explanation: Subtract 6 from both sides to get 3x = 15, then divide by 3.

2. The square root of 144 is:
A. 10   B. 11   C. 12   D. 14
Answer: C

3. Which of these is a prime number?
A. 21
*B. 23
C. 25
D. 27

Part II: True or False

4. Every square is a rectangle.
Answer: True
Explanation: A square has four right angles, so it is a special rectangle.

5. The sum of the angles in a triangle is 360°.
Answer: False

6. Zero is an even number. (True/False)

Answer key
6. True
`;
