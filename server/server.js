require('dotenv').config();
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const pdf = require('pdf-extraction');

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Configure Multer for temp storage (max 20MB)
const upload = multer({ dest: 'uploads/', limits: { fileSize: 20 * 1024 * 1024 } });

// Database File Path
const DB_FILE = path.join(__dirname, 'database.json');

// Initialize DB if not exists
if (!fs.existsSync(DB_FILE)) {
  fs.writeFileSync(DB_FILE, JSON.stringify({ reports: [] }, null, 2));
}

// Helper to save report
const saveReport = (reportData) => {
  try {
    const db = JSON.parse(fs.readFileSync(DB_FILE));
    const newReport = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      ...reportData
    };
    db.reports.unshift(newReport);
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
    return newReport;
  } catch (err) {
    console.error("Save Error:", err);
    return null;
  }
};

/* =========================
   NORMALIZE ANALYSIS
   Ensures every report has all required fields
   so all dashboard pages can display data.
========================= */
function normalizeAnalysis(raw) {
  const a = raw && typeof raw === 'object' ? raw : {};

  if (typeof a.summary !== 'string') {
    a.summary = 'Analysis completed. Review individual markers for details.';
  }
  if (!Array.isArray(a.results)) a.results = [];
  if (!Array.isArray(a.detailedInsights)) a.detailedInsights = [];

  if (!a.dietLifestyle || typeof a.dietLifestyle !== 'object') {
    a.dietLifestyle = {
      diet: { recommendations: [], suggestedMeals: [] },
      exercise: [], sleep: [], lifestyle: []
    };
  }
  const dl = a.dietLifestyle;
  if (!dl.diet || typeof dl.diet !== 'object') {
    dl.diet = { recommendations: [], suggestedMeals: [] };
  }
  if (!Array.isArray(dl.diet.recommendations)) dl.diet.recommendations = [];
  if (!Array.isArray(dl.diet.suggestedMeals)) dl.diet.suggestedMeals = [];
  if (!Array.isArray(dl.exercise)) dl.exercise = [];
  if (!Array.isArray(dl.sleep)) dl.sleep = [];
  if (!Array.isArray(dl.lifestyle)) dl.lifestyle = [];

  return a;
}

// Ensure uploads directory exists
if (!fs.existsSync('uploads')) {
  fs.mkdirSync('uploads');
}

const apiKey = process.env.GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(apiKey);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

/* =========================
   UPLOAD ENDPOINT
========================= */

