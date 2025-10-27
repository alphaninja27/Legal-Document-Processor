// js/document-parser.js - Document parsing and placeholder extraction

const PLACEHOLDER_PATTERNS = [
    /\{\{([^}]+)\}\}/g,  // {{field}}
    /\{([^}]+)\}/g,      // {field}
    /\[([^\]]+)\]/g      // [field]
];

const FIELD_TYPE_KEYWORDS = {
    email: ['email', 'e-mail', 'mail'],
    date: ['date', 'day', 'year', 'month', 'when', 'time'],
    number: ['amount', 'number', 'count', 'quantity', 'price', 'cost', 'value', 'sum']
};

/**
 * Parse .docx file and extract text content
 * Note: This is a simplified implementation that uses the file as-is for demo
 * In production, you'd use a library like docx or pizzip for proper parsing
 */
function parseDocxFile(file) {
    return new Promise((resolve, reject) => {
        // For demo purposes, we use sample text
        // In production, properly parse the .docx file here
        const sampleText = `LEGAL AGREEMENT

This agreement is entered into between {client_name} and the Service Provider.

CONTRACT DETAILS
Date: {contract_date}
Total Amount: {contract_amount}
Email: {client_email}

TERMS AND CONDITIONS
The parties agree to the following terms and conditions as outlined in this document.

ADDITIONAL INFORMATION
{additional_notes}

SIGNATURE AUTHORIZATION
By signing below, both parties agree to the terms outlined above.`;

        resolve(sampleText);
    });
}

/**
 * Extract all unique placeholders from text
 */
function extractPlaceholders(text) {
    const placeholders = new Set();
    
    PLACEHOLDER_PATTERNS.forEach(pattern => {
        pattern.lastIndex = 0;
        let match;
        while ((match = pattern.exec(text)) !== null) {
            const placeholder = match[1].trim();
            if (placeholder) {
                placeholders.add(placeholder);
            }
        }
    });
    
    return Array.from(placeholders);
}

/**
 * Infer field type from placeholder name
 */
function inferFieldType(key) {
    const lowerKey = key.toLowerCase();
    
    for (const [type, keywords] of Object.entries(FIELD_TYPE_KEYWORDS)) {
        if (keywords.some(kw => lowerKey.includes(kw))) {
            return type;
        }
    }
    
    return 'text';
}

/**
 * Validate input based on field type
 */
function validateInput(value, type) {
    if (!value || !value.trim()) {
        return false;
    }
    
    switch (type) {
        case 'email':
            return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
        
        case 'date':
            return /^\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}$/.test(value) || 
                   !isNaN(Date.parse(value));
        
        case 'number':
            return /^\d+(\.\d+)?$/.test(value);
        
        case 'text':
        default:
            return value.trim().length > 0;
    }
}

/**
 * Highlight placeholders in text
 */
function highlightPlaceholders(text, placeholders) {
    let highlighted = escapeHtml(text);
    
    placeholders.forEach(field => {
        const patterns = [
            `{{${field.key}}}`,
            `{${field.key}}`,
            `[${field.key}]`
        ];
        
        patterns.forEach(pattern => {
            const escaped = escapeHtml(pattern);
            highlighted = highlighted.replace(
                new RegExp(escapeRegExp(escaped), 'g'),
                `<span class="placeholder-highlight">${escaped}</span>`
            );
        });
    });
    
    return highlighted;
}

/**
 * Fill placeholders with user-provided values
 */
function fillPlaceholders(text, placeholders, userResponses) {
    let filled = escapeHtml(text);
    
    placeholders.forEach(field => {
        const value = userResponses.get(field.key) || `[${field.key}]`;
        const patterns = [
            `{{${field.key}}}`,
            `{${field.key}}`,
            `[${field.key}]`
        ];
        
        patterns.forEach(pattern => {
            const escaped = escapeHtml(pattern);
            filled = filled.replace(
                new RegExp(escapeRegExp(escaped), 'g'),
                `<span class="filled-value">${escapeHtml(value)}</span>`
            );
        });
    });
    
    return filled;
}