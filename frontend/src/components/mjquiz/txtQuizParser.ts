import {
  CourseDefinition,
  McqQuestion,
  ParsedAnswerEntry,
  PlanetPuzzle,
  TamilOptionLetter,
} from './types';

const LETTER_TO_INDEX: Record<string, number> = {
  அ: 0,
  ஆ: 1,
  இ: 2,
  ஈ: 3,
  A: 0,
  B: 1,
  C: 2,
  D: 3,
  a: 0,
  b: 1,
  c: 2,
  d: 3,
  '1': 0,
  '2': 1,
  '3': 2,
  '4': 3,
};

const INDEX_TO_LETTER: TamilOptionLetter[] = ['அ', 'ஆ', 'இ', 'ஈ'];

export function normalizeOptionLetter(raw: string): { letter: TamilOptionLetter; index: number } | null {
  const cleaned = raw.trim().replace(/[.)\]]+$/, '');
  const idx = LETTER_TO_INDEX[cleaned];
  if (idx === undefined || idx < 0 || idx > 3) return null;
  return { letter: INDEX_TO_LETTER[idx], index: idx };
}

export function inferClassNum(ch: number, group: string, explicitClass?: number): number {
  if (explicitClass && !Number.isNaN(explicitClass) && explicitClass > 0) return explicitClass;
  const examMatch = group.match(/^exam(\d+)$/i);
  if (examMatch) return parseInt(examMatch[1], 10);
  const clsGroupMatch = group.match(/^c(\d+)_/i);
  if (clsGroupMatch) return parseInt(clsGroupMatch[1], 10);
  if (ch <= 7) return 1;
  if (ch <= 14) return 2;
  return Math.ceil(ch / 7);
}

/**
 * Parses courses.txt manifest into ordered Class definitions.
 */
export function parseCoursesTxt(rawText: string): CourseDefinition[] {
  if (!rawText.trim()) return [];
  const blocks = rawText.replace(/\r\n/g, '\n').split(/\[COURSE\]/i).slice(1);
  const courses: CourseDefinition[] = [];

  for (const block of blocks) {
    const lines = block
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith('#') && !l.startsWith('//'));

    let classNum = 0;
    let title = '';
    let subtitle = '';
    let examGroup: string | undefined;
    let examTitle: string | undefined;

    for (const line of lines) {
      if (/^CLASS\s*:/i.test(line)) classNum = parseInt(line.replace(/^CLASS\s*:/i, '').trim(), 10) || 0;
      else if (/^TITLE\s*:/i.test(line)) title = line.replace(/^TITLE\s*:/i, '').trim();
      else if (/^SUBTITLE\s*:/i.test(line)) subtitle = line.replace(/^SUBTITLE\s*:/i, '').trim();
      else if (/^EXAM_GROUP\s*:/i.test(line)) examGroup = line.replace(/^EXAM_GROUP\s*:/i, '').trim();
      else if (/^EXAM_TITLE\s*:/i.test(line)) examTitle = line.replace(/^EXAM_TITLE\s*:/i, '').trim();
    }

    if (classNum > 0 && title) {
      courses.push({ classNum, title, subtitle, examGroup, examTitle });
    }
  }

  return courses.sort((a, b) => a.classNum - b.classNum);
}

