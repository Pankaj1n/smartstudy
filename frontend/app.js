const state = {
  fileName: "",
  chapters: [],
  questions: [],
  selectedChapterId: "all",
  practice: {
    pool: [],
    index: 0,
    selected: null,
    checked: false,
    score: 0,
    attempts: 0,
  },
  mock: {
    active: false,
    pool: [],
    index: 0,
    selected: null,
    checked: false,
    score: 0,
    attempts: 0,
    failed: false,
    focusGraceUntil: 0,
  },
};

const els = {
  pdfInput: document.querySelector("#pdfInput"),
  dropzone: document.querySelector("#dropzone"),
  fileMeta: document.querySelector("#fileMeta"),
  statusText: document.querySelector("#statusText"),
  progressText: document.querySelector("#progressText"),
  progressBar: document.querySelector("#progressBar"),
  generateBtn: document.querySelector("#generateBtn"),
  questionCount: document.querySelector("#questionCount"),
  chapterCount: document.querySelector("#chapterCount"),
  selectedChapterLabel: document.querySelector("#selectedChapterLabel"),
  chapterList: document.querySelector("#chapterList"),
  emptyState: document.querySelector("#emptyState"),
  overviewGrid: document.querySelector("#overviewGrid"),
  chapterSummary: document.querySelector("#chapterSummary"),
  metricChapters: document.querySelector("#metricChapters"),
  metricQuestions: document.querySelector("#metricQuestions"),
  metricPyq: document.querySelector("#metricPyq"),
  metricPractice: document.querySelector("#metricPractice"),
  questionChapterFilter: document.querySelector("#questionChapterFilter"),
  questionTypeFilter: document.querySelector("#questionTypeFilter"),
  questionFeed: document.querySelector("#questionFeed"),
  practiceChapter: document.querySelector("#practiceChapter"),
  practiceChapterPicker: document.querySelector("#practiceChapterPicker"),
  practiceMode: document.querySelector("#practiceMode"),
  practiceModePicker: document.querySelector("#practiceModePicker"),
  startPracticeBtn: document.querySelector("#startPracticeBtn"),
  practiceCard: document.querySelector("#practiceCard"),
  exportBtn: document.querySelector("#exportBtn"),
  resetBtn: document.querySelector("#resetBtn"),
  smartCommand: document.querySelector("#smartCommand"),
  smartSearch: document.querySelector("#smartSearch"),
  jumpSearchBtn: document.querySelector("#jumpSearchBtn"),
  searchWaiting: document.querySelector("#searchWaiting"),
  searchOutput: document.querySelector("#searchOutput"),
  topicChips: document.querySelector("#topicChips"),
  searchResults: document.querySelector("#searchResults"),
  youtubeRecommendations: document.querySelector("#youtubeRecommendations"),
  mediaInsight: document.querySelector("#mediaInsight"),
  unlockBanner: document.querySelector("#unlockBanner"),
  openCommandBtn: document.querySelector("#openCommandBtn"),
  mockUnlockBtn: document.querySelector("#mockUnlockBtn"),
  startMockBtn: document.querySelector("#startMockBtn"),
  mockCard: document.querySelector("#mockCard"),
  notesPad: document.querySelector("#notesPad"),
  saveNotesBtn: document.querySelector("#saveNotesBtn"),
  notesTestBtn: document.querySelector("#notesTestBtn"),
  clearNotesBtn: document.querySelector("#clearNotesBtn"),
  notesStatus: document.querySelector("#notesStatus"),
  handwritingInput: document.querySelector("#handwritingInput"),
  handwritingCanvas: document.querySelector("#handwritingCanvas"),
  recognizeHandwritingBtn: document.querySelector("#recognizeHandwritingBtn"),
  mathInput: document.querySelector("#mathInput"),
  solveMathBtn: document.querySelector("#solveMathBtn"),
  mathResult: document.querySelector("#mathResult"),
  drawEquationBtn: document.querySelector("#drawEquationBtn"),
  equationPageCanvas: document.querySelector("#equationPageCanvas"),
  equationToolButtons: document.querySelectorAll("[data-equation-tool]"),
  equationBrushSize: document.querySelector("#equationBrushSize"),
  equationColorButtons: document.querySelectorAll("[data-equation-color]"),
  equationGridToggle: document.querySelector("#equationGridToggle"),
  equationUndoBtn: document.querySelector("#equationUndoBtn"),
  equationClearPageBtn: document.querySelector("#equationClearPageBtn"),
  equationUseCalcBtn: document.querySelector("#equationUseCalcBtn"),
  equationBackBtn: document.querySelector("#equationBackBtn"),
  equationTextInput: document.querySelector("#equationTextInput"),
  equationSolvePageBtn: document.querySelector("#equationSolvePageBtn"),
  equationPageResult: document.querySelector("#equationPageResult"),
};

const equationPad = {
  strokes: [],
  activeStroke: null,
  tool: "pen",
  color: "#14132c",
  brushSize: 5,
  drawing: false,
};

const typeLabels = {
  mcq: "MCQ",
  match: "Match the Following",
  case: "Case-Based",
  pyq: "PYQ Style",
  map: "Map Based",
  image: "Picture Based",
};

const practiceModes = ["mcq", "case", "pyq", "map", "image"];

const topicSuggestionBanks = [
  {
    keys: ["gandhi", "gandi", "irwin", "irvin", "mahatma", "dandi", "satyagraha"],
    topics: [
      "Gandhi-Irwin Pact",
      "Mahatma Gandhi",
      "Dandi March",
      "Civil Disobedience Movement",
      "Non-Cooperation Movement",
      "Round Table Conference",
      "Salt Satyagraha",
    ],
  },
  {
    keys: ["harappan", "harappa", "mohenjodaro", "indus", "citadel"],
    topics: ["Harappan Civilisation", "Mohenjodaro", "Citadel", "Great Bath", "Seals and Script", "Town Planning"],
  },
  {
    keys: ["kinship", "marriage", "family"],
    topics: ["Kinship and Marriage", "Patriliny", "Gotra Rules", "Mahabharata Families", "Endogamy", "Exogamy"],
  },
  {
    keys: ["empire", "king", "kingship", "ashoka", "maurya"],
    topics: ["Mauryan Empire", "Ashoka", "Kingship", "Prashastis", "Dhamma", "Early Empires"],
  },
];

const stopWords = new Set([
  "about",
  "after",
  "again",
  "also",
  "although",
  "among",
  "because",
  "before",
  "being",
  "between",
  "chapter",
  "could",
  "during",
  "example",
  "first",
  "following",
  "from",
  "have",
  "however",
  "into",
  "many",
  "more",
  "most",
  "other",
  "over",
  "should",
  "some",
  "such",
  "than",
  "that",
  "their",
  "there",
  "these",
  "they",
  "this",
  "through",
  "under",
  "using",
  "were",
  "when",
  "where",
  "which",
  "while",
  "with",
  "would",
]);

document.addEventListener("DOMContentLoaded", () => {
  refreshIcons();
  wireEvents();
  hydrateFilters();
  loadNotes();
  setupHandwritingCanvas();
  setupEquationCanvas();
});

function wireEvents() {
  els.pdfInput.addEventListener("change", (event) => {
    const [file] = event.target.files;
    if (file) void handleFile(file);
  });

  ["dragenter", "dragover"].forEach((eventName) => {
    els.dropzone.addEventListener(eventName, (event) => {
      event.preventDefault();
      els.dropzone.classList.add("dragging");
    });
  });

  ["dragleave", "drop"].forEach((eventName) => {
    els.dropzone.addEventListener(eventName, (event) => {
      event.preventDefault();
      els.dropzone.classList.remove("dragging");
    });
  });

  els.dropzone.addEventListener("drop", (event) => {
    const [file] = event.dataTransfer.files;
    if (file) void handleFile(file);
  });

  els.generateBtn.addEventListener("click", generateAllQuestions);
  els.questionChapterFilter.addEventListener("change", renderQuestionFeed);
  els.questionTypeFilter.addEventListener("change", renderQuestionFeed);
  els.practiceChapter.addEventListener("change", updatePracticeAvailability);
  els.practiceMode.addEventListener("change", updatePracticeAvailability);
  els.practiceChapterPicker.addEventListener("click", (event) => {
    const button = event.target.closest("[data-practice-chapter]");
    if (!button) return;
    els.practiceChapter.value = button.dataset.practiceChapter;
    renderPracticePickers();
    updatePracticeAvailability();
  });
  els.practiceModePicker.addEventListener("click", (event) => {
    const button = event.target.closest("[data-practice-mode]");
    if (!button || button.disabled) return;
    els.practiceMode.value = button.dataset.practiceMode;
    renderPracticePickers();
    updatePracticeAvailability();
  });
  els.startPracticeBtn.addEventListener("click", startPractice);
  els.exportBtn.addEventListener("click", exportQuestions);
  els.resetBtn.addEventListener("click", resetWorkspace);
  els.jumpSearchBtn.addEventListener("click", renderSmartSearch);
  els.smartSearch.addEventListener("keydown", (event) => {
    if (event.key === "Enter") renderSmartSearch();
  });
  els.smartSearch.addEventListener("input", () => {
    if (els.smartSearch.value.trim().length > 2) renderSmartSearch();
  });
  els.topicChips.addEventListener("click", (event) => {
    const chip = event.target.closest("[data-topic]");
    if (!chip) return;
    els.smartSearch.value = chip.dataset.topic;
    renderSmartSearch();
  });
  els.searchResults.addEventListener("click", (event) => {
    const topicButton = event.target.closest("[data-topic]");
    if (topicButton) {
      els.smartSearch.value = topicButton.dataset.topic;
      renderSmartSearch();
      return;
    }
    const jumpButton = event.target.closest("[data-jump-chapter]");
    if (!jumpButton) return;
    state.selectedChapterId = jumpButton.dataset.jumpChapter;
    els.questionChapterFilter.value = state.selectedChapterId;
    renderAll();
    switchView("questions");
  });
  els.openCommandBtn.addEventListener("click", () => scrollToCommand());
  els.mockUnlockBtn.addEventListener("click", () => switchView("mock"));
  els.startMockBtn.addEventListener("click", startMockTest);
  els.saveNotesBtn.addEventListener("click", saveNotes);
  els.notesTestBtn.addEventListener("click", createTestFromNotes);
  els.clearNotesBtn.addEventListener("click", clearNotes);
  els.handwritingInput.addEventListener("change", previewHandwritingImage);
  els.recognizeHandwritingBtn.addEventListener("click", recognizeHandwriting);
  els.solveMathBtn.addEventListener("click", solveMathExpression);
  els.drawEquationBtn.addEventListener("click", openEquationPad);
  els.equationBackBtn.addEventListener("click", () => switchView("notes"));
  els.equationUseCalcBtn.addEventListener("click", useEquationInCalculator);
  els.equationSolvePageBtn.addEventListener("click", solveEquationPadExpression);
  els.equationTextInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") solveEquationPadExpression();
  });
  els.equationUndoBtn.addEventListener("click", undoEquationStroke);
  els.equationClearPageBtn.addEventListener("click", clearEquationPage);
  els.equationBrushSize.addEventListener("input", updateEquationBrushSize);
  els.equationGridToggle.addEventListener("change", paintEquationCanvas);
  els.equationToolButtons.forEach((button) => {
    button.addEventListener("click", () => selectEquationTool(button.dataset.equationTool));
  });
  els.equationColorButtons.forEach((button) => {
    button.addEventListener("click", () => selectEquationColor(button.dataset.equationColor));
  });
  els.mathInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") solveMathExpression();
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) failMockTest("Tab switch detected");
  });

  document.querySelectorAll(".tab").forEach((button) => {
    button.addEventListener("click", () => switchView(button.dataset.view));
  });
}

