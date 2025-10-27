// js/app.js - Main application logic

// Application State
const state = {
    currentScreen: 'upload',
    document: null,
    placeholders: [],
    userResponses: new Map(),
    currentQuestionIndex: -1,
    originalText: '',
    fileName: '',
    noPlaceholders: false
};

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

/**
 * Initialize application
 */
function init() {
    setupEventListeners();
    showScreen('upload');
}

/**
 * Setup all event listeners
 */
function setupEventListeners() {
    // Upload screen
    const dropZone = document.getElementById('drop-zone');
    const fileInput = document.getElementById('file-input');

    // Click to upload
    dropZone.onclick = function(e) {
        e.preventDefault();
        fileInput.click();
    };

    // Drag and drop
    dropZone.ondragover = function(e) {
        e.preventDefault();
        dropZone.classList.add('drag-over');
    };

    dropZone.ondragleave = function(e) {
        e.preventDefault();
        dropZone.classList.remove('drag-over');
    };

    dropZone.ondrop = function(e) {
        e.preventDefault();
        dropZone.classList.remove('drag-over');
        if (e.dataTransfer.files.length > 0) {
            processFile(e.dataTransfer.files[0]);
        }
    };

    // File input change
    fileInput.onchange = function(e) {
        if (e.target.files.length > 0) {
            processFile(e.target.files[0]);
        }
    };

    // Analysis screen
    document.getElementById('start-filling-btn').onclick = function() {
        if (state.noPlaceholders) {
            showScreen('preview');
        } else {
            state.currentQuestionIndex = -1;
            showScreen('form');
            askNextQuestion();
        }
    };

    document.getElementById('reupload-btn').onclick = resetApp;

    // Form screen
    document.getElementById('next-btn').onclick = handleNext;
    document.getElementById('back-btn').onclick = handleBack;
    document.getElementById('skip-btn').onclick = handleSkip;
    document.getElementById('preview-btn').onclick = function() { showScreen('preview'); };
    document.getElementById('edit-responses-btn').onclick = function() {
        state.currentQuestionIndex = -1;
        showScreen('form');
        askNextQuestion();
    };

    // Enter key in input
    document.getElementById('user-input').onkeypress = function(e) {
        if (e.key === 'Enter') handleNext();
    };

    // Preview screen
    document.getElementById('original-tab').onclick = showOriginalDoc;
    document.getElementById('completed-tab').onclick = showCompletedDoc;
    document.getElementById('download-btn').onclick = handleDownload;
    document.getElementById('reupload-btn-preview').onclick = resetApp;
}

/**
 * Process uploaded file
 */
function processFile(file) {
    hideError('upload-error');

    // Validate file type
    if (!file.name.toLowerCase().endsWith('.docx')) {
        showError('upload-error', 'Please upload a valid .docx file');
        return;
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
        showError('upload-error', 'File size must be less than 10MB');
        return;
    }

    state.fileName = file.name;
    state.document = file;

    showLoading(true);

    // Simulate processing delay
    setTimeout(async () => {
        try {
            const text = await parseDocxFile(file);
            state.originalText = text;
            analyzeDocument(text);
            showLoading(false);
            showScreen('analysis');
        } catch (error) {
            showLoading(false);
            showError('upload-error', 'Could not process document. Please try again.');
        }
    }, 1200);
}

/**
 * Analyze document and extract placeholders
 */
function analyzeDocument(text) {
    const placeholders = extractPlaceholders(text);

    state.placeholders = placeholders.map((key, idx) => ({
        key,
        type: inferFieldType(key),
        position: idx,
        required: true
    }));

    state.noPlaceholders = state.placeholders.length === 0;
}

/**
 * Show/hide screens
 */
function showScreen(screen) {
    state.currentScreen = screen;

    // Hide all screens
    document.querySelectorAll('.screen').forEach(sc => {
        sc.style.display = 'none';
    });

    // Show requested screen
    const screenEl = document.getElementById(screen + '-screen');
    if (screenEl) {
        screenEl.style.display = 'block';

        if (screen === 'analysis') {
            renderAnalysisScreen();
        } else if (screen === 'form') {
            renderFormScreen();
        } else if (screen === 'preview') {
            renderPreviewScreen();
        }
    }
}

