const { z } = require('zod');

// Schema for blood marker validation
const markerSchema = z.object({
    id: z.string().max(100),
    name: z.string().min(1).max(100).regex(/^[a-zA-Z0-9\s\-\(\)\/µ]+$/, 'Invalid characters in marker name'),
    value: z.number().min(0).max(100000),
    unit: z.string().max(20),
    range: z.object({
        min: z.number().min(0),
        max: z.number().min(0),
    }),
});

const analyzeSchema = z.object({
    markers: z.array(markerSchema).min(1).max(50),
});

/**
 * Middleware factory that validates request body against a Zod schema
 */
const validateBody = (schema) => (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
        const errors = result.error.issues.map(i => `${i.path.join('.')}: ${i.message}`);
        return res.status(400).json({ error: 'Validation failed', details: errors });
    }
    req.body = result.data; // Use parsed/cleaned data
    next();
};

module.exports = { validateBody, analyzeSchema, markerSchema };