async function handleFile(file) {
  if (file.type !== "application/pdf") {
    showToast("Please upload a PDF file.");
    return;
  }

  resetGeneratedState();
  state.fileName = file.name;
  els.fileMeta.textContent = file.name;
  setProgress(2, "Loading PDF");
  setBusy(true);

  try {
    const formData = new FormData();

formData.append("pdf", file);

const response = await fetch(
  "http://localhost:3000/api/upload",
  {
    method: "POST",
    body: formData,
  }
);

const data = await response.json();
const textByPage = [
  {
    pageNumber: 1,
    text: data.text || "",
  },
];

    setProgress(82, "Finding chapters");
    state.chapters = data.aiChapters?.length
      ? buildChaptersFromAiTitles(data.aiChapters, data.text || "")
      : splitIntoChapters(textByPage);

    if (!state.chapters.length) state.chapters = buildDemoChapters(file);
    state.selectedChapterId = state.chapters[0]?.id ?? "all";
    ensureStarterQuestions();
    setProgress(100, "PDF ready");
    renderAll();
    unlockSmartSurfaces();
    els.generateBtn.disabled = state.chapters.length === 0;
    showToast(`${state.chapters.length} chapters found. Mock test unlocked.`);
  } catch (error) {
    console.warn(error);
    state.chapters = buildDemoChapters(file);
    state.selectedChapterId = state.chapters[0]?.id ?? "all";
    ensureStarterQuestions();
    setProgress(100, "Frontend preview ready");
    renderAll();
    unlockSmartSurfaces();
    els.generateBtn.disabled = false;
    showToast("Frontend preview loaded. Mock test unlocked.");
  } finally {
    setBusy(false);
  }
}

function ensureStarterQuestions() {
  if (state.questions.length || !state.chapters.length) return;
  const starter = [];
  state.chapters.forEach((chapter, chapterIndex) => {
    starter.push(...generateMcqs(chapter, 2, chapterIndex));
    starter.push(...generateCaseQuestions(chapter, 1, chapterIndex));
    starter.push(...generateMapQuestions(chapter, 1, chapterIndex));
    starter.push(...generateImageQuestions(chapter, 1, chapterIndex));
  });
  state.questions = starter.filter(Boolean).map((question, index) => ({
    ...question,
    id: `starter-q-${index + 1}`,
  }));
}

async function extractPdfText(file) {
  const pdfjsLib = await import("https://unpkg.com/pdfjs-dist@4.7.76/build/pdf.mjs");
  pdfjsLib.GlobalWorkerOptions.workerSrc =
    "https://unpkg.com/pdfjs-dist@4.7.76/build/pdf.worker.mjs";

  const buffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
  const pages = [];

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const content = await page.getTextContent();
    const text = textItemsToLines(content.items);
    pages.push({ pageNumber, text: normalizePageText(text) });
    setProgress(
      Math.round(8 + (pageNumber / pdf.numPages) * 70),
      `Reading page ${pageNumber} of ${pdf.numPages}`,
    );
  }

  return pages;
}

function textItemsToLines(items) {
  const rows = [];
  items.forEach((item) => {
    const y = Math.round(item.transform?.[5] ?? 0);
    const x = item.transform?.[4] ?? 0;
    const row = rows.find((entry) => Math.abs(entry.y - y) <= 3);
    if (row) {
      row.items.push({ x, text: item.str });
    } else {
      rows.push({ y, items: [{ x, text: item.str }] });
    }
  });

  return rows
    .sort((a, b) => b.y - a.y)
    .map((row) =>
      row.items
        .sort((a, b) => a.x - b.x)
        .map((item) => item.text)
        .join(" "),
    )
    .join("\n");
}

function splitIntoChapters(pages) {
  const fullText = pages.map((page) => `\n[Page ${page.pageNumber}]\n${page.text}`).join("\n");
  const headingPattern =
    /(?:^|\n)\s*((?:chapter|unit|lesson|module)\s+\d+[^\n]{0,80}|(?:\d{1,2}\.\s+)[A-Z][^\n]{5,80})/gi;
  const matches = [...fullText.matchAll(headingPattern)]
    .map((match) => ({ title: titleCase(match[1].trim()), index: match.index ?? 0 }))
    .filter((match, index, all) => index === 0 || match.index - all[index - 1].index > 700);

  if (matches.length >= 2) {
    return matches
      .map((match, index) => {
        const next = matches[index + 1]?.index ?? fullText.length;
        const text = cleanText(fullText.slice(match.index, next));
        return buildChapter(match.title, text, index);
      })
      .filter((chapter) => chapter.text.length > 350);
  }

  const pagesPerChapter = Math.max(3, Math.ceil(pages.length / Math.min(8, Math.max(1, pages.length))));
  const chunks = [];
  for (let index = 0; index < pages.length; index += pagesPerChapter) {
    const segment = pages.slice(index, index + pagesPerChapter);
    const text = cleanText(segment.map((page) => page.text).join(" "));
    if (text.length > 220) {
      chunks.push(
        buildChapter(
          `Chapter ${chunks.length + 1}: Pages ${segment[0].pageNumber}-${segment.at(-1).pageNumber}`,
          text,
          chunks.length,
        ),
      );
    }
  }

  if (chunks.length) return chunks;
  const text = cleanText(pages.map((page) => page.text).join(" "));
  return text ? [buildChapter("Chapter 1: Uploaded Notes", text, 0)] : [];
}

function buildChapter(title, text, index) {
  const sentences = getSentences(text);
  const terms = extractTerms(text, 24);
  return {
    id: `chapter-${index + 1}`,
    title: title.replace(/\s+/g, " "),
    text,
    pageHint: findPageHint(text),
    sentences,
    terms,
    summary: summarizeChapter(sentences, terms),
  };
}

function buildChaptersFromAiTitles(aiChapters, fullText) {
  const titles = aiChapters
    .map((chapter) => (typeof chapter === "string" ? chapter : chapter.chapter || chapter.title || "Untitled Chapter"))
    .map((title) => title.replace(/\s+/g, " ").trim())
    .filter(Boolean);

  if (!titles.length) return [];

  const cleanFullText = cleanText(fullText || "");
  const fallbackSize = cleanFullText ? Math.ceil(cleanFullText.length / titles.length) : 0;

  return titles.map((title, index) => {
    const currentIndex = findChapterTitleIndex(cleanFullText, title);
    const nextIndex = titles
      .slice(index + 1)
      .map((nextTitle) => findChapterTitleIndex(cleanFullText, nextTitle))
      .find((position) => position > currentIndex);
    const fallbackStart = fallbackSize * index;
    const fallbackEnd = fallbackSize * (index + 1);
    const text =
      currentIndex >= 0
        ? cleanFullText.slice(currentIndex, nextIndex > currentIndex ? nextIndex : undefined)
        : cleanFullText.slice(fallbackStart, fallbackEnd);

    return buildChapter(title, text || title, index);
  });
}

function findChapterTitleIndex(text, title) {
  if (!text || !title) return -1;
  const normalizedText = text.toLowerCase();
  const normalizedTitle = title.toLowerCase();
  return normalizedText.indexOf(normalizedTitle);
}

function buildDemoChapters(file) {
  const baseName = file.name.replace(/\.pdf$/i, "") || "Uploaded PDF";
  const sampleText = [
    {
      title: "Chapter 1: Learning Map",
      text: `${baseName} opens with a Learning Map that introduces the purpose of the chapter, the key vocabulary, and the expected exam pattern. Students identify Core Concepts, Supporting Details, and Frequently Asked Applications before moving into practice. The chapter explains how definitions connect with examples and why revision should be organized around outcomes. Important areas include Concept Recall, Explanation Writing, and Objective Practice for quick assessment.`,
    },
    {
      title: "Chapter 2: Key Concepts",
      text: `Key Concepts are presented through short notes, examples, and comparison points. The chapter highlights Important Terms, Conceptual Relationships, Cause and Effect, and Application Based Questions. Learners are expected to recognize the main idea, match related terms, and choose the most accurate option in MCQ practice. The exam focus is on accuracy, speed, and clear reasoning.`,
    },
    {
      title: "Chapter 3: Case Practice",
      text: `Case Practice uses a situation to test understanding rather than memory alone. A student reads a short passage, identifies the relevant principle, and connects it with the chapter objective. The case may include Problem Context, Evidence, Decision Making, and Inference. Good answers explain the connection between the case and the main concept using concise language.`,
    },
    {
      title: "Chapter 4: PYQ Pattern",
      text: `Previous Year Questions usually repeat important themes in new wording. The PYQ Pattern includes direct questions, short explanations, comparison questions, and application based prompts. Students should note Recurring Topics, Marks Distribution, Command Words, and Expected Answer Structure. Practice improves when each answer is checked against the exact demand of the question.`,
    },
  ];

  return sampleText.map((chapter, index) => buildChapter(chapter.title, chapter.text, index));
}