export function parseAnswersTxt(rawText: string): Map<string, ParsedAnswerEntry> {
  const map = new Map<string, ParsedAnswerEntry>();
  if (!rawText.trim()) return map;

  const lines = rawText.replace(/\r\n/g, '\n').split('\n');
  let activePrefix = '';
  let sequentialIndex = 0;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#') || line.startsWith('//')) continue;

    const chScope = line.match(/(?:\[)?அத்தியாயம்\s*(\d+)/i);
    if (chScope && !line.includes('=')) {
      activePrefix = `ch${chScope[1]}_q`;
    } else if (/பகுதி\s*A|EXAM\s*1/i.test(line) && !line.includes('=')) {
      activePrefix = 'exam1_q';
    } else if (/பகுதி\s*B|EXAM\s*2/i.test(line) && !line.includes('=')) {
      activePrefix = 'exam2_q';
    }

    const kvMatch = line.match(/^([a-zA-Z0-9_-]+)\s*[=:]\s*([அஆஇஈA-Da-d1-4])\)?(?:\s*\|\s*(.+))?$/);
    if (kvMatch) {
      const key = kvMatch[1].trim();
      const parsed = normalizeOptionLetter(kvMatch[2]);
      if (parsed) {
        sequentialIndex += 1;
        const entry: ParsedAnswerEntry = {
          key,
          letter: parsed.letter,
          index: parsed.index,
          note: kvMatch[3]?.trim(),
        };
        map.set(key.toLowerCase(), entry);
        map.set(`__seq_${sequentialIndex}`, entry);
      }
      continue;
    }

    const segments = line.split('|').map((s) => s.trim()).filter(Boolean);
    for (const seg of segments) {
      const compactMatch = seg.match(/^(\d+)\s*[-.)]\s*([அஆஇஈA-Da-d])\)?(?:\s+(.*))?$/);
      if (compactMatch) {
        const num = compactMatch[1];
        const parsed = normalizeOptionLetter(compactMatch[2]);
        if (parsed) {
          sequentialIndex += 1;
          const scopedKey = activePrefix ? `${activePrefix}${num}` : `q${num}`;
          const entry: ParsedAnswerEntry = {
            key: scopedKey,
            letter: parsed.letter,
            index: parsed.index,
            note: compactMatch[3]?.trim() || seg,
          };
          map.set(scopedKey.toLowerCase(), entry);
          map.set(num, entry);
          map.set(`q${num}`, entry);
          map.set(`__seq_${sequentialIndex}`, entry);
        }
      }
    }
  }

  return map;
}

interface RawQuestionDraft {
  id: string;
  explicitClass?: number;
  group: string;
  groupLabel: string;
  ch: number;
  question: string;
  options: string[];
  inlineAnswer?: string;
  explanation: string;
}