/**
 * Render analysis screen
 */
function renderAnalysisScreen() {
    document.getElementById('doc-filename').textContent = state.fileName;
    document.getElementById('doc-size').textContent = formatFileSize(state.document.size);

    const analysisMsg = document.getElementById('analysis-message');
    const startBtn = document.getElementById('start-filling-btn');

    if (state.noPlaceholders) {
        analysisMsg.textContent = '✓ No placeholders detected. This document appears to be already filled.';
        analysisMsg.style.color = '#f57c00';
        startBtn.textContent = 'Preview & Download';
    } else {
        analysisMsg.textContent = `Found ${state.placeholders.length} field${state.placeholders.length !== 1 ? 's' : ''} that need to be filled:`;
        analysisMsg.style.color = '#333';
        startBtn.textContent = 'Start Filling';
    }

    renderDetectedFields();
}

/**
 * Render detected fields
 */
function renderDetectedFields() {
    const container = document.getElementById('detected-fields');
    container.innerHTML = '';

    if (state.noPlaceholders) {
        container.innerHTML = '<p style="text-align: center; color: #999; padding: 20px;">No fields to fill</p>';
        return;
    }

    state.placeholders.forEach((field, idx) => {
        const fieldCard = document.createElement('div');
        fieldCard.className = 'field-card';
        fieldCard.innerHTML = `
            <div class="field-info">
                <div class="field-name">${idx + 1}. ${formatFieldName(field.key)}</div>
                <div class="field-type">${field.type}</div>
            </div>
            <div class="field-badge">${field.required ? 'Required' : 'Optional'}</div>
        `;
        container.appendChild(fieldCard);
    });
}

/**
 * Render form screen
 */
function renderFormScreen() {
    updateProgress();
    document.getElementById('chat-messages').innerHTML = '';
}

/**
 * Ask next question
 */
function askNextQuestion() {
    state.currentQuestionIndex++;

    if (state.currentQuestionIndex >= state.placeholders.length) {
        addSystemMessage('✓ Great! All fields are complete. You can preview your document now.');
        document.getElementById('next-btn').disabled = true;
        document.getElementById('skip-btn').disabled = true;
        document.getElementById('user-input').disabled = true;
        return;
    }

    const currentField = state.placeholders[state.currentQuestionIndex];
    addSystemMessage(`What should I use for "${formatFieldName(currentField.key)}"?`);

    const userInput = document.getElementById('user-input');
    userInput.value = '';
    if (state.userResponses.has(currentField.key)) {
        userInput.value = state.userResponses.get(currentField.key);
    }
    userInput.focus();

    updateProgress();
    updateNavigationButtons();
}

/**
 * Handle next button click
 */
function handleNext() {
    const input = document.getElementById('user-input');
    const value = input.value.trim();

    hideError('input-error');

    if (!value) {
        showError('input-error', 'Please enter a value or click Skip');
        return;
    }

    const currentField = state.placeholders[state.currentQuestionIndex];

    if (!validateInput(value, currentField.type)) {
        showError('input-error', `Please enter a valid ${currentField.type}`);
        return;
    }

    state.userResponses.set(currentField.key, value);
    addUserMessage(value);
    askNextQuestion();
}

/**
 * Handle back button click
 */
function handleBack() {
    if (state.currentQuestionIndex > 0) {
        state.currentQuestionIndex--;

        const chatMessages = document.getElementById('chat-messages');
        if (chatMessages.children.length >= 2) {
            chatMessages.removeChild(chatMessages.lastChild);
            chatMessages.removeChild(chatMessages.lastChild);
        }

        state.currentQuestionIndex--;
        askNextQuestion();
    }
}

/**
 * Handle skip button click
 */
function handleSkip() {
    const currentField = state.placeholders[state.currentQuestionIndex];
    state.userResponses.set(currentField.key, `[${currentField.key}]`);
    addUserMessage('(Skipped)');
    askNextQuestion();
}