async function generateAllQuestions() {
  if (!state.chapters.length) return;

  const selectedTypes = [...document.querySelectorAll(".typeToggle:checked")].map((input) => input.value);
  if (!selectedTypes.length) {
    showToast("Select at least one question type.");
    return;
  }

  const count = clamp(Number(els.questionCount.value) || 6, 3, 12);
  const questionsPerType = Math.max(1, Math.ceil(count / selectedTypes.length));
  const questions = [];

  setBusy(true);
  setProgress(6, "Generating AI questions");

  try {
    for (const [chapterIndex, chapter] of state.chapters.entries()) {
      const progress = Math.round(8 + (chapterIndex / state.chapters.length) * 82);
      setProgress(progress, `AI writing ${chapter.title}`);

      for (const type of selectedTypes) {
        const aiQuestions = await fetchAiQuestions(chapter, type, questionsPerType);
        if (!aiQuestions.length) throw new Error(`AI returned no ${typeLabels[type]} questions for ${chapter.title}`);
        questions.push(...aiQuestions);
      }
    }
  } catch (error) {
    console.warn("AI question generation failed:", error);
    setProgress(0, "AI generator failed");
    showToast(formatAiErrorMessage(error));
    return;
  } finally {
    setBusy(false);
  }

  state.questions = questions.filter(Boolean).map((question, index) => ({
    ...question,
    id: `q-${index + 1}`,
  }));
  setProgress(100, "Questions ready");
  renderAll();
  switchView("questions");
  renderSmartSearch();
  showToast(`${state.questions.length} AI questions generated.`);
}

async function fetchAiQuestions(chapter, type, count) {
  const response = await fetch("http://localhost:3000/api/questions/generate", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      chapter,
      type,
      count,
    }),
  });

  if (!response.ok) {
    let message = `Question API failed: ${response.status}`;
    try {
      const errorData = await response.json();
      message = errorData.error || message;
    } catch {
      // Keep the HTTP status message when the response is not JSON.
    }
    throw new Error(message);
  }

  const data = await response.json();
  const parsedQuestions = Array.isArray(data)
    ? data
    : typeof data.questions === "string"
      ? JSON.parse(data.questions)
      : data.questions;

  if (!Array.isArray(parsedQuestions)) throw new Error("AI returned an invalid question list");

  return parsedQuestions.map((question, index) => normalizeAiQuestion(question, chapter, type, index)).filter(Boolean);
}

function normalizeAiQuestion(question, chapter, requestedType, index) {
  const type = question?.type || requestedType;
  const prompt = question?.prompt || question?.question || "";

  if (type === "match") return normalizeAiMatch(question, chapter, prompt);
  if (type === "case") return normalizeAiCase(question, chapter, prompt);
  if (type === "pyq") return normalizeAiPyq(question, chapter, prompt, index);
  if (type === "map" || type === "image") return normalizeAiVisualQuestion(question, chapter, prompt, type);
  return normalizeAiMcq(question, chapter, prompt);
}

function normalizeAiMcq(question, chapter, prompt) {
  const normalizedOptions = normalizeAiOptions(question.options, question.answer);
  if (!prompt || !normalizedOptions) return null;

  return {
    type: "mcq",
    chapterId: chapter.id,
    chapterTitle: chapter.title,
    prompt,
    options: normalizedOptions.options,
    answer: normalizedOptions.answer,
    explanation: question.explanation || "Generated from the uploaded chapter.",
    marks: 1,
  };
}

function normalizeAiMatch(question, chapter, prompt) {
  const pairs = (question.pairs || question.matches || [])
    .map((pair) => ({
      left: String(pair.left || pair.term || "").trim(),
      right: String(pair.right || pair.match || pair.definition || "").trim(),
    }))
    .filter((pair) => pair.left && pair.right);

  if (!prompt || pairs.length < 2) return null;

  return {
    type: "match",
    chapterId: chapter.id,
    chapterTitle: chapter.title,
    prompt,
    pairs,
    shuffledRights: shuffle(pairs.map((pair) => pair.right)),
    marks: 2,
  };
}

function normalizeAiCase(question, chapter, prompt) {
  const subQuestions = (question.subQuestions || question.subquestions || question.questions || [])
    .map((item) => {
      const subPrompt = item.prompt || item.question || "";
      const normalizedOptions = Array.isArray(item.options) ? normalizeAiOptions(item.options, item.answer) : null;
      const answer = normalizedOptions?.answer || String(item.answer || "").trim();

      if (!subPrompt || !answer) return null;

      return {
        prompt: subPrompt,
        options: normalizedOptions?.options,
        answer,
      };
    })
    .filter(Boolean);

  if (!prompt || !question.caseText || !subQuestions.length) return null;

  return {
    type: "case",
    chapterId: chapter.id,
    chapterTitle: chapter.title,
    prompt,
    caseText: question.caseText,
    subQuestions,
    marks: 4,
  };
}

function normalizeAiPyq(question, chapter, prompt, index) {
  const answer = String(question.answer || question.expectedAnswer || "").trim();
  if (!prompt || !answer) return null;

  return {
    type: "pyq",
    chapterId: chapter.id,
    chapterTitle: chapter.title,
    prompt,
    answer,
    year: question.year || `AI Practice ${index + 1}`,
    marks: Number(question.marks) || 3,
  };
}

function normalizeAiVisualQuestion(question, chapter, prompt, type) {
  const normalizedOptions = normalizeAiOptions(question.options, question.answer);
  if (!prompt || !normalizedOptions) return null;

  return {
    type,
    chapterId: chapter.id,
    chapterTitle: chapter.title,
    prompt,
    visual: {
      kind: type === "map" ? "map" : "image",
      title: question.visualTitle || `${chapter.title} ${type} prompt`,
      labels: [normalizedOptions.answer, ...normalizedOptions.options.map((option) => option.text)].slice(0, 4),
    },
    options: normalizedOptions.options,
    answer: normalizedOptions.answer,
    explanation: question.explanation || "Generated from the uploaded chapter.",
    marks: 2,
  };
}

function normalizeAiOptions(options, answer) {
  if (!Array.isArray(options)) return null;

  const optionTexts = options.map((option) => String(option).trim()).filter(Boolean);
  if (optionTexts.length < 2) return null;

  const answerText = resolveAiAnswer(answer, optionTexts);
  if (!answerText) return null;

  return {
    answer: answerText,
    options: optionTexts.map((text) => ({
      text,
      correct: text === answerText,
    })),
  };
}

function resolveAiAnswer(answer, options) {
  const raw = String(answer ?? "").trim();
  const letterIndex = /^[A-D]$/i.test(raw) ? raw.toUpperCase().charCodeAt(0) - 65 : -1;
  if (letterIndex >= 0 && options[letterIndex]) return options[letterIndex];
  return options.find((option) => option.toLowerCase() === raw.toLowerCase()) ?? "";
}

function formatAiErrorMessage(error) {
  const message = String(error?.message || "");
  if (/quota|billing|rate/i.test(message)) {
    return "Gemini quota is exhausted. Add billing/quota or use another API key.";
  }
  if (/failed to fetch|network/i.test(message)) {
    return "AI backend is not reachable. Start the backend server first.";
  }
  return message || "AI questions failed. Check the backend and Gemini API key.";
}



function generateMcqs(chapter, count, chapterIndex) {
 const terms = (chapter.terms || []).length >= 4
  ? chapter.terms
  : extractFallbackTerms(chapter.text || "");
  const sentences = (chapter.sentences || []).filter(
  (sentence) => sentence.length > 40
);

const mcqs = [];         

  terms.slice(0, count).forEach((term, index) => {
    const source =
      sentences.find((sentence) => sentence.toLowerCase().includes(term.toLowerCase())) ??
      sentences[(index + chapterIndex) % sentences.length] ??
      chapter.summary;
    const answer = term;
    const distractors = shuffle(
      terms.filter((candidate) => candidate.toLowerCase() !== answer.toLowerCase()).slice(0, 12),
    ).slice(0, 3);

    while (distractors.length < 3) {
      distractors.push(genericDistractor(distractors.length));
    }

    mcqs.push({
      type: "mcq",
      chapterId: chapter.id,
      chapterTitle: chapter.title,
      prompt: buildMcqPrompt(source, answer, index),
      options: shuffle([answer, ...distractors]).map((text) => ({ text, correct: text === answer })),
      answer,
      explanation: trimSentence(source),
      marks: 1,
    });
  });

  return mcqs;
}
 
function generateMatchSet(chapter, chapterIndex) {
  const terms = chapter.terms.length >= 4 ? chapter.terms.slice(0, 5) : extractFallbackTerms(chapter).slice(0, 5);
  const pairs = terms.map((term, index) => {
    const sentence =
      chapter.sentences.find((item) => item.toLowerCase().includes(term.toLowerCase())) ??
      chapter.sentences[(index + chapterIndex) % chapter.sentences.length] ??
      chapter.summary;
    return {
      left: term,
      right: definitionFromSentence(sentence, term),
    };
  });

  return {
    type: "match",
    chapterId: chapter.id,
    chapterTitle: chapter.title,
    prompt: "Match the following terms with the most suitable description.",
    pairs,
    shuffledRights: shuffle(pairs.map((pair) => pair.right)),
    marks: pairs.length,
  };
}

function generateCaseQuestions(chapter, count, chapterIndex) {
  const questions = [];
  const terms = chapter.terms.length ? chapter.terms : extractFallbackTerms(chapter);
  const anchor = terms[0] ?? "the main concept";
  const support = terms[1] ?? "the supporting idea";
 const sentences = (chapter.sentences || []).filter(
  (sentence) => sentence.length
);

  for (let index = 0; index < count; index += 1) {
    const source =
      sentences[(index * 2 + chapterIndex) % sentences.length] ??
      chapter.summary ??
      (terms || []).slice(0, count)
    const answer = terms[(index + 2) % terms.length] ?? anchor;
    const distractors = shuffle(terms.filter((term) => term !== answer)).slice(0, 3);
    while (distractors.length < 3) distractors.push(genericDistractor(distractors.length));

    questions.push({
      type: "case",
      chapterId: chapter.id,
      chapterTitle: chapter.title,
      prompt: `A student is revising ${chapter.title} and has to connect ${anchor} with ${support}. Read the situation and answer the question.`,
      caseText: trimSentence(source, 420),
      subQuestions: [
        {
          prompt: `Which concept is most directly linked with this situation?`,
          options: shuffle([answer, ...distractors]).map((text) => ({ text, correct: text === answer })),
          answer,
        },
        {
          prompt: `State one reason this case matters in ${chapter.title}.`,
          answer: definitionFromSentence(source, answer),
        },
      ],
      options: shuffle([answer, ...distractors]).map((text) => ({ text, correct: text === answer })),
      answer,
      explanation: trimSentence(source),
      marks: 4,
    });
  }

  return questions;
}

