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

// Ensure uploads directory exists
if (!fs.existsSync('uploads')) {
    fs.mkdirSync('uploads');
}

console.log("DEBUG: Env Var Status");
const apiKey = process.env.GEMINI_API_KEY;
console.log("- Key exists:", !!apiKey);
console.log("- Key type:", typeof apiKey);
console.log("- Key length:", apiKey ? apiKey.length : 0);
console.log("- Key start:", apiKey ? apiKey.substring(0, 4) + "****" : "N/A");

// Initialize Gemini
const genAI = new GoogleGenerativeAI(apiKey);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

// Analysis Endpoint (JSON Input)
app.post('/api/analyze', async (req, res) => {
    try {
        const { markers } = req.body;

        if (!markers || !Array.isArray(markers)) {
            return res.status(400).json({ error: "Invalid data format. 'markers' array is required." });
        }

        const prompt = `
            Act as an expert clinical advisor. Analyze the following blood test markers:
            ${JSON.stringify(markers)}

            For each marker, check if it's within normal range (approximate general adult ranges).
            Provide a short, professional interpretation for EACH marker, and a general health summary.
            
            Return the response in this JSON format:
            {
                "results": [
                    {
                        "name": "Marker Name",
                        "status": "Normal" | "High" | "Low" | "Critical",
                        "analysis": "Brief explanation..."
                    }
                ],
                "summary": "Overall health summary..."
            }
            Do not include markdown formatting in the JSON output. Return raw JSON.
        `;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        // Basic cleanup in case model adds ```json ... ```
        const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();

        try {
            const jsonResponse = JSON.parse(cleanText);
            res.json(jsonResponse);
        } catch (parseError) {
            console.error("JSON Parse Error:", parseError);
            res.status(500).json({ error: "Failed to parse AI response", raw: text });
        }

    } catch (error) {
        console.error("Server Error:", error);
        res.status(500).json({ error: error.message });
    }
});

// Upload Endpoint (PDF Text Extraction -> Gemini)
app.post('/api/upload', upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: "No file uploaded." });
        }

        const commonMimeTypes = ['application/pdf'];
        if (!commonMimeTypes.includes(req.file.mimetype)) {
            // Clean up if invalid type (though for now we only support PDF via pdf-parse)
            fs.unlinkSync(req.file.path);
            return res.status(400).json({ error: "Only PDF files are supported for this text extraction method." });
        }

        const filePath = req.file.path;
        const dataBuffer = fs.readFileSync(filePath);

        // 1. Extract Text using pdf-parse (Not AI, just parsing)
        let extractedText = "";
        try {
            const pdfData = await pdf(dataBuffer);
            extractedText = pdfData.text;
        } catch (parseErr) {
            console.error("PDF Parse Error:", parseErr);
            fs.unlinkSync(filePath);
            return res.status(500).json({ error: "Failed to extract text from PDF." });
        }

        // Cleanup local file
        fs.unlinkSync(filePath);

        if (!extractedText || extractedText.trim().length === 0) {
            return res.status(400).json({ error: "No text found in PDF. It might be an image-only scan." });
        }

        // 2. Send Extracted Text to Gemini
        const prompt = `
            Act as an expert clinical advisor. 
            Here is the raw text extracted from a blood test report:
            
            """
            ${extractedText}
            """

            First, EXTRACT all blood test markers from this text.
            Then, for each extracted marker:
            1. Identify the name, value, and unit.
            2. Check if it is within normal range (use the range in the text if available, otherwise general adult ranges).
            3. Provide a short, professional interpretation.
            
            Return the response in this JSON format:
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
                    "results": [
                        {
                            "name": "Marker Name",
                            "status": "Normal" | "High" | "Low" | "Critical",
                            "analysis": "Brief explanation..."
                        }
                    ],
                    "summary": "Overall health summary..."
                }
            }
            Do not include markdown formatting in the JSON output. Return raw JSON.
        `;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();
        const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();

        try {
            const jsonResponse = JSON.parse(cleanText);
            res.json(jsonResponse);
        } catch (parseError) {
            console.error("JSON Parse Error:", parseError);
            res.status(500).json({ error: "Failed to parse AI response", raw: text });
        }

    } catch (error) {
        console.error("Upload/Analyze Error:", error);
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }
        res.status(500).json({ error: error.message });
    }
});

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});