/**
 * Add system message to chat
 */
function addSystemMessage(text) {
    const chatMessages = document.getElementById('chat-messages');
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message message-system';
    messageDiv.textContent = text;
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

/**
 * Add user message to chat
 */
function addUserMessage(text) {
    const chatMessages = document.getElementById('chat-messages');
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message message-user';
    messageDiv.textContent = text;
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

/**
 * Update progress bar
 */
function updateProgress() {
    const total = state.placeholders.length;
    const current = Math.min(state.currentQuestionIndex + 1, total);

    document.getElementById('progress-text').textContent = `Question ${current} of ${total}`;

    const percentage = total > 0 ? (current / total) * 100 : 100;
    document.getElementById('progress-fill-thin').style.width = `${percentage}%`;
}

/**
 * Update navigation button states
 */
function updateNavigationButtons() {
    const backBtn = document.getElementById('back-btn');
    const nextBtn = document.getElementById('next-btn');
    const skipBtn = document.getElementById('skip-btn');

    backBtn.disabled = state.currentQuestionIndex === 0;

    if (state.currentQuestionIndex >= state.placeholders.length) {
        nextBtn.disabled = true;
        skipBtn.disabled = true;
    } else {
        nextBtn.disabled = false;
        skipBtn.disabled = false;
    }
}

/**
 * Render preview screen
 */
function renderPreviewScreen() {
    const previewMsg = document.getElementById('preview-extra-message');
    const editBtn = document.getElementById('edit-responses-btn');

    if (state.noPlaceholders) {
        previewMsg.textContent = '✓ No fields were detected to fill. This is your document.';
        previewMsg.style.display = 'block';
        editBtn.style.display = 'none';
    } else {
        previewMsg.style.display = 'none';
        editBtn.style.display = 'inline-flex';
    }

    showOriginalDoc();
}

/**
 * Show original document
 */
function showOriginalDoc() {
    document.getElementById('original-tab').classList.add('active');
    document.getElementById('completed-tab').classList.remove('active');
    document.getElementById('original-preview').style.display = 'block';
    document.getElementById('completed-preview').style.display = 'none';

    const content = document.getElementById('original-content');
    content.innerHTML = highlightPlaceholders(state.originalText, state.placeholders);
}

/**
 * Show completed document
 */
function showCompletedDoc() {
    document.getElementById('original-tab').classList.remove('active');
    document.getElementById('completed-tab').classList.add('active');
    document.getElementById('original-preview').style.display = 'none';
    document.getElementById('completed-preview').style.display = 'block';

    const content = document.getElementById('completed-content');
    content.innerHTML = fillPlaceholders(state.originalText, state.placeholders, state.userResponses);
}

/**
 * Handle download
 */
function handleDownload() {
    showLoading(true);

    try {
        let textContent = state.originalText;

        state.placeholders.forEach(field => {
            const value = state.userResponses.get(field.key) || `[${field.key}]`;
            const patterns = [
                `{{${field.key}}}`,
                `{${field.key}}`,
                `[${field.key}]`
            ];

            patterns.forEach(pattern => {
                textContent = textContent.replace(new RegExp(escapeRegExp(pattern), 'g'), value);
            });
        });

        const blob = new Blob([textContent], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = state.fileName.replace('.docx', '_completed.txt');
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        showLoading(false);
    } catch (error) {
        showLoading(false);
        console.error('Download error:', error);
    }
}

/**
 * Reset application
 */
function resetApp() {
    state.currentScreen = 'upload';
    state.document = null;
    state.placeholders = [];
    state.userResponses = new Map();
    state.currentQuestionIndex = -1;
    state.originalText = '';
    state.fileName = '';
    state.noPlaceholders = false;

    document.getElementById('chat-messages').innerHTML = '';
    document.getElementById('user-input').value = '';
    document.getElementById('user-input').disabled = false;
    document.getElementById('next-btn').disabled = false;
    document.getElementById('skip-btn').disabled = false;

    showScreen('upload');
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', init);
if (document.readyState === 'interactive' || document.readyState === 'complete') {
    init();
}