function generatePyqQuestions(chapter, count, chapterIndex) {
  const terms = chapter.terms.length ? chapter.terms : extractFallbackTerms(chapter);
  const years = [2025, 2024, 2023, 2022, 2021];
  const stems = [
    "Explain the significance of",
    "Differentiate the role of",
    "Why is",
    "Describe how",
    "Analyze the importance of",
  ];

  return Array.from({ length: count }, (_, index) => {
    const term = terms[(index + chapterIndex) % terms.length] ?? "the central idea";
    const related = terms[(index + chapterIndex + 1) % terms.length] ?? chapter.title;
    const source =
      chapter.sentences.find((sentence) => sentence.toLowerCase().includes(term.toLowerCase())) ??
      chapter.sentences[index % chapter.sentences.length] ??
      chapter.summary;

    return {
      type: "pyq",
      chapterId: chapter.id,
      chapterTitle: chapter.title,
      prompt: `${stems[index % stems.length]} ${term} in relation to ${related}.`,
      answer: trimSentence(source, 360),
      year: years[(index + chapterIndex) % years.length],
      marks: index % 2 === 0 ? 3 : 5,
    };
  });
}

function generateMapQuestions(chapter, count, chapterIndex) {
  const terms = chapter.terms.length ? chapter.terms : extractFallbackTerms(chapter);
  const regions = ["Northern Zone", "River Belt", "Coastal Area", "Plateau Region"];

  return Array.from({ length: count }, (_, index) => {
    const answer = terms[(index + chapterIndex) % terms.length] ?? regions[index % regions.length];
    const distractors = shuffle([...regions, ...terms].filter((item) => item !== answer)).slice(0, 3);
    while (distractors.length < 3) distractors.push(genericDistractor(distractors.length));
    const visual = {
      kind: "map",
      title: `${chapter.title} map scan`,
      labels: [answer, ...(terms.slice(0, 3).length ? terms.slice(0, 3) : regions)].slice(0, 4),
    };

    return {
      type: "map",
      chapterId: chapter.id,
      chapterTitle: chapter.title,
      prompt: `Study the highlighted map region and choose the label most connected with ${chapter.title}.`,
      visual,
      options: shuffle([answer, ...distractors]).map((text) => ({ text, correct: text === answer })),
      answer,
      explanation: `${answer} is the strongest map label linked with this chapter section.`,
      marks: 2,
    };
  });
}

function generateImageQuestions(chapter, count, chapterIndex) {
  const terms = chapter.terms.length ? chapter.terms : extractFallbackTerms(chapter);
  const labels = ["Diagram Label", "Process Step", "Source Image", "Observation Point"];

  return Array.from({ length: count }, (_, index) => {
    const answer = terms[(index + 1 + chapterIndex) % terms.length] ?? labels[index % labels.length];
    const distractors = shuffle([...labels, ...terms].filter((item) => item !== answer)).slice(0, 3);
    while (distractors.length < 3) distractors.push(genericDistractor(distractors.length));
    const visual = {
      kind: "image",
      title: `${chapter.title} picture prompt`,
      labels: [answer, "A", "B", "C"],
    };

    return {
      type: "image",
      chapterId: chapter.id,
      chapterTitle: chapter.title,
      prompt: "Look at this generated picture prompt. Which option correctly identifies the highlighted part?",
      visual,
      options: shuffle([answer, ...distractors]).map((text) => ({ text, correct: text === answer })),
      answer,
      explanation: `${answer} is the correct visual cue for this picture-based question.`,
      marks: 2,
    };
  });
}

function renderAll() {
  renderChapters();
  hydrateFilters();
  renderOverview();
  renderQuestionFeed();
  renderMediaInsight();
  renderMockLanding();
  updatePracticeAvailability();
  els.exportBtn.disabled = state.questions.length === 0;
  els.startMockBtn.disabled = !state.questions.some((question) => question.options);
}

function renderChapters() {
  els.chapterCount.textContent = `${state.chapters.length} chapter${state.chapters.length === 1 ? "" : "s"}`;
  const selected = getSelectedChapter();
  els.selectedChapterLabel.textContent = selected?.title ?? "All";
  els.chapterList.innerHTML = "";

  if (!state.chapters.length) {
    els.chapterList.innerHTML = `<div class="pill">No chapters yet</div>`;
    return;
  }

  state.chapters.forEach((chapter, index) => {
    const button = document.createElement("button");
    button.className = `chapter-button ${chapter.id === state.selectedChapterId ? "active" : ""}`;
    button.type = "button";
    button.innerHTML = `
      <strong>${escapeHtml(chapter.title)}</strong>
      <span>${chapter.terms.length} terms</span>
    `;
    button.addEventListener("click", () => {
      state.selectedChapterId = chapter.id;
      els.questionChapterFilter.value = chapter.id;
      els.practiceChapter.value = chapter.id;
      renderAll();
      if (index >= 0) switchView("overview");
    });
    els.chapterList.appendChild(button);
  });
}

function hydrateFilters() {
  const chapterOptions = [
    `<option value="all">All chapters</option>`,
    ...state.chapters.map((chapter) => `<option value="${chapter.id}">${escapeHtml(chapter.title)}</option>`),
  ].join("");
  const practiceOptions = state.chapters
    .map((chapter) => `<option value="${chapter.id}">${escapeHtml(chapter.title)}</option>`)
    .join("");

  const currentQuestionValue = els.questionChapterFilter.value || "all";
  const currentPracticeValue = els.practiceChapter.value || state.chapters[0]?.id || "";
  els.questionChapterFilter.innerHTML = chapterOptions;
  els.practiceChapter.innerHTML = practiceOptions;
  els.questionChapterFilter.value = state.chapters.some((chapter) => chapter.id === currentQuestionValue)
    ? currentQuestionValue
    : "all";
  els.practiceChapter.value = state.chapters.some((chapter) => chapter.id === currentPracticeValue)
    ? currentPracticeValue
    : state.chapters[0]?.id || "";
  renderPracticePickers();
}

function renderPracticePickers() {
  if (!els.practiceChapterPicker || !els.practiceModePicker) return;

  const selectedChapterId = els.practiceChapter.value || state.chapters[0]?.id || "";
  const selectedMode = els.practiceMode.value || "mcq";

  els.practiceChapterPicker.innerHTML = state.chapters.length
    ? state.chapters
        .map((chapter) => {
          const readyCount = state.questions.filter((question) => question.chapterId === chapter.id && question.options).length;
          const active = chapter.id === selectedChapterId;
          return `
            <button class="picker-option ${active ? "active" : ""}" type="button" data-practice-chapter="${escapeHtml(chapter.id)}" role="option" aria-selected="${active}">
              <span>${escapeHtml(chapter.title)}</span>
              <small>${readyCount} question${readyCount === 1 ? "" : "s"}</small>
            </button>
          `;
        })
        .join("")
    : `<div class="picker-empty">Upload a PDF first</div>`;

  els.practiceModePicker.innerHTML = practiceModes
    .map((mode) => {
      const readyCount = state.questions.filter(
        (question) => question.chapterId === selectedChapterId && question.type === mode && question.options,
      ).length;
      const active = mode === selectedMode;
      return `
        <button class="mode-option ${active ? "active" : ""}" type="button" data-practice-mode="${mode}" role="option" aria-selected="${active}" ${readyCount ? "" : "disabled"}>
          <span>${escapeHtml(typeLabels[mode])}</span>
          <small>${readyCount}</small>
        </button>
      `;
    })
    .join("");
}

function renderOverview() {
  const hasChapters = state.chapters.length > 0;
  els.emptyState.classList.toggle("hidden", hasChapters);
  els.overviewGrid.classList.toggle("hidden", !hasChapters);
  els.chapterSummary.classList.toggle("hidden", !hasChapters);
  els.unlockBanner.classList.toggle("hidden", !hasChapters);

  els.metricChapters.textContent = state.chapters.length;
  els.metricQuestions.textContent = state.questions.length;
  els.metricPyq.textContent = state.questions.filter((question) => question.type === "pyq").length;
  const accuracy = state.practice.attempts
    ? Math.round((state.practice.score / state.practice.attempts) * 100)
    : 0;
  els.metricPractice.textContent = `${accuracy}%`;

  els.chapterSummary.innerHTML = state.chapters
    .map((chapter) => {
      const chapterQuestions = state.questions.filter((question) => question.chapterId === chapter.id);
      return `
        <article class="chapter-summary-item">
          <h3>${escapeHtml(chapter.title)}</h3>
          <p>${escapeHtml(chapter.summary)}</p>
          <div class="summary-stats">
            <span class="pill">${(chapter.sentences || []).length} notes</span>
            <span class="pill">${(chapter.terms || []).length}terms</span>
            <span class="pill">${chapterQuestions.length} questions</span>
            ${chapter.pageHint ? `<span class="pill">${escapeHtml(chapter.pageHint)}</span>` : ""}
          </div>
        </article>
      `;
    })
    .join("");
}

function renderQuestionFeed() {
  const chapterId = els.questionChapterFilter.value || "all";
  const type = els.questionTypeFilter.value || "all";
  const questions = state.questions.filter((question) => {
    const chapterMatch = chapterId === "all" || question.chapterId === chapterId;
    const typeMatch = type === "all" || question.type === type;
    return chapterMatch && typeMatch;
  });

  if (!state.questions.length) {
    els.questionFeed.innerHTML = `<section class="empty-state"><h2>No questions generated</h2><p>Upload a PDF and run the generator.</p></section>`;
    return;
  }

  if (!questions.length) {
    els.questionFeed.innerHTML = `<section class="empty-state"><h2>No matching questions</h2><p>Change the filters to view another set.</p></section>`;
    return;
  }

  els.questionFeed.innerHTML = questions.map(renderQuestionCard).join("");
  refreshIcons();
}