app.post('/api/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded." });
    }

    const filePath = req.file.path;
    const dataBuffer = fs.readFileSync(filePath);

    let extractedText = "";
    try {
      const pdfData = await pdf(dataBuffer);
      extractedText = pdfData.text;
    } catch (err) {
      fs.unlinkSync(filePath);
      return res.status(500).json({ error: "Failed to extract text from PDF." });
    }

    fs.unlinkSync(filePath);

    if (!extractedText.trim()) {
      return res.status(400).json({ error: "No text found in PDF." });
    }

    const prompt = `
Act as an expert clinical advisor.

Here is the raw text extracted from a blood test report:

"""
${extractedText}
"""

Your job:
1. EXTRACT all blood test markers (name, value, unit, and reference range if available).
2. ANALYZE each marker (Normal, High, Low, or Critical) and explain what it means.
3. Produce a concise CircleDNA-style health summary with **bold** markdown on key medical terms and important values so non-expert users can scan quickly. Keep it to 2-3 short sentences.
4. Create detailed insights grouped by body system. IMPORTANT: You MUST spread insights across these 6 DIFFERENT categories as much as possible: "Nutrition", "Heart Health", "Metabolism", "Immunity", "Hormones", "Other". Produce at least one insight per category where relevant. Do NOT group all findings under "Other" or any single category.
5. Generate diet and lifestyle recommendations that can be shown in UI pages.

Return JSON ONLY (no markdown), in this structure:

{
  "extracted_markers": [
    {
      "id": "generated_unique_id",
      "name": "Marker Name",
      "value": 123,
      "unit": "mg/dL",
      "range": { "min": 0, "max": 100 }
    }
  ],
  "analysis": {
    "summary": "A concise CircleDNA-style summary. Use **bold** markdown around key medical terms and values for easy scanning. Example: 'Your **cholesterol** is healthy, but **Vitamin D** is **low** at 18 ng/mL. Consider **supplementation**.' Keep to 2-3 short sentences.",
    "results": [
      {
        "name": "Marker Name",
        "status": "Normal" | "High" | "Low" | "Critical",
        "analysis": "Brief explanation of what this value means for health.",
        "value": 123,
        "unit": "mg/dL",
        "range": { "min": 0, "max": 100 }
      }
    ],
    "detailedInsights": [
      {
        "category": "Nutrition" | "Heart Health" | "Metabolism" | "Immunity" | "Hormones" | "Other",
        "title": "Insight title",
        "riskLevel": "Low" | "Medium" | "High",
        "explanation": "Detailed description of what we found.",
        "whyItMatters": "Why this matters for long-term health or risk.",
        "simplifiedExplanation": "Very short, simple explanation for non-experts."
      }
    ],
    "dietLifestyle": {
      "diet": {
        "recommendations": [
          {
            "title": "Diet recommendation title",
            "description": "1-2 sentences about what to change in the diet.",
            "steps": ["Concrete step 1", "Concrete step 2", "Concrete step 3"]
          }
        ],
        "suggestedMeals": [
          {
            "name": "Meal name from approved list below",
            "description": "What the meal is and why it helps.",
            "benefits": "Key health benefits of this meal.",
            "searchQuery": "YouTube search query string the user can paste to find recipes."
          }
        ]
      },
      "exercise": [
        {
          "title": "Exercise recommendation title",
          "description": "Short explanation of the recommended activity.",
          "steps": ["Step 1", "Step 2"]
        }
      ],
      "sleep": [
        {
          "title": "Sleep recommendation title",
          "description": "Short explanation of how to improve sleep.",
          "steps": ["Step 1", "Step 2"]
        }
      ],
      "lifestyle": [
        {
          "title": "Lifestyle recommendation title",
          "description": "Short explanation (e.g. stress or habit change).",
          "steps": ["Step 1", "Step 2"]
        }
      ]
    }
  }
}

IMPORTANT MEAL CONSTRAINT: You MUST only suggest meals from this exact approved list (pick the 3-5 most relevant to the user's blood test results). You may rephrase slightly but MUST keep the same core food and meaning:
- Salmon Rice Bowl
- Grilled Chicken Salad
- Oatmeal with Berries
- Quinoa Vegetable Stir-fry
- Greek Yogurt Parfait
- Spinach and Mushroom Omelet
- Avocado Toast with Egg
- Chickpea Salad with Lemon-Tahini Dressing
- Grilled Chicken Breast with Steamed Broccoli
- Tuna Salad in Lettuce Wraps
- Stir-fried Tofu with Bell Peppers and Snap Peas
- Roasted Turkey Breast with Mashed Cauliflower
- Steamed Shrimp with Garlic and Sautéed Spinach
- Brown Rice Bowl with Soft-Boiled Egg and Spinach
- Sweet Potato and Black Bean Chili
- Mediterranean Chickpea Stew
`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();

    let jsonResponse;
    try {
      jsonResponse = JSON.parse(cleanText);
    } catch (parseError) {
      console.error('JSON Parse Error:', parseError);
      console.error('Raw AI text:', cleanText.substring(0, 500));
      return res.status(500).json({ error: 'AI returned invalid JSON. Please try uploading again.' });
    }

    // Normalize so all dashboard pages have the data they need
    const extractedMarkers = Array.isArray(jsonResponse.extracted_markers) ? jsonResponse.extracted_markers : [];
    const normalizedAnalysis = normalizeAnalysis(jsonResponse.analysis || jsonResponse);

    saveReport({
      type: 'PDF Upload',
      extracted_markers: extractedMarkers,
      analysis: normalizedAnalysis
    });

    res.json({ extracted_markers: extractedMarkers, analysis: normalizedAnalysis });

  } catch (error) {
    console.error("Upload Error:", error);
    if (req.file && fs.existsSync(req.file.path)) {
      try { fs.unlinkSync(req.file.path); } catch (_) { }
    }
    const msg = error.code === 'LIMIT_FILE_SIZE'
      ? 'File is too large. Max size is 20MB.'
      : (error.message || 'Upload failed. Please try again.');
    res.status(500).json({ error: msg });
  }
});

/* =========================
   ANALYZE ENDPOINT
========================= */

