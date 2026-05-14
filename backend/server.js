const express = require("express");
const cors = require("cors");
const multer = require("multer");
const pdfParse = require("pdf-parse");
const fs = require("fs");
const path = require("path");
const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey:"AIzaSyDT41HxZ5n5ZH8dJjiws0QaiyPNJrQK5AU"
});



const app = express();
app.use(express.json());
app.use(cors());

const uploadDir = path.join(__dirname, "uploads");
fs.mkdirSync(uploadDir, { recursive: true });

const upload = multer({
  dest: uploadDir,
});


app.get("/", (req, res) => {
  res.send("Backend working");
});


// PDF Upload Route
app.post("/api/upload", upload.single("pdf"), async (req, res) => {

  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No PDF uploaded",
      });
    }

    const filePath = req.file.path;

    const dataBuffer = fs.readFileSync(filePath);

let pdfData;

try {

  pdfData = await pdfParse(dataBuffer);

} catch (err) {

  console.log("PDF PARSE ERROR:", err);

  return res.status(500).json({
    success: false,
    message: "Could not read PDF",
  });

}

fs.unlinkSync(filePath);

const prompt = `
Extract ONLY the real chapter names from this NCERT/history textbook.

Rules:
- Return ONLY a JSON array
- No explanation
- No markdown
- No numbering
- No subtopics
- No lesson sections
- No duplicates
- Only main chapter titles

Correct example:
[
  "Bricks, Beads and Bones",
  "Kings, Farmers and Towns",
  "Kinship, Caste and Class"
]

PDF TEXT:
${pdfData.text.slice(0, 15000)}
`;

const result = await generateQuestionContent(prompt);

const aiResponse = result.text;



let chapters = [];

try {

  chapters = JSON.parse(aiResponse);

} catch (err) {

  console.log("AI JSON ERROR:", err);

}

res.json({
  success: true,
  text: pdfData.text,
  aiChapters: chapters,
});

  } catch (error) {

    console.log(error);

    res.status(500).json({
      success: false,
      message: "PDF failed",
    });

  }

});

app.post("/api/questions/generate", async (req, res) => {
  try {
    const { chapter, type, count } = req.body;
    if (!chapter) {
  return res.status(400).json({
    error: "No chapter provided"
  });
}

const chapterText =
  chapter.text ||
  chapter.content ||
  chapter.title ||
  "General topic";

    const text = chapter?.text || chapter?.content || chapterText;
    const questionType = normalizeQuestionType(type);
    const questionCount = Math.min(Math.max(Number(count) || 3, 1), 8);
    const prompt = buildQuestionPrompt({
      title: chapter?.title || "Chapter",
      text,
      type: questionType,
      count: questionCount,
    });

const result = await generateQuestionContent(prompt);

const raw = result.text;
const questions = parseJsonArray(raw);

res.json({ questions });

  } catch (error) {
    console.error(error);
    res.status(error.status === 429 ? 429 : 500).json({ error: formatAiError(error) });
  }
});

function normalizeQuestionType(type) {
  return ["mcq", "match", "case", "pyq", "map", "image"].includes(type) ? type : "mcq";
}

function parseJsonArray(raw) {
  const cleaned = String(raw || "")
    .replace(/```json/g, "")
    .replace(/```/g, "")
    .trim();
  const start = cleaned.indexOf("[");
  const end = cleaned.lastIndexOf("]");
  if (start === -1 || end === -1 || end <= start) {
    throw new Error("AI did not return a JSON array");
  }
  return JSON.parse(cleaned.slice(start, end + 1));
}

function buildQuestionPrompt({ title, text, type, count }) {
  const schema = {
    mcq: `[
  {
    "type": "mcq",
    "question": "Question text",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "answer": "Exact correct option text",
    "explanation": "One short reason"
  }
]`,
    match: `[
  {
    "type": "match",
    "question": "Match the following items.",
    "pairs": [
      { "left": "Term 1", "right": "Correct match 1" },
      { "left": "Term 2", "right": "Correct match 2" },
      { "left": "Term 3", "right": "Correct match 3" },
      { "left": "Term 4", "right": "Correct match 4" }
    ]
  }
]`,
    case: `[
  {
    "type": "case",
    "question": "Read the case and answer the questions.",
    "caseText": "A short case passage based only on the chapter.",
    "subQuestions": [
      {
        "question": "Case MCQ question",
        "options": ["Option A", "Option B", "Option C", "Option D"],
        "answer": "Exact correct option text"
      },
      {
        "question": "Short answer question",
        "answer": "Expected answer"
      }
    ]
  }
]`,
    pyq: `[
  {
    "type": "pyq",
    "question": "Previous-year style exam question",
    "answer": "Expected answer in 2-4 sentences",
    "year": "AI Practice",
    "marks": 3
  }
]`,
    map: `[
  {
    "type": "map",
    "question": "Map-based question related to the chapter",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "answer": "Exact correct option text",
    "explanation": "One short reason",
    "visualTitle": "Short map prompt title"
  }
]`,
    image: `[
  {
    "type": "image",
    "question": "Picture-based question related to the chapter",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "answer": "Exact correct option text",
    "explanation": "One short reason",
    "visualTitle": "Short picture prompt title"
  }
]`,
  }[type];

  return `
Generate exactly ${count} ${type} question${count === 1 ? "" : "s"} from this chapter.

Rules:
- Use ONLY the chapter content.
- Return ONLY valid JSON.
- No markdown.
- No explanation outside JSON.
- For any options array, include exactly 4 options.
- The "answer" must exactly match one option when options are present.
- Keep language clear for school study practice.

Chapter Title:
${title}

Chapter Content:
${String(text || "").slice(0, 18000)}

Return JSON in this exact shape:
${schema}
`;
}

async function generateQuestionContent(prompt) {
  const models = ["gemini-1.5-flash", "gemini-2.0-flash"];
  let lastError;

  for (const model of models) {
    try {
      return await ai.models.generateContent({
        model,
        contents: prompt,
      });
    } catch (error) {
      lastError = error;
      const message = String(error?.message || "");
      const canTryNextModel = error?.status === 429 || error?.status === 404 || /model|quota/i.test(message);
      if (!canTryNextModel) throw error;
    }
  }

  throw lastError;
}

function formatAiError(error) {
  const message = String(error?.message || "");
  if (error?.status === 429 || /quota|RESOURCE_EXHAUSTED|billing/i.test(message)) {
    return "Gemini quota is exhausted. Add billing/quota in Google AI Studio or use another API key.";
  }
  if (/API key|permission|auth/i.test(message)) {
    return "Gemini API key is invalid or not allowed to generate content.";
  }
  return "Failed to generate AI questions";
}

app.listen(3000, () => {
  console.log("Server running on port 3000");
});