function renderQuestionCard(question, index) {
  const meta = `
    <div class="question-topline">
      <span class="question-type"><i data-lucide="${iconForType(question.type)}"></i>${typeLabels[question.type]}</span>
      <div class="question-meta">
        <span class="pill">${escapeHtml(question.chapterTitle)}</span>
        ${question.year ? `<span class="pill">${question.year}</span>` : ""}
        <span class="pill">${question.marks} mark${question.marks === 1 ? "" : "s"}</span>
      </div>
    </div>
  `;

  if (question.type === "match") {
    return `
      <article class="question-card">
        ${meta}
        <h3>${index + 1}. ${escapeHtml(question.prompt)}</h3>
        <ul class="match-list">
          ${question.pairs
            .map(
              (pair, pairIndex) => `
                <li class="match-row">
                  <strong>${pairIndex + 1}. ${escapeHtml(pair.left)}</strong>
                  <span>${String.fromCharCode(65 + pairIndex)}. ${escapeHtml(question.shuffledRights[pairIndex])}</span>
                </li>
              `,
            )
            .join("")}
        </ul>
        <p class="answer-line"><strong>Answer:</strong> ${question.pairs
          .map((pair) => `${escapeHtml(pair.left)} - ${escapeHtml(pair.right)}`)
          .join("; ")}</p>
      </article>
    `;
  }

  if (question.type === "case") {
    return `
      <article class="question-card">
        ${meta}
        <h3>${index + 1}. ${escapeHtml(question.prompt)}</h3>
        <div class="case-box">${escapeHtml(question.caseText)}</div>
        <ol class="case-subquestions">
          ${question.subQuestions
            .map(
              (item) => `
                <li class="case-subquestion">
                  <strong>${escapeHtml(item.prompt)}</strong>
                  ${item.options ? renderOptions(item.options) : `<p class="answer-line">${escapeHtml(item.answer)}</p>`}
                </li>
              `,
            )
            .join("")}
        </ol>
      </article>
    `;
  }

  if (question.type === "pyq") {
    return `
      <article class="question-card">
        ${meta}
        <h3>${index + 1}. ${escapeHtml(question.prompt)}</h3>
        <p class="answer-line"><strong>Expected answer:</strong> ${escapeHtml(question.answer)}</p>
      </article>
    `;
  }

  if (question.type === "map" || question.type === "image") {
    return `
      <article class="question-card visual-question-card">
        ${meta}
        <h3>${index + 1}. ${escapeHtml(question.prompt)}</h3>
        ${renderQuestionVisual(question)}
        ${renderOptions(question.options)}
        <p class="answer-line"><strong>Why:</strong> ${escapeHtml(question.explanation)}</p>
      </article>
    `;
  }

  return `
    <article class="question-card">
      ${meta}
      <h3>${index + 1}. ${escapeHtml(question.prompt)}</h3>
      ${renderOptions(question.options)}
      <p class="answer-line"><strong>Why:</strong> ${escapeHtml(question.explanation)}</p>
    </article>
  `;
}

function renderQuestionVisual(question) {
  if (!question.visual) return "";
  const labels = question.visual.labels ?? [];
  if (question.visual.kind === "map") {
    return `
      <div class="visual-prompt map-prompt">
        <div class="map-shape">
          <span class="map-region region-one"></span>
          <span class="map-region region-two"></span>
          <span class="map-region region-three"></span>
          <span class="map-pin">${escapeHtml(labels[0] ?? "A")}</span>
        </div>
        <div class="visual-labels">
          ${labels.map((label, index) => `<span>${String.fromCharCode(65 + index)} · ${escapeHtml(label)}</span>`).join("")}
        </div>
      </div>
    `;
  }

  return `
    <div class="visual-prompt image-prompt">
      <div class="diagram-frame">
        <span class="diagram-node main-node">${escapeHtml((labels[0] ?? "A").slice(0, 2))}</span>
        <span class="diagram-node node-two">B</span>
        <span class="diagram-node node-three">C</span>
        <span class="diagram-line line-one"></span>
        <span class="diagram-line line-two"></span>
      </div>
      <div class="visual-labels">
        <span>Highlighted area</span>
        <span>Picture-based MCQ</span>
      </div>
    </div>
  `;
}

function renderOptions(options) {
  return `
    <ul class="options-list">
      ${options
        .map(
          (option, index) => `
            <li class="option ${option.correct ? "correct" : ""}">
              <strong>${String.fromCharCode(65 + index)}.</strong> ${escapeHtml(option.text)}
            </li>
          `,
        )
        .join("")}
    </ul>
  `;
}

function updatePracticeAvailability() {
  const mode = els.practiceMode.value;
  const chapterId = els.practiceChapter.value;
  const available = state.questions.some(
    (question) => question.chapterId === chapterId && question.type === mode && question.options,
  );
  els.startPracticeBtn.disabled = !available;
  renderPracticePickers();
}

function startPractice() {
  const mode = els.practiceMode.value;
  const chapterId = els.practiceChapter.value;
  const pool = state.questions.filter(
    (question) => question.chapterId === chapterId && question.type === mode && question.options,
  );

  if (!pool.length) {
    showToast("Generate practice-ready questions for this mode.");
    return;
  }

  state.practice = {
    pool: shuffle(pool),
    index: 0,
    selected: null,
    checked: false,
    score: 0,
    attempts: 0,
  };
  renderPracticeQuestion();
}

function renderPracticeQuestion() {
  const { pool, index, selected, checked, score, attempts } = state.practice;
  const question = pool[index];

  if (!question) {
    const accuracy = attempts ? Math.round((score / attempts) * 100) : 0;
    els.practiceCard.innerHTML = `
      <div class="practice-empty">
        <i data-lucide="badge-check"></i>
        <h2>Practice complete</h2>
        <p>Score: ${score}/${attempts} (${accuracy}%)</p>
        <button class="secondary-button" type="button" id="againBtn">Restart</button>
      </div>
    `;
    els.practiceCard.querySelector("#againBtn").addEventListener("click", startPractice);
    refreshIcons();
    renderOverview();
    return;
  }

  els.practiceCard.innerHTML = `
    <div class="practice-header">
      <div class="question-meta">
        <span class="pill">${escapeHtml(question.chapterTitle)}</span>
        <span class="pill">${typeLabels[question.type]}</span>
      </div>
      <div class="practice-score">
        <i data-lucide="gauge"></i>
        <span>${index + 1}/${pool.length} · ${score}/${attempts}</span>
      </div>
    </div>
    <div class="practice-question">
      ${question.caseText ? `<div class="case-box">${escapeHtml(question.caseText)}</div>` : ""}
      ${question.visual ? renderQuestionVisual(question) : ""}
      <h2>${escapeHtml(question.type === "case" ? question.subQuestions[0].prompt : question.prompt)}</h2>
      <div class="practice-options">
        ${question.options
          .map((option, optionIndex) => {
            const isSelected = selected === optionIndex;
            const showCorrect = checked && option.correct;
            const showWrong = checked && isSelected && !option.correct;
            return `
              <button class="practice-option ${isSelected ? "selected" : ""} ${showCorrect ? "correct" : ""} ${showWrong ? "wrong" : ""}" type="button" data-option="${optionIndex}">
                <strong>${String.fromCharCode(65 + optionIndex)}.</strong> ${escapeHtml(option.text)}
              </button>
            `;
          })
          .join("")}
      </div>
      ${checked ? `<div class="feedback">${escapeHtml(question.explanation ?? question.answer)}</div>` : ""}
      <div class="practice-actions">
        <button class="secondary-button" type="button" id="checkBtn" ${selected === null || checked ? "disabled" : ""}>Check</button>
        <button class="secondary-button" type="button" id="nextBtn" ${checked ? "" : "disabled"}>${index === pool.length - 1 ? "Finish" : "Next"}</button>
      </div>
    </div>
  `;

  els.practiceCard.querySelectorAll(".practice-option").forEach((button) => {
    button.addEventListener("click", () => {
      if (state.practice.checked) return;
      state.practice.selected = Number(button.dataset.option);
      renderPracticeQuestion();
    });
  });

  els.practiceCard.querySelector("#checkBtn").addEventListener("click", checkPracticeAnswer);
  els.practiceCard.querySelector("#nextBtn").addEventListener("click", nextPracticeQuestion);
  refreshIcons();
}

function checkPracticeAnswer() {
  const question = state.practice.pool[state.practice.index];
  const selectedOption = question.options[state.practice.selected];
  state.practice.checked = true;
  state.practice.attempts += 1;
  if (selectedOption?.correct) state.practice.score += 1;
  renderPracticeQuestion();
  renderOverview();
}

function nextPracticeQuestion() {
  state.practice.index += 1;
  state.practice.selected = null;
  state.practice.checked = false;
  renderPracticeQuestion();
}

function unlockSmartSurfaces() {
  els.smartCommand.classList.remove("hidden");
  els.unlockBanner.classList.remove("hidden");
  renderTopicChips();
  resetSearchSuggestions();
  renderMediaInsight();
}

function scrollToCommand() {
  els.smartCommand.classList.remove("hidden");
  els.smartCommand.scrollIntoView({ behavior: "smooth", block: "start" });
  els.smartSearch.focus();
}

function getTopicSuggestions(rawQuery = "") {
  const normalizedQuery = normalizeSearchText(rawQuery);
  const chapterTopics = state.chapters.flatMap((chapter) => [chapter.title, ...chapter.terms]);

  if (!normalizedQuery) {
    const starterTopics = chapterTopics.filter(Boolean).slice(0, 6);
    return uniqueTopics([...starterTopics, "map questions", "picture based mcq"]).slice(0, 8);
  }

  const bankTopics = topicSuggestionBanks
    .filter((bank) => bank.keys.some((key) => normalizedQuery.includes(key) || key.includes(normalizedQuery)))
    .flatMap((bank) => bank.topics);
  const matchedChapterTopics = chapterTopics
    .filter((topic) => scoreTextMatch(topic, normalizedQuery) >= 35)
    .sort((a, b) => scoreTextMatch(b, normalizedQuery) - scoreTextMatch(a, normalizedQuery));
  const queryTitle = titleCase(normalizedQuery);

  return uniqueTopics([
    ...bankTopics,
    ...matchedChapterTopics,
    `${queryTitle} important questions`,
    `${queryTitle} PYQ`,
    `${queryTitle} MCQs`,
    `Map questions on ${queryTitle}`,
    `Picture based MCQ on ${queryTitle}`,
  ]).slice(0, 8);
}

