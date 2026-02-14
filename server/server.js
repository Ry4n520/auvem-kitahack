// 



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

// Configure Multer for temp storage
const upload = multer({ dest: 'uploads/' });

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

// Ensure uploads directory exists
if (!fs.existsSync('uploads')) {
    fs.mkdirSync('uploads');
}

const apiKey = process.env.GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(apiKey);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

/* =========================
   STRICT MEAL LIST
========================= */
const allowedMeals = [
    "Salmon Rice Bowl",
    "Grilled Chicken Salad",
    "Oatmeal with Berries",
    "Quinoa Vegetable Stir-fry",
    "Greek Yogurt Parfait",
    "Spinach and Mushroom Omelet",
    "Avocado Toast with Egg",
    "Chickpea Salad with Lemon-Tahini Dressing",
    "Grilled Chicken Breast with Steamed Broccoli",
    "Tuna Salad in Lettuce Wraps",
    "Stir-fried Tofu with Bell Peppers and Snap Peas",
    "Roasted Turkey Breast with Mashed Cauliflower",
    "Steamed Shrimp with Garlic and Sautéed Spinach",
    "Brown Rice Bowl with Soft-Boiled Egg and Spinach",
    "Sweet Potato and Black Bean Chili",
    "Mediterranean Chickpea Stew"
];

/* =========================
   BACKEND VALIDATION
========================= */
function validateMeals(jsonResponse) {
    if (
        jsonResponse.analysis &&
        jsonResponse.analysis.dietLifestyle &&
        jsonResponse.analysis.dietLifestyle.diet &&
        Array.isArray(jsonResponse.analysis.dietLifestyle.diet.suggestedMeals)
    ) {
        jsonResponse.analysis.dietLifestyle.diet.suggestedMeals =
            jsonResponse.analysis.dietLifestyle.diet.suggestedMeals
                .filter(meal => allowedMeals.includes(meal.name))
                .slice(0, 3);
    }
}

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

First, EXTRACT all blood test markers.
Then analyze each marker and provide interpretation.

Also generate Diet & Lifestyle recommendations.

CRITICAL RULE — STRICT ENFORCEMENT:

You MUST ONLY choose meal names EXACTLY from the allowed list below.

You are NOT allowed to:
- Modify spelling
- Rephrase names
- Create new meals
- Add additional meals
- Suggest meals outside this list

If no meal is suitable, return an empty array [].

Allowed Meals (exact string match required):
${allowedMeals.map(m => `"${m}"`).join(', ')}

If any suggestedMeals.name is not EXACTLY one of the allowed meals above, the entire response will be considered INVALID.

Return JSON ONLY. No markdown.
`;

        const result = await model.generateContent(prompt);
        const text = result.response.text();
        const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();

        const jsonResponse = JSON.parse(cleanText);

        // STRICT VALIDATION
        validateMeals(jsonResponse);

        saveReport({
            type: 'PDF Upload',
            extracted_markers: jsonResponse.extracted_markers,
            analysis: jsonResponse.analysis
        });

        res.json(jsonResponse);

    } catch (error) {
        console.error("Upload Error:", error);
        res.status(500).json({ error: error.message });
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
Act as an expert clinical advisor.

Analyze these markers:
${JSON.stringify(markers)}

CRITICAL RULE — STRICT ENFORCEMENT:

You MUST ONLY choose meal names EXACTLY from the allowed list below.

You are NOT allowed to:
- Modify spelling
- Rephrase names
- Create new meals
- Add additional meals
- Suggest meals outside this list

If no meal is suitable, return an empty array [].

Allowed Meals (exact string match required):
${allowedMeals.map(m => `"${m}"`).join(', ')}

Return JSON ONLY. No markdown.
`;

        const result = await model.generateContent(prompt);
        const text = result.response.text();
        const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();

        const jsonResponse = JSON.parse(cleanText);

        // STRICT VALIDATION
        validateMeals(jsonResponse);

        saveReport({
            type: 'Manual Entry',
            markers,
            analysis: jsonResponse
        });

        res.json(jsonResponse);

    } catch (error) {
        console.error("Analyze Error:", error);
        res.status(500).json({ error: error.message });
    }
});

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});