export function parseQuestionsWithAnswers(
  questionsText: string,
  answersText: string
): {
  questions: McqQuestion[];
  matchedAnswers: number;
  unmatchedQuestions: number;
} {
  let mainQuestionText = questionsText.replace(/\r\n/g, '\n');
  let embeddedAnswerText = '';
  const embeddedMarker = mainQuestionText.search(/^(?:#+\s*)?(?:விடைக்குறிப்பு|ANSWER\s*KEY|\[ANSWERS\])/im);
  if (embeddedMarker !== -1) {
    embeddedAnswerText = mainQuestionText.slice(embeddedMarker);
    mainQuestionText = mainQuestionText.slice(0, embeddedMarker);
  }

  const answerMap = parseAnswersTxt(`${embeddedAnswerText}\n${answersText}`);
  const drafts: RawQuestionDraft[] = [];

  if (/\[QUESTION\]/i.test(mainQuestionText)) {
    const blocks = mainQuestionText.split(/\[QUESTION\]/i).slice(1);
    blocks.forEach((block, idx) => {
      const lines = block
        .split('\n')
        .map((l) => l.trim())
        .filter((l) => l && !l.startsWith('#') && !l.startsWith('//'));

      let id = `q${idx + 1}`;
      let explicitClass: number | undefined;
      let group = 'custom';
      let groupLabel = 'தமிழ் ஜோதிடப் பயிற்சி';
      let ch = 1;
      let question = '';
      const options: string[] = [];
      let inlineAnswer: string | undefined;
      let explanation = '';

      for (const line of lines) {
        if (/^ID\s*:/i.test(line)) {
          id = line.replace(/^ID\s*:/i, '').trim();
        } else if (/^(?:CLASS|வகுப்பு)\s*:/i.test(line)) {
          const parsedClass = parseInt(line.replace(/^(?:CLASS|வகுப்பு)\s*:/i, '').trim(), 10);
          if (!Number.isNaN(parsedClass)) explicitClass = parsedClass;
        } else if (/^GROUP\s*:/i.test(line)) {
          group = line.replace(/^GROUP\s*:/i, '').trim();
        } else if (/^GROUP_LABEL\s*:/i.test(line)) {
          groupLabel = line.replace(/^GROUP_LABEL\s*:/i, '').trim();
        } else if (/^CHAPTER\s*:/i.test(line)) {
          const parsedCh = parseInt(line.replace(/^CHAPTER\s*:/i, '').trim(), 10);
          if (!Number.isNaN(parsedCh)) ch = parsedCh;
        } else if (/^Q\s*:/i.test(line)) {
          question = line.replace(/^Q\s*:/i, '').trim();
        } else if (/^(?:ANSWER|ANS|விடை)\s*:/i.test(line)) {
          inlineAnswer = line.replace(/^(?:ANSWER|ANS|விடை)\s*:/i, '').trim();
        } else if (/^(?:EXPLANATION|EXP|விளக்கம்)\s*:/i.test(line)) {
          explanation = line.replace(/^(?:EXPLANATION|EXP|விளக்கம்)\s*:/i, '').trim();
        } else if (/^[அஆஇஈA-Da-d1-4][.)]\s*/.test(line)) {
          options.push(line);
        } else if (question && options.length === 0) {
          question = `${question} ${line}`.trim();
        }
      }

      if (question && options.length >= 2) {
        drafts.push({
          id,
          explicitClass,
          group,
          groupLabel,
          ch,
          question,
          options,
          inlineAnswer,
          explanation,
        });
      }
    });
  } else {
    const lines = mainQuestionText.split('\n');
    let currentClass: number | undefined;
    let currentChapter = 1;
    let currentGroup = 'custom';
    let currentLabel = 'வினா–விடை உரைக் கோப்பு (.txt)';
    let active: RawQuestionDraft | null = null;
    let seq = 0;

    const flushActive = () => {
      if (active && active.question && active.options.length >= 2) {
        drafts.push(active);
      }
      active = null;
    };

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;

      const clsHeader = line.match(/^\[?(?:வகுப்பு|CLASS)\s*(\d+)\]?\s*[-:]?\s*(.*)$/i);
      if (clsHeader) {
        flushActive();
        currentClass = parseInt(clsHeader[1], 10) || 1;
        continue;
      }

      const chHeader = line.match(/^\[?அத்தியாயம்\s*(\d+)\]?\s*[-:]?\s*(.*)$/i);
      if (chHeader) {
        flushActive();
        currentChapter = parseInt(chHeader[1], 10) || 1;
        currentGroup = `ch${currentChapter}`;
        currentLabel = chHeader[2]?.trim() || `அத்தியாயம் ${currentChapter}`;
        continue;
      }

      const qStart = line.match(/^(?:Q\s*)?(\d+)[.)]\s+(.+)$/i);
      if (qStart) {
        flushActive();
        seq += 1;
        const num = qStart[1];
        active = {
          id: currentGroup !== 'custom' ? `${currentGroup}_q${num}` : `q${seq}`,
          explicitClass: currentClass,
          group: currentGroup,
          groupLabel: currentLabel,
          ch: currentChapter,
          question: qStart[2].trim(),
          options: [],
          explanation: '',
        };
        continue;
      }

      if (!active) continue;

      if (/^[அஆஇஈA-Da-d][.)]/.test(line)) {
        const inlineSplits = line
          .split(/(?=[அஆஇஈA-Da-d][.)]\s*)/)
          .map((s) => s.trim())
          .filter(Boolean);
        if (inlineSplits.length > 1) {
          active.options.push(...inlineSplits);
        } else {
          active.options.push(line);
        }
        continue;
      }

      const ansMatch = line.match(/^(?:ANSWER|ANS|விடை)\s*[:=-]\s*(.+)$/i);
      if (ansMatch) {
        active.inlineAnswer = ansMatch[1].trim();
        continue;
      }

      const expMatch = line.match(/^(?:EXPLANATION|EXP|விளக்கம்)\s*[:=-]\s*(.+)$/i);
      if (expMatch) {
        active.explanation = expMatch[1].trim();
        continue;
      }

      if (active.options.length === 0) {
        active.question = `${active.question} ${line}`.trim();
      }
    }
    flushActive();
  }

  let matchedAnswers = 0;
  let unmatchedQuestions = 0;

  const questions: McqQuestion[] = drafts.map((d, idx) => {
    const seqKey = `__seq_${idx + 1}`;
    const qNumMatch = d.id.match(/(\d+)$/);
    const qNum = qNumMatch ? qNumMatch[1] : String(idx + 1);

    const answerFromTxt =
      answerMap.get(d.id.toLowerCase()) ||
      answerMap.get(`q${idx + 1}`) ||
      answerMap.get(String(idx + 1)) ||
      answerMap.get(qNum) ||
      answerMap.get(seqKey);

    let resolvedIndex = 0;
    let resolvedLetter: TamilOptionLetter = 'அ';
    let answerNote: string | undefined;

    if (answerFromTxt) {
      resolvedIndex = Math.min(answerFromTxt.index, d.options.length - 1);
      resolvedLetter = answerFromTxt.letter;
      answerNote = answerFromTxt.note;
      matchedAnswers += 1;
    } else if (d.inlineAnswer) {
      const parsedInline = normalizeOptionLetter(d.inlineAnswer[0] || '');
      if (parsedInline) {
        resolvedIndex = Math.min(parsedInline.index, d.options.length - 1);
        resolvedLetter = parsedInline.letter;
        answerNote = d.inlineAnswer;
        matchedAnswers += 1;
      } else {
        unmatchedQuestions += 1;
      }
    } else {
      unmatchedQuestions += 1;
    }

    const fallbackExplanation =
      d.explanation ||
      (answerNote
        ? `விடைக்குறிப்பு (.txt): ${answerNote}`
        : `சரியான விடை: ${d.options[resolvedIndex] ?? resolvedLetter}`);

    return {
      id: d.id,
      classNum: inferClassNum(d.ch, d.group, d.explicitClass),
      group: d.group,
      groupLabel: d.groupLabel,
      ch: d.ch,
      question: d.question,
      options: d.options,
      answerIndex: resolvedIndex,
      answerLetter: resolvedLetter,
      answerNote,
      explanation: fallbackExplanation,
    };
  });

  return { questions, matchedAnswers, unmatchedQuestions };
}