function getChapterMatches(rawQuery) {
  const normalizedQuery = normalizeSearchText(rawQuery);
  if (!normalizedQuery) return [];

  return state.chapters
    .map((chapter) => ({
      chapter,
      score: scoreChapterMatch(chapter, normalizedQuery),
    }))
    .filter(({ score }) => score >= 40)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
}

function scoreChapterMatch(chapter, normalizedQuery) {
  const titleScore = scoreTextMatch(chapter.title, normalizedQuery);
  const termScore = Math.max(0, ...chapter.terms.map((term) => scoreTextMatch(term, normalizedQuery)));
  const summaryScore = scoreTextMatch(chapter.summary, normalizedQuery);
  const textScore = scoreTextMatch(chapter.text, normalizedQuery);

  if (titleScore) return clamp(Math.round(titleScore), 50, 99);
  if (termScore) return clamp(Math.round(termScore * 0.96), 46, 96);
  if (summaryScore) return clamp(Math.round(summaryScore * 0.9), 42, 92);
  if (textScore) return clamp(Math.round(textScore * 0.86), 40, 88);
  return 0;
}

function scoreTextMatch(text, normalizedQuery) {
  const normalizedText = normalizeSearchText(text);
  const queryTokens = searchTokens(normalizedQuery);
  if (!normalizedText || !queryTokens.length) return 0;
  if (normalizedText === normalizedQuery) return 99;
  if (normalizedText.includes(normalizedQuery)) return normalizedQuery.length > 4 ? 94 : 76;

  const matchedTokens = queryTokens.filter((token) => normalizedText.includes(token));
  if (!matchedTokens.length) return 0;
  const coverage = matchedTokens.length / queryTokens.length;
  return Math.round(34 + coverage * 44 + Math.min(matchedTokens.join("").length, 18));
}

function searchTokens(value) {
  return normalizeSearchText(value)
    .split(" ")
    .filter((token) => token.length > 2 && !stopWords.has(token));
}

function normalizeSearchText(value) {
  return String(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\bgandi\b/g, "gandhi")
    .replace(/\birvin\b/g, "irwin")
    .replace(/\bharr?pan\b/g, "harappan")
    .replace(/\bharapan\b/g, "harappan")
    .replace(/\s+/g, " ")
    .trim();
}

