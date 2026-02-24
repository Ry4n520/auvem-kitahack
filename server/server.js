require('dotenv').config();
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const pdf = require('pdf-extraction');
const logger = require('./config/logger');
const { authenticate } = require('./middleware/auth');
const { apiLimiter, analysisLimiter } = require('./middleware/rateLimiter');
const { validateBody, analyzeSchema } = require('./middleware/validation');

const app = express();
const port = process.env.PORT || 3000;

// --- Middleware ---

// CORS: Restrict to known origins
const allowedOrigins = (process.env.ALLOWED_ORIGINS || 'http://localhost:5173,http://localhost:80,http://localhost')
  .split(',')
  .map(o => o.trim());

app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('Not allowed by CORS'));
  },
}));

app.use(express.json());
app.use(apiLimiter);

// Configure Multer with file size limit (5MB max)
const upload = multer({
  dest: 'uploads/',
  limits: { fileSize: 5 * 1024 * 1024 },
});

// Ensure uploads directory exists
if (!fs.existsSync('uploads')) {
  fs.mkdirSync('uploads');
}

// --- Gemini AI Setup ---

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  logger.fatal('GEMINI_API_KEY is not set. Please configure your .env file.');
  process.exit(1);
}

const genAI = new GoogleGenerativeAI(apiKey);
const model = genAI.getGenerativeModel({
  model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
  generationConfig: {
    responseMimeType: 'application/json',
  },
});

// --- Routes ---

// Health check (public)
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Analysis Endpoint — protected + validated + rate-limited
app.post('/api/analyze', authenticate, analysisLimiter, validateBody(analyzeSchema), async (req, res) => {
  const { markers } = req.body;

  logger.info({ uid: req.user.uid, markerCount: markers.length }, 'Analysis request');

  try {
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
        `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    try {
      const jsonResponse = JSON.parse(text);
      logger.info({ uid: req.user.uid, resultCount: jsonResponse.results?.length }, 'Analysis complete');
      res.json(jsonResponse);
    } catch (parseError) {
      logger.error({ error: parseError.message }, 'Failed to parse Gemini response');
      res.status(500).json({ error: 'Failed to parse AI response.' });
    }
  } catch (error) {
    logger.error({ error: error.message, uid: req.user.uid }, 'Analysis error');
    res.status(500).json({ error: 'An internal error occurred during analysis.' });
  }
});

// Upload Endpoint — protected + rate-limited
app.post('/api/upload', authenticate, analysisLimiter, upload.single('file'), async (req, res) => {
  logger.info({ uid: req.user.uid }, 'Upload request');

  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded.' });
    }

    if (req.file.mimetype !== 'application/pdf') {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ error: 'Only PDF files are supported.' });
    }

    const filePath = req.file.path;
    const dataBuffer = fs.readFileSync(filePath);

    // 1. Extract text from PDF
    let extractedText = '';
    try {
      const pdfData = await pdf(dataBuffer);
      extractedText = pdfData.text;
    } catch (parseErr) {
      logger.error({ error: parseErr.message }, 'PDF parse error');
      fs.unlinkSync(filePath);
      return res.status(500).json({ error: 'Failed to extract text from PDF.' });
    }

    // Cleanup uploaded file
    fs.unlinkSync(filePath);

    if (!extractedText || extractedText.trim().length === 0) {
      return res.status(400).json({ error: 'No text found in PDF. It might be an image-only scan.' });
    }

    // 2. Send extracted text to Gemini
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
        `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    try {
      const jsonResponse = JSON.parse(text);
      logger.info({ uid: req.user.uid, markerCount: jsonResponse.extracted_markers?.length }, 'Upload analysis complete');
      res.json(jsonResponse);
    } catch (parseError) {
      logger.error({ error: parseError.message }, 'Failed to parse Gemini response');
      res.status(500).json({ error: 'Failed to parse AI response.' });
    }
  } catch (error) {
    logger.error({ error: error.message, uid: req.user.uid }, 'Upload error');
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ error: 'An internal error occurred during upload processing.' });
  }
});

// Multer error handler (e.g. file too large)
app.use((err, _req, res, _next) => {
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ error: 'File is too large. Maximum size is 5MB.' });
  }
  logger.error({ error: err.message }, 'Unhandled error');
  res.status(500).json({ error: 'An unexpected error occurred.' });
});

// --- Start Server ---

app.listen(port, () => {
  logger.info({ port }, 'Server started');
});