export function parsePlanetPuzzlesTxt(rawText: string): PlanetPuzzle[] {
  if (!rawText.trim()) return [];
  const blocks = rawText.replace(/\r\n/g, '\n').split(/\[PUZZLE\]/i).slice(1);
  const puzzles: PlanetPuzzle[] = [];

  blocks.forEach((block, idx) => {
    const lines = block
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith('#'));

    let id = `p${idx + 1}`;
    let explicitClass: number | undefined;
    let title = '';
    let subtitle = '';
    let ch = 5;
    let planets: string[] = [];
    let meaning = '';

    for (const line of lines) {
      if (/^ID\s*:/i.test(line)) id = line.replace(/^ID\s*:/i, '').trim();
      else if (/^(?:CLASS|வகுப்பு)\s*:/i.test(line)) {
        const parsedClass = parseInt(line.replace(/^(?:CLASS|வகுப்பு)\s*:/i, '').trim(), 10);
        if (!Number.isNaN(parsedClass)) explicitClass = parsedClass;
      } else if (/^TITLE\s*:/i.test(line)) title = line.replace(/^TITLE\s*:/i, '').trim();
      else if (/^SUBTITLE\s*:/i.test(line)) subtitle = line.replace(/^SUBTITLE\s*:/i, '').trim();
      else if (/^CHAPTER\s*:/i.test(line)) ch = parseInt(line.replace(/^CHAPTER\s*:/i, '').trim(), 10) || 5;
      else if (/^PLANETS\s*:/i.test(line)) {
        planets = line
          .replace(/^PLANETS\s*:/i, '')
          .split(',')
          .map((p) => p.trim())
          .filter(Boolean);
      } else if (/^MEANING\s*:/i.test(line)) {
        meaning = line.replace(/^MEANING\s*:/i, '').trim();
      }
    }

    if (title && planets.length > 0) {
      puzzles.push({
        id,
        classNum: inferClassNum(ch, '', explicitClass),
        title,
        subtitle,
        ch,
        planets,
        meaning,
      });
    }
  });

  return puzzles;
}