function uniqueTopics(topics) {
  const seen = new Set();
  return topics
    .map((topic) => normalizeTerm(topic))
    .filter(Boolean)
    .filter((topic) => {
      const key = topic.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

function renderTopicChips() {
  const topics = getTopicSuggestions(els.smartSearch.value.trim());
  els.topicChips.innerHTML = topics
    .map((topic) => `<button type="button" data-topic="${escapeHtml(topic.toLowerCase())}">${escapeHtml(topic)}</button>`)
    .join("");
}

function renderSmartSearch() {
  if (!els.smartCommand || els.smartCommand.classList.contains("hidden")) return;
  const query = els.smartSearch.value.trim().toLowerCase();
  if (!query) {
    resetSearchSuggestions();
    return;
  }

  els.searchWaiting.classList.add("hidden");
  els.searchOutput.classList.remove("hidden");
  els.topicChips.classList.remove("hidden");
  renderTopicChips();

  const matches = getChapterMatches(query);
  const fallbackTopics = getTopicSuggestions(query).slice(0, 4);

  els.searchResults.innerHTML = `
    <span class="card-icon"><i data-lucide="corner-down-right"></i></span>
    <h3>Direct chapter jump</h3>
    <p>${matches.length ? `Best matches for <strong>${escapeHtml(query)}</strong>` : `No close chapter match for <strong>${escapeHtml(query)}</strong> yet`}</p>
    <div class="result-stack">
      ${
        matches.length
          ? matches
              .map(
                ({ chapter, score }) => `
            <button type="button" data-jump-chapter="${chapter.id}">
              <span>${escapeHtml(chapter.title)}</span>
              <strong>${score}% match</strong>
            </button>
          `,
              )
              .join("")
          : fallbackTopics
              .map(
                (topic) => `
            <button type="button" data-topic="${escapeHtml(topic.toLowerCase())}">
              <span>${escapeHtml(topic)}</span>
              <strong>topic</strong>
            </button>
          `,
              )
              .join("")
      }
    </div>
  `;
  renderYoutubeRecommendations(query);
  refreshIcons();
}

function renderYoutubeRecommendations(query = "important topic") {
  const seed = Math.max(1, query.length);
  const cards = [
    {
      title: `${titleCase(query)} full chapter revision`,
      creator: "ExamSprint Academy",
      liked: 84 + (seed % 11),
      watched: "1.2M",
      tint: "sunset",
    },
    {
      title: `${titleCase(query)} in 15 minutes`,
      creator: "Topper Notes",
      liked: 78 + (seed % 14),
      watched: "640K",
      tint: "ocean",
    },
    {
      title: `${titleCase(query)} PYQ tricks and mistakes`,
      creator: "Smart Study Lab",
      liked: 81 + (seed % 13),
      watched: "420K",
      tint: "violet",
    },
    {
      title: `Map and diagram questions from ${titleCase(query)}`,
      creator: "Visual Learning Hub",
      liked: 75 + (seed % 18),
      watched: "318K",
      tint: "mint",
    },
    {
      title: `${titleCase(query)} most repeated MCQs`,
      creator: "RankBooster",
      liked: 80 + (seed % 12),
      watched: "905K",
      tint: "pink",
    },
    {
      title: `One-shot notes for ${titleCase(query)}`,
      creator: "NotesLab",
      liked: 77 + (seed % 16),
      watched: "512K",
      tint: "graphite",
    },
  ];

  els.youtubeRecommendations.innerHTML = `
    <div class="shelf-heading">
      <div>
        <span class="section-kicker">Recommended videos</span>
        <h3>For "${escapeHtml(query)}"</h3>
      </div>
      <span>QuestScore</span>
    </div>
    <div class="video-grid">
      ${cards
        .map((card, index) => {
          const questScore = clamp(Math.round(card.liked * 0.72 + (100 - index * 6) * 0.28), 1, 99);
          return `
            <article class="video-card">
              <div class="video-thumb ${card.tint}">
                <span>${escapeHtml(query.slice(0, 2).toUpperCase())}</span>
                <i data-lucide="play"></i>
              </div>
              <div>
                <strong>${escapeHtml(card.title)}</strong>
                <span>${escapeHtml(card.creator)} · ${card.watched} views</span>
              </div>
              <b>${questScore}%</b>
            </article>
          `;
        })
        .join("")}
    </div>
  `;
}

function resetSearchSuggestions() {
  els.searchWaiting.classList.remove("hidden");
  els.searchOutput.classList.add("hidden");
  els.topicChips.classList.add("hidden");
}

function renderMediaInsight() {
  if (!els.mediaInsight) return;
  const mapCount = state.questions.filter((question) => question.type === "map").length;
  const imageCount = state.questions.filter((question) => question.type === "image").length;
  const chapterCount = state.chapters.length;

  els.mediaInsight.innerHTML = `
    <span class="card-icon"><i data-lucide="scan-eye"></i></span>
    <h3>Visual question scanner</h3>
    <div class="scan-strip">
      <span>${chapterCount || 0} chapters</span>
      <span>${mapCount} map Qs</span>
      <span>${imageCount} picture Qs</span>
    </div>
    <p>${chapterCount ? "Map and picture prompts are ready in the generator preview." : "Upload a PDF to activate visual question previews."}</p>
  `;
  refreshIcons();
}

function renderMockLanding() {
  if (!els.mockCard || state.mock.active || state.mock.failed) return;
  const readyCount = state.questions.filter((question) => question.options).length;
  els.mockCard.innerHTML = readyCount
    ? `
      <div class="mock-ready">
        <span class="card-icon"><i data-lucide="shield-check"></i></span>
        <h2>${readyCount} locked questions ready</h2>
        <p>Start mock test when you are ready. Switching browser tabs will close the test and mark it failed.</p>
      </div>
    `
    : `
      <div class="practice-empty">
        <i data-lucide="lock-keyhole"></i>
        <p>Upload a PDF and generate questions to unlock mock mode.</p>
      </div>
    `;
  refreshIcons();
}

function startMockTest() {
  const pool = shuffle(state.questions.filter((question) => question.options)).map((question) => ({
    ...question,
    options: shuffle(question.options),
  }));

  if (!pool.length) {
    showToast("Generate MCQ, case, map, or picture questions first.");
    return;
  }

  state.mock = {
    active: true,
    pool,
    index: 0,
    selected: null,
    checked: false,
    score: 0,
    attempts: 0,
    failed: false,
    focusGraceUntil: Date.now() + 900,
  };
  switchView("mock");
  renderMockQuestion();
  showToast("Mock started. Do not switch tabs or leave the window.");
}

function renderMockQuestion() {
  const { pool, index, selected, checked, score, attempts } = state.mock;
  const question = pool[index];

  if (!question) {
    state.mock.active = false;
    els.mockCard.innerHTML = `
      <div class="mock-ready">
        <span class="card-icon"><i data-lucide="badge-check"></i></span>
        <h2>Mock complete</h2>
        <p>Final score: ${score}/${attempts}. Re-enter mock mode to get a fresh shuffled paper.</p>
      </div>
    `;
    renderOverview();
    refreshIcons();
    return;
  }

  els.mockCard.innerHTML = `
    <div class="mock-topline">
      <span class="pill">Locked Mode</span>
      <span>${index + 1}/${pool.length} · Score ${score}/${attempts}</span>
    </div>
    <div class="practice-question">
      ${question.caseText ? `<div class="case-box">${escapeHtml(question.caseText)}</div>` : ""}
      ${question.visual ? renderQuestionVisual(question) : ""}
      <h2>${escapeHtml(question.type === "case" ? question.subQuestions[0].prompt : question.prompt)}</h2>
      <div class="practice-options">
        ${question.options
          .map((option, optionIndex) => {
            const isSelected = selected === optionIndex;
            const showCorrect = checked && option.correct;
            const showWrong = checked && isSelected && !option.correct;
            return `
              <button class="practice-option ${isSelected ? "selected" : ""} ${showCorrect ? "correct" : ""} ${showWrong ? "wrong" : ""}" type="button" data-mock-option="${optionIndex}">
                <strong>${String.fromCharCode(65 + optionIndex)}.</strong> ${escapeHtml(option.text)}
              </button>
            `;
          })
          .join("")}
      </div>
      ${checked ? `<div class="feedback">${escapeHtml(question.explanation ?? question.answer)}</div>` : ""}
      <div class="practice-actions">
        <button class="secondary-button" type="button" id="checkMockBtn" ${selected === null || checked ? "disabled" : ""}>Check</button>
        <button class="secondary-button" type="button" id="nextMockBtn" ${checked ? "" : "disabled"}>${index === pool.length - 1 ? "Finish" : "Next"}</button>
      </div>
    </div>
  `;

  els.mockCard.querySelectorAll("[data-mock-option]").forEach((button) => {
    button.addEventListener("click", () => {
      if (state.mock.checked) return;
      state.mock.selected = Number(button.dataset.mockOption);
      renderMockQuestion();
    });
  });
  els.mockCard.querySelector("#checkMockBtn").addEventListener("click", checkMockAnswer);
  els.mockCard.querySelector("#nextMockBtn").addEventListener("click", nextMockQuestion);
  refreshIcons();
}

function checkMockAnswer() {
  if (!state.mock.active) return;
  const question = state.mock.pool[state.mock.index];
  const selectedOption = question.options[state.mock.selected];
  state.mock.checked = true;
  state.mock.attempts += 1;
  if (selectedOption?.correct) state.mock.score += 1;
  renderMockQuestion();
  renderOverview();
}

function nextMockQuestion() {
  if (!state.mock.active) return;
  state.mock.index += 1;
  state.mock.selected = null;
  state.mock.checked = false;
  renderMockQuestion();
}

function failMockTest(reason) {
  if (!state.mock.active) return;
  if (Date.now() < state.mock.focusGraceUntil) {
    const wait = state.mock.focusGraceUntil - Date.now() + 25;
    window.setTimeout(() => {
      if (state.mock.active && document.hidden) failMockTest(reason);
    }, wait);
    return;
  }
  state.mock.active = false;
  state.mock.failed = true;
  els.mockCard.innerHTML = `
    <div class="mock-failed">
      <span class="card-icon"><i data-lucide="x-circle"></i></span>
      <h2>Mock test failed</h2>
      <p>${escapeHtml(reason)}. The test was closed automatically and this attempt is marked failed.</p>
      <button class="danger-button" type="button" id="retryMockBtn">Restart with new questions</button>
    </div>
  `;
  els.mockCard.querySelector("#retryMockBtn").addEventListener("click", startMockTest);
  showToast("Mock failed: focus left the test.");
  refreshIcons();
}

function loadNotes() {
  const saved = safeStorage("get", "questgen-notes") ?? "";
  els.notesPad.value = saved;
  els.notesStatus.textContent = saved ? "Saved notes loaded" : "Not saved yet";
}

function saveNotes() {
  safeStorage("set", "questgen-notes", els.notesPad.value);
  els.notesStatus.textContent = "Saved just now";
  showToast("Notes saved.");
}

function clearNotes() {
  els.notesPad.value = "";
  safeStorage("remove", "questgen-notes");
  els.notesStatus.textContent = "Cleared";
}

function createTestFromNotes() {
  const text = els.notesPad.value.trim();
  if (text.length < 30) {
    showToast("Add more notes before creating a test.");
    return;
  }

  const existingIndex = state.chapters.findIndex((chapter) => chapter.id === "notes-chapter");
  const chapter = buildChapter("Notes: Personal Notepad", text, state.chapters.length);
  chapter.id = "notes-chapter";
  if (existingIndex >= 0) {
    state.chapters[existingIndex] = chapter;
  } else {
    state.chapters.push(chapter);
  }

  const noteQuestions = [
    ...generateMcqs(chapter, 5, state.chapters.length),
    ...generateCaseQuestions(chapter, 1, state.chapters.length),
  ];
  state.questions = [
    ...state.questions.filter((question) => question.chapterId !== "notes-chapter"),
    ...noteQuestions.map((question, index) => ({ ...question, id: `notes-q-${index + 1}` })),
  ];
  renderAll();
  unlockSmartSurfaces();
  switchView("questions");
  showToast("Created a test from your notes.");
}

function setupHandwritingCanvas() {
  setupDrawableCanvas(els.handwritingCanvas, {
    strokeStyle: "#5364de",
    lineWidth: 4,
  });
}

function setupEquationCanvas() {
  const canvas = els.equationPageCanvas;
  paintEquationCanvas();
  canvas.addEventListener("mousedown", startEquationStroke);
  canvas.addEventListener("mousemove", continueEquationStroke);
  window.addEventListener("mouseup", stopEquationStroke);
  canvas.addEventListener("touchstart", startEquationStroke, { passive: false });
  canvas.addEventListener("touchmove", continueEquationStroke, { passive: false });
  canvas.addEventListener("touchend", stopEquationStroke);
  canvas.addEventListener("touchcancel", stopEquationStroke);
}

function setupDrawableCanvas(canvas, options) {
  const context = canvas.getContext("2d");
  clearDrawableCanvas(canvas);
  context.strokeStyle = options.strokeStyle;
  context.lineWidth = options.lineWidth;
  context.lineCap = "round";
  context.lineJoin = "round";
  let drawing = false;

  const position = (event) => {
    const rect = canvas.getBoundingClientRect();
    const pointer = event.touches?.[0] ?? event;
    return {
      x: ((pointer.clientX - rect.left) / rect.width) * canvas.width,
      y: ((pointer.clientY - rect.top) / rect.height) * canvas.height,
    };
  };
  const start = (event) => {
    event.preventDefault();
    drawing = true;
    const point = position(event);
    context.beginPath();
    context.moveTo(point.x, point.y);
    context.lineTo(point.x + 0.01, point.y + 0.01);
    context.stroke();
  };
  const draw = (event) => {
    if (!drawing) return;
    event.preventDefault();
    const point = position(event);
    context.lineTo(point.x, point.y);
    context.stroke();
  };
  const stop = () => {
    drawing = false;
    context.closePath();
  };

  canvas.addEventListener("mousedown", start);
  canvas.addEventListener("mousemove", draw);
  window.addEventListener("mouseup", stop);
  canvas.addEventListener("touchstart", start, { passive: false });
  canvas.addEventListener("touchmove", draw, { passive: false });
  canvas.addEventListener("touchend", stop);
  canvas.addEventListener("touchcancel", stop);
}

function clearDrawableCanvas(canvas) {
  const context = canvas.getContext("2d");
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
}

function getEquationPoint(event) {
  const rect = els.equationPageCanvas.getBoundingClientRect();
  const pointer = event.touches?.[0] ?? event;
  return {
    x: ((pointer.clientX - rect.left) / rect.width) * els.equationPageCanvas.width,
    y: ((pointer.clientY - rect.top) / rect.height) * els.equationPageCanvas.height,
  };
}

function startEquationStroke(event) {
  event.preventDefault();
  equationPad.drawing = true;
  equationPad.activeStroke = {
    tool: equationPad.tool,
    color: equationPad.color,
    size: equationPad.tool === "eraser" ? equationPad.brushSize * 2 : equationPad.brushSize,
    points: [getEquationPoint(event)],
  };
  equationPad.strokes.push(equationPad.activeStroke);
  paintEquationCanvas();
}

function continueEquationStroke(event) {
  if (!equationPad.drawing || !equationPad.activeStroke) return;
  event.preventDefault();
  equationPad.activeStroke.points.push(getEquationPoint(event));
  paintEquationCanvas();
}

function stopEquationStroke() {
  equationPad.drawing = false;
  equationPad.activeStroke = null;
}

function paintEquationCanvas() {
  const canvas = els.equationPageCanvas;
  const context = canvas.getContext("2d");
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  if (els.equationGridToggle.checked) drawEquationGrid(context, canvas);
  equationPad.strokes.forEach((stroke) => drawEquationStroke(context, stroke));
}

function drawEquationStroke(context, stroke) {
  const [firstPoint] = stroke.points;
  if (!firstPoint) return;

  context.save();
  context.strokeStyle = stroke.tool === "eraser" ? "#fff" : stroke.color;
  context.lineWidth = stroke.size;
  context.lineCap = "round";
  context.lineJoin = "round";
  context.beginPath();
  context.moveTo(firstPoint.x, firstPoint.y);

  if (stroke.points.length === 1) {
    context.lineTo(firstPoint.x + 0.01, firstPoint.y + 0.01);
  } else {
    stroke.points.slice(1).forEach((point) => context.lineTo(point.x, point.y));
  }

  context.stroke();
  context.restore();
}

function drawEquationGrid(context, canvas) {
  const step = 44;
  context.save();
  context.strokeStyle = "rgba(83, 100, 222, 0.13)";
  context.lineWidth = 1;

  for (let x = step; x < canvas.width; x += step) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, canvas.height);
    context.stroke();
  }

  for (let y = step; y < canvas.height; y += step) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(canvas.width, y);
    context.stroke();
  }

  context.restore();
}

function previewHandwritingImage(event) {
  const [file] = event.target.files;
  if (!file) return;
  const image = new Image();
  image.onload = () => {
    const canvas = els.handwritingCanvas;
    const context = canvas.getContext("2d");
    clearDrawableCanvas(canvas);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(image.src);
  };
  image.src = URL.createObjectURL(file);
}

function recognizeHandwriting() {
  const recognized =
    "Recognized notes: key formula, definition, map label, and short answer point were cleaned from handwriting.";
  els.notesPad.value = `${els.notesPad.value.trim()}\n${recognized}`.trim();
  els.notesStatus.textContent = "Handwriting converted";
  showToast("Handwriting recognition preview added to notes.");
}

function solveMathExpression() {
  const expression = els.mathInput.value.trim();
  if (!expression) return;
  try {
    const result = evaluateMath(expression);
    els.mathResult.textContent = `= ${result}`;
  } catch (error) {
    els.mathResult.textContent = "Could not solve this expression.";
  }
}

function openEquationPad() {
  if (!els.equationTextInput.value.trim()) {
    els.equationTextInput.value = els.mathInput.value.trim();
  }
  switchView("equation");
  paintEquationCanvas();
}

function selectEquationTool(tool) {
  equationPad.tool = tool;
  els.equationToolButtons.forEach((button) => {
    const isActive = button.dataset.equationTool === tool;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
}

function selectEquationColor(color) {
  equationPad.color = color;
  selectEquationTool("pen");
  els.equationColorButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.equationColor === color);
  });
}