app.post('/api/analyze', async (req, res) => {
  try {
    const { markers } = req.body;

    if (!markers || !Array.isArray(markers)) {
      return res.status(400).json({ error: "Markers array required." });
    }

    const prompt = `
Act as an expert clinical advisor analyzing blood test markers.

Here are the markers to analyze (JSON):
${JSON.stringify(markers)}

Your job:
1. For each marker, decide if it is Normal, High, Low, or Critical.
2. Explain in clear, non-technical language what that means.
3. Produce a concise CircleDNA-style health summary with **bold** markdown on key medical terms and important values so non-expert users can scan quickly. Keep it to 2-3 short sentences.
4. Create detailed insights grouped by body system. IMPORTANT: You MUST spread insights across these 6 DIFFERENT categories as much as possible: "Nutrition", "Heart Health", "Metabolism", "Immunity", "Hormones", "Other". Produce at least one insight per category where relevant. Do NOT group all findings under "Other" or any single category.
5. Generate practical diet and lifestyle advice that could be shown in a health dashboard.

Return JSON ONLY (no markdown), with this structure:

{
  "summary": "A concise CircleDNA-style summary. Use **bold** markdown around key medical terms and values for easy scanning. Example: 'Your **cholesterol** is healthy, but **Vitamin D** is **low** at 18 ng/mL. Consider **supplementation**.' Keep to 2-3 short sentences.",
  "results": [
    {
      "name": "Glucose",
      "status": "Normal" | "High" | "Low" | "Critical",
      "analysis": "Brief explanation of what this value means for health.",
      "value": 95,
      "unit": "mg/dL",
      "range": { "min": 70, "max": 99 }
    }
  ],
  "detailedInsights": [
    {
      "category": "Nutrition" | "Heart Health" | "Metabolism" | "Immunity" | "Hormones" | "Other",
      "title": "Insight title",
      "riskLevel": "Low" | "Medium" | "High",
      "explanation": "Detailed description of what we found.",
      "whyItMatters": "Why this matters for long-term health or risk.",
      "simplifiedExplanation": "Very short, simple explanation for non-experts."
    }
  ],
  "dietLifestyle": {
    "diet": {
      "recommendations": [
        {
          "title": "Diet recommendation title",
          "description": "1-2 sentences about what to change in the diet.",
          "steps": ["Concrete step 1", "Concrete step 2", "Concrete step 3"]
        }
      ],
      "suggestedMeals": [
        {
          "name": "Meal name from approved list below",
          "description": "What the meal is and why it helps.",
          "benefits": "Key health benefits of this meal.",
          "searchQuery": "YouTube search query string the user can paste to find recipes."
        }
      ]
    },
    "exercise": [
      {
        "title": "Exercise recommendation title",
        "description": "Short explanation of the recommended activity.",
        "steps": ["Step 1", "Step 2"]
      }
    ],
    "sleep": [
      {
        "title": "Sleep recommendation title",
        "description": "Short explanation of how to improve sleep.",
        "steps": ["Step 1", "Step 2"]
      }
    ],
    "lifestyle": [
      {
        "title": "Lifestyle recommendation title",
        "description": "Short explanation (e.g. stress or habit change).",
        "steps": ["Step 1", "Step 2"]
      }
    ]
  }
}

IMPORTANT MEAL CONSTRAINT: You MUST only suggest meals from this exact approved list (pick the 3-5 most relevant to the user's blood test results). You may rephrase slightly but MUST keep the same core food and meaning:
- Salmon Rice Bowl
- Grilled Chicken Salad
- Oatmeal with Berries
- Quinoa Vegetable Stir-fry
- Greek Yogurt Parfait
- Spinach and Mushroom Omelet
- Avocado Toast with Egg
- Chickpea Salad with Lemon-Tahini Dressing
- Grilled Chicken Breast with Steamed Broccoli
- Tuna Salad in Lettuce Wraps
- Stir-fried Tofu with Bell Peppers and Snap Peas
- Roasted Turkey Breast with Mashed Cauliflower
- Steamed Shrimp with Garlic and Sautéed Spinach
- Brown Rice Bowl with Soft-Boiled Egg and Spinach
- Sweet Potato and Black Bean Chili
- Mediterranean Chickpea Stew
`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();

    let jsonResponse;
    try {
      jsonResponse = JSON.parse(cleanText);
    } catch (parseError) {
      console.error('JSON Parse Error:', parseError);
      console.error('Raw AI text:', cleanText.substring(0, 500));
      return res.status(500).json({ error: 'AI returned invalid JSON. Please try again.' });
    }

    // Normalize so all dashboard pages have the data they need
    const normalizedAnalysis = normalizeAnalysis(jsonResponse);

    saveReport({
      type: 'Manual Entry',
      markers,
      analysis: normalizedAnalysis
    });

    res.json(normalizedAnalysis);

  } catch (error) {
    console.error("Analyze Error:", error);
    res.status(500).json({ error: error.message || 'Analysis failed. Please try again.' });
  }
});

/* =========================
   REPORTS API (for dashboard pages)
========================= */

// Helper to load DB
function loadDb() {
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
}

// Get all reports
app.get('/api/reports', (req, res) => {
  try {
    const db = loadDb();
    res.json(db.reports || []);
  } catch (err) {
    console.error('Get reports error:', err);
    res.status(500).json({ error: 'Failed to fetch reports' });
  }
});

// Get latest report
app.get('/api/reports/latest', (req, res) => {
  try {
    const db = loadDb();
    const reports = db.reports || [];
    if (!reports.length) {
      return res.json(null);
    }
    res.json(reports[0]);
  } catch (err) {
    console.error('Get latest report error:', err);
    res.status(500).json({ error: 'Failed to fetch latest report' });
  }
});

// Get report by ID
app.get('/api/reports/:id', (req, res) => {
  try {
    const db = loadDb();
    const reports = db.reports || [];
    const report = reports.find(r => r.id === req.params.id);
    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }
    res.json(report);
  } catch (err) {
    console.error('Get report error:', err);
    res.status(500).json({ error: 'Failed to fetch report' });
  }
});

// Delete report by ID
app.delete('/api/reports/:id', (req, res) => {
  try {
    const db = loadDb();
    const reports = db.reports || [];
    const next = reports.filter(r => r.id !== req.params.id);
    if (next.length === reports.length) {
      return res.status(404).json({ error: 'Report not found' });
    }
    db.reports = next;
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
    res.json({ success: true });
  } catch (err) {
    console.error('Delete report error:', err);
    res.status(500).json({ error: 'Failed to delete report' });
  }
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