function updateEquationBrushSize() {
  equationPad.brushSize = Number(els.equationBrushSize.value) || 5;
}

function undoEquationStroke() {
  equationPad.strokes.pop();
  paintEquationCanvas();
}

function clearEquationPage() {
  equationPad.strokes = [];
  paintEquationCanvas();
  els.equationPageResult.textContent = "Page cleared.";
}

function solveEquationPadExpression() {
  const expression = els.equationTextInput.value.trim();
  if (!expression) return;
  try {
    const result = evaluateMath(expression);
    els.equationPageResult.textContent = `= ${result}`;
  } catch (error) {
    els.equationPageResult.textContent = "Could not solve this expression.";
  }
}

function useEquationInCalculator() {
  const expression = els.equationTextInput.value.trim();
  switchView("notes");

  if (!expression) {
    els.mathResult.textContent = "Equation drawing saved in Equation Pad.";
    showToast("Equation drawing saved.");
    return;
  }

  els.mathInput.value = expression;
  solveMathExpression();
  showToast("Equation sent to calculator.");
}

function evaluateMath(expression) {
  if (!/^[0-9+\-*/().,\s^a-zA-Z%]+$/.test(expression)) {
    throw new Error("Unsupported symbols");
  }
  const scope = {
    sqrt: Math.sqrt,
    sin: (value) => Math.sin((value * Math.PI) / 180),
    cos: (value) => Math.cos((value * Math.PI) / 180),
    tan: (value) => Math.tan((value * Math.PI) / 180),
    log: Math.log10,
    ln: Math.log,
    abs: Math.abs,
    pi: Math.PI,
    e: Math.E,
  };
  const tokens = expression.match(/[a-zA-Z]+/g) ?? [];
  if (tokens.some((token) => !(token in scope))) {
    throw new Error("Unsupported function");
  }
  const normalized = expression.replace(/\^/g, "**");
  const fn = Function(...Object.keys(scope), `"use strict"; return (${normalized});`);
  const result = fn(...Object.values(scope));
  if (!Number.isFinite(result)) throw new Error("Invalid result");
  return Number.isInteger(result) ? result : Number(result.toFixed(6));
}

function safeStorage(action, key, value = "") {
  try {
    if (action === "get") return localStorage.getItem(key);
    if (action === "set") localStorage.setItem(key, value);
    if (action === "remove") localStorage.removeItem(key);
  } catch (error) {
    console.warn("Storage unavailable", error);
  }
  return null;
}

function switchView(viewName) {
  document.querySelectorAll(".tab").forEach((button) => {
    button.classList.toggle("active", button.dataset.view === viewName);
  });
  document.querySelectorAll(".view").forEach((view) => {
    view.classList.toggle("active", view.id === `${viewName}View`);
  });
}

function exportQuestions() {
  const payload = {
    source: state.fileName,
    generatedAt: new Date().toISOString(),
    chapters: state.chapters.map(({ id, title, summary, terms }) => ({ id, title, summary, terms })),
    questions: state.questions,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `${state.fileName.replace(/\.pdf$/i, "") || "studyforge"}-questions.json`;
  anchor.click();
  URL.revokeObjectURL(url);
}

function resetWorkspace() {
  state.fileName = "";
  state.chapters = [];
  resetGeneratedState();
  els.pdfInput.value = "";
  els.fileMeta.textContent = "Book or notes";
  els.smartSearch.value = "";
  els.smartCommand.classList.add("hidden");
  els.unlockBanner.classList.add("hidden");
  resetSearchSuggestions();
  setProgress(0, "Ready");
  renderAll();
  switchView("overview");
}

function resetGeneratedState() {
  state.questions = [];
  state.selectedChapterId = "all";
  state.practice = {
    pool: [],
    index: 0,
    selected: null,
    checked: false,
    score: 0,
    attempts: 0,
  };
  state.mock = {
    active: false,
    pool: [],
    index: 0,
    selected: null,
    checked: false,
    score: 0,
    attempts: 0,
    failed: false,
    focusGraceUntil: 0,
  };
  els.generateBtn.disabled = true;
  els.exportBtn.disabled = true;
}

function setBusy(isBusy) {
  els.generateBtn.disabled = isBusy || state.chapters.length === 0;
  els.pdfInput.disabled = isBusy;
}

function setProgress(percent, text) {
  const value = clamp(percent, 0, 100);
  els.progressBar.style.width = `${value}%`;
  els.progressText.textContent = `${value}%`;
  els.statusText.textContent = text;
}

function getSelectedChapter() {
  return state.chapters.find((chapter) => chapter.id === state.selectedChapterId);
}

function cleanText(text) {
  return text
    .replace(/\s+/g, " ")
    .replace(/\s+([,.;:!?])/g, "$1")
    .replace(/\[Page\s+\d+\]/g, (match) => ` ${match} `)
    .trim();
}

function normalizePageText(text) {
  return text
    .split(/\n+/)
    .map((line) => cleanText(line))
    .filter(Boolean)
    .join("\n");
}

function getSentences(text) {
  return text
    .replace(/\[Page\s+\d+\]/g, "")
    .split(/(?<=[.!?])\s+(?=[A-Z0-9])/)
    .map((sentence) => cleanText(sentence))
    .filter((sentence) => sentence.length >= 35 && sentence.length <= 420)
    .slice(0, 80);
}

function extractTerms(text, limit = 20) {
  const candidates = new Map();
  const cleaned = text.replace(/\[Page\s+\d+\]/g, " ");
  const phraseRegex = /\b([A-Z][a-zA-Z]{3,}(?:\s+(?:of|and|in|for|the|[A-Z][a-zA-Z]{3,})){0,3})\b/g;
  const keywordRegex = /\b[a-zA-Z][a-zA-Z-]{5,}\b/g;

  for (const match of cleaned.matchAll(phraseRegex)) {
    const phrase = normalizeTerm(match[1]);
    if (isUsefulTerm(phrase)) candidates.set(phrase, (candidates.get(phrase) ?? 0) + 3);
  }

  for (const match of cleaned.matchAll(keywordRegex)) {
    const word = normalizeTerm(match[0]);
    if (isUsefulTerm(word)) candidates.set(word, (candidates.get(word) ?? 0) + 1);
  }

  return [...candidates.entries()]
    .sort((a, b) => b[1] - a[1] || b[0].length - a[0].length)
    .map(([term]) => term)
    .filter((term, index, all) => all.findIndex((item) => item.toLowerCase() === term.toLowerCase()) === index)
    .slice(0, limit);
}

function extractFallbackTerms(chapter) {
  const source = typeof chapter === "string" ? chapter : chapter?.text || chapter?.content || "";
  const words = source
  .match(/\b[a-zA-Z][a-zA-Z-]{5,}\b/g) ?? [];
  const counts = new Map();
  words.forEach((word) => {
    const term = normalizeTerm(word);
    if (isUsefulTerm(term)) counts.set(term, (counts.get(term) ?? 0) + 1);
  });
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([term]) => term)
    .slice(0, 12);
}

function isUsefulTerm(term) {
  const normalized = term.toLowerCase();
  return (
    normalized.length > 4 &&
    normalized.length < 54 &&
    !stopWords.has(normalized) &&
    !/^\d+$/.test(normalized) &&
    !normalized.includes("www") &&
    !normalized.includes("http")
  );
}

function normalizeTerm(term) {
  return titleCase(
    term
      .replace(/[^a-zA-Z0-9 -]/g, "")
      .replace(/\s+/g, " ")
      .trim(),
  );
}

function summarizeChapter(sentences, terms) {
  const base = sentences.slice(0, 2).join(" ");
  if (base.length > 100) return trimSentence(base, 260);
  const termText = terms.slice(0, 4).join(", ");
  return termText ? `Key ideas include ${termText}.` : "Chapter text extracted from the uploaded PDF.";
}

function buildMcqPrompt(source, answer, index) {
  const templates = [
    `Which term best completes this idea: "${blankAnswer(source, answer)}"?`,
    `Which concept is most closely related to this statement: "${trimSentence(source, 210)}"?`,
    `Identify the correct term from ${index % 2 === 0 ? "the chapter" : "the notes"}: "${blankAnswer(source, answer)}".`,
  ];
  return templates[index % templates.length];
}

function blankAnswer(source, answer) {
  const escaped = answer.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const blanked = source.replace(new RegExp(escaped, "i"), "________");
  return trimSentence(blanked === source ? source : blanked, 220);
}

function definitionFromSentence(sentence, term) {
  const cleaned = trimSentence(sentence, 180);
  if (!cleaned) return `${term} is a key idea in this chapter.`;
  return cleaned.replace(new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"), term);
}

function trimSentence(text, max = 280) {
  if (typeof text !== "string") return "";

  const cleaned = cleanText(
    text.replace(/\[Page\s+\d+\]/g, "")
  );

  if (cleaned.length <= max) return cleaned;

  return `${cleaned.slice(0, max).replace(/\s+\S*$/, "")}...`;
} 

function findPageHint(text) {
  const pages = [...text.matchAll(/\[Page\s+(\d+)\]/g)].map((match) => Number(match[1]));
  if (!pages.length) return "";
  return pages.length === 1 ? `Page ${pages[0]}` : `Pages ${pages[0]}-${pages.at(-1)}`;
}

function iconForType(type) {
  return {
    mcq: "circle-help",
    match: "git-compare-arrows",
    case: "file-search",
    pyq: "calendar-clock",
    map: "map",
    image: "image",
  }[type];
}

function refreshIcons() {
  window.lucide?.createIcons();
}

function genericDistractor(index) {
  return ["Supporting Detail", "Background Context", "General Principle"][index] ?? "Related Point";
}

function titleCase(value) {
  return value
    .toLowerCase()
    .replace(/\b[a-z]/g, (letter) => letter.toUpperCase())
    .replace(/\b(Of|And|In|For|The|To|With)\b/g, (word) => word.toLowerCase())
    .replace(/^\w/, (letter) => letter.toUpperCase());
}

function shuffle(items) {
  return [...items]
    .map((item) => ({ item, sort: Math.random() }))
    .sort((a, b) => a.sort - b.sort)
    .map(({ item }) => item);
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function showToast(message) {
  const toast = document.querySelector(".toast") ?? document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  if (!toast.parentElement) document.body.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add("show"));
  window.clearTimeout(showToast.timeout);
  showToast.timeout = window.setTimeout(() => toast.classList.remove("show"), 2600);
}
