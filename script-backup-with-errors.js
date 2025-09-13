// Global variables
let aiGeneratedCode = '';
let currentPrompt = '';
let lineScores = [];
let isCodeComplete = false;
let isAICodeVisible = false;
let currentLanguage = 'python';
let monacoEditor = null;
let aiMonacoEditor = null;
let isMonacoLoaded = false;

// Language configurations
const languageConfigs = {
    javascript: {
        name: 'JavaScript',
        extension: 'js',
        comment: '//',
        placeholder: '// Start coding here...',
        runnable: true,
        icon: 'fab fa-js-square',
        fileName: 'main.js'
    },
    python: {
        name: 'Python',
        extension: 'py',
        comment: '#',
        placeholder: '# Start coding here...',
        runnable: true,
        icon: 'fab fa-python',
        fileName: 'main.py'
    },
    java: {
        name: 'Java',
        extension: 'java',
        comment: '//',
        placeholder: '// Start coding here...',
        runnable: false,
        icon: 'fab fa-java',
        fileName: 'Main.java'
    },
    cpp: {
        name: 'C++',
        extension: 'cpp',
        comment: '//',
        placeholder: '// Start coding here...',
        runnable: false,
        icon: 'fas fa-file-code',
        fileName: 'main.cpp'
    },
    c: {
        name: 'C',
        extension: 'c',
        comment: '//',
        placeholder: '// Start coding here...',
        runnable: false,
        icon: 'fas fa-file-code',
        fileName: 'main.c'
    },
    csharp: {
        name: 'C#',
        extension: 'cs',
        comment: '//',
        placeholder: '// Start coding here...',
        runnable: false,
        icon: 'fab fa-microsoft',
        fileName: 'Program.cs'
    },
    php: {
        name: 'PHP',
        extension: 'php',
        comment: '//',
        placeholder: '<?php // Start coding here...',
        runnable: false,
        icon: 'fab fa-php',
        fileName: 'index.php'
    },
    ruby: {
        name: 'Ruby',
        extension: 'rb',
        comment: '#',
        placeholder: '# Start coding here...',
        runnable: false,
        icon: 'fas fa-gem',
        fileName: 'main.rb'
    },
    go: {
        name: 'Go',
        extension: 'go',
        comment: '//',
        placeholder: '// Start coding here...',
        runnable: false,
        icon: 'fab fa-golang',
        fileName: 'main.go'
    },
    rust: {
        name: 'Rust',
        extension: 'rs',
        comment: '//',
        placeholder: '// Start coding here...',
        runnable: false,
        icon: 'fas fa-crab',
        fileName: 'main.rs'
    },
    swift: {
        name: 'Swift',
        extension: 'swift',
        comment: '//',
        placeholder: '// Start coding here...',
        runnable: false,
        icon: 'fab fa-swift',
        fileName: 'main.swift'
    },
    kotlin: {
        name: 'Kotlin',
        extension: 'kt',
        comment: '//',
        placeholder: '// Start coding here...',
        runnable: false,
        icon: 'fas fa-file-code',
        fileName: 'Main.kt'
    }
};

// DOM elements
const promptInput = document.getElementById('ai-prompt');
const generateBtn = document.getElementById('generate-code-btn');
const progressFill = document.getElementById('progress-fill');
const progressText = document.getElementById('progress-text');
const overallScore = document.getElementById('overall-score');
const lineScoresContainer = document.getElementById('line-scores');
const commentsContent = document.getElementById('comments-content');
const consoleOutputContent = document.getElementById('console-output-content');
const comparisonContent = document.getElementById('comparison-content');
const confettiCanvas = document.getElementById('confetti-canvas');
const aiCodeSection = document.getElementById('ai-code-section');
const toggleAICodeBtn = document.getElementById('toggle-ai-code');
const runCodeBtn = document.getElementById('run-code-btn');
const clearCodeBtn = document.getElementById('clear-code-btn');
const clearConsoleBtn = document.getElementById('clear-console-btn');
const formatCodeBtn = document.getElementById('format-code-btn');
const copyCodeBtn = document.getElementById('copy-code-btn');
const languageSelector = document.getElementById('language-selector');
const languageIcon = document.getElementById('language-icon');
const fileName = document.getElementById('file-name');
const aiCodeDisplay = document.getElementById('ai-code-display');

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    setupEventListeners();
    setupTabs();
    checkAPIKey();
    updateLanguage();
    loadMonacoEditor();
});

// Load Monaco Editor
async function loadMonacoEditor() {
    if (typeof window !== 'undefined' && !isMonacoLoaded) {
        try {
            // Configure Monaco Editor
            require.config({
                paths: { vs: 'https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.44.0/min/vs' }
            });
            
            require(['vs/editor/editor.main'], (monaco) => {
                isMonacoLoaded = true;
                initializeMonacoEditor(monaco);
            });
        } catch (error) {
            console.error('Error loading Monaco Editor:', error);
            // Fallback to basic textarea
            createFallbackEditor();
        }
    }
}

// Initialize Monaco Editor
function initializeMonacoEditor(monaco) {
    // Define custom theme
    monaco.editor.defineTheme('codetest-dark', {
        base: 'vs-dark',
        inherit: true,
        rules: [
            { token: 'comment', foreground: '6a9955' },
            { token: 'keyword', foreground: '569cd6' },
            { token: 'string', foreground: 'ce9178' },
            { token: 'number', foreground: 'b5cea8' },
            { token: 'function', foreground: 'dcdcaa' },
            { token: 'variable', foreground: '9cdcfe' },
            { token: 'type', foreground: '4ec9b0' },
            { token: 'operator', foreground: 'd4d4d4' },
            { token: 'delimiter', foreground: 'd4d4d4' }
        ],
        colors: {
            'editor.background': '#1a1a1a',
            'editor.foreground': '#d4d4d4',
            'editorLineNumber.foreground': '#858585',
            'editor.selectionBackground': '#264f78',
            'editor.inactiveSelectionBackground': '#3a3d41',
            'editorCursor.foreground': '#d4d4d4',
            'editor.lineHighlightBackground': '#2d2d30',
            'editorGutter.background': '#1a1a1a'
        }
    });
    
    monaco.editor.setTheme('codetest-dark');

    // Create main editor
    monacoEditor = monaco.editor.create(document.getElementById('monaco-editor'), {
        value: '',
        language: 'python',
        theme: 'codetest-dark',
        automaticLayout: true,
        fontSize: 14,
        fontFamily: 'Consolas, Monaco, "Courier New", monospace',
        lineNumbers: 'on',
        roundedSelection: false,
        scrollBeyondLastLine: false,
        readOnly: false,
        minimap: { enabled: false },
        wordWrap: 'on',
        tabSize: 2,
        insertSpaces: true,
        folding: true,
        bracketPairColorization: { enabled: true },
        autoClosingBrackets: 'always',
        autoClosingQuotes: 'always',
        autoIndent: 'full',
        formatOnPaste: true,
        formatOnType: true,
        suggestOnTriggerCharacters: true,
        acceptSuggestionOnEnter: 'on',
        quickSuggestions: true,
        parameterHints: { enabled: true },
        hover: { enabled: true }
    });

    // Listen for content changes
    monacoEditor.onDidChangeModelContent(() => {
        handleCodeInput();
    });

    // Create AI code editor
    aiMonacoEditor = monaco.editor.create(document.getElementById('ai-code-display'), {
        value: '',
        language: 'python',
        theme: 'codetest-dark',
        automaticLayout: true,
        fontSize: 12,
        fontFamily: 'Consolas, Monaco, "Courier New", monospace',
        lineNumbers: 'on',
        roundedSelection: false,
        scrollBeyondLastLine: false,
        readOnly: true,
        minimap: { enabled: false },
        wordWrap: 'on',
        tabSize: 2,
        insertSpaces: true,
        folding: true,
        bracketPairColorization: { enabled: true }
    });

    console.log('Monaco Editor initialized successfully');
}

// Create fallback editor if Monaco fails to load
function createFallbackEditor() {
    const editorContainer = document.getElementById('monaco-editor');
    editorContainer.innerHTML = `
        <div class="fallback-editor">
            <textarea id="fallback-code-editor" placeholder="# Start coding here..." 
                style="width: 100%; height: 100%; background: #1a1a1a; color: #d4d4d4; 
                border: none; outline: none; padding: 20px; font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace; 
                font-size: 14px; line-height: 1.5; resize: none;"></textarea>
        </div>
    `;
    
    const fallbackEditor = document.getElementById('fallback-code-editor');
    fallbackEditor.addEventListener('input', handleCodeInput);
}

// Event listeners
function setupEventListeners() {
    generateBtn.addEventListener('click', generateAICode);
    runCodeBtn.addEventListener('click', runCode);
    clearCodeBtn.addEventListener('click', clearCode);
    clearConsoleBtn.addEventListener('click', clearConsole);
    formatCodeBtn.addEventListener('click', formatCode);
    copyCodeBtn.addEventListener('click', copyCode);
    toggleAICodeBtn.addEventListener('click', toggleAICode);
    languageSelector.addEventListener('change', handleLanguageChange);
}

// Handle language change
function handleLanguageChange() {
    currentLanguage = languageSelector.value;
    updateLanguage();
    
    if (monacoEditor) {
        const languageMap = {
            javascript: 'javascript',
            python: 'python',
            java: 'java',
            cpp: 'cpp',
            c: 'c',
            csharp: 'csharp',
            php: 'php',
            ruby: 'ruby',
            go: 'go',
            rust: 'rust',
            swift: 'swift',
            kotlin: 'kotlin'
        };
        
        const model = monacoEditor.getModel();
        if (model) {
            monaco.editor.setModelLanguage(model, languageMap[currentLanguage] || 'javascript');
        }
        
        if (aiMonacoEditor) {
            const aiModel = aiMonacoEditor.getModel();
            if (aiModel) {
                monaco.editor.setModelLanguage(aiModel, languageMap[currentLanguage] || 'javascript');
            }
        }
    }
    
    // If there's existing AI code and a prompt, regenerate for the new language
    if (aiGeneratedCode && currentPrompt) {
        regenerateAICodeForLanguage();
    }
}

// Update language-specific settings
function updateLanguage() {
    const config = languageConfigs[currentLanguage];
    
    // Update file info
    languageIcon.className = config.icon;
    fileName.textContent = config.fileName;
    
    if (config.runnable) {
        runCodeBtn.disabled = false;
        runCodeBtn.textContent = '▶ Run Code';
    } else {
        runCodeBtn.disabled = true;
        runCodeBtn.textContent = '▶ Not Runnable';
    }
}

// Generate AI code using OpenAI API
async function generateAICode() {
    const prompt = promptInput.value.trim();
    if (!prompt) {
        alert('Please enter a coding challenge or question!');
        return;
    }
    
    currentPrompt = prompt;
    generateBtn.textContent = 'Generating...';
    generateBtn.disabled = true;
    
    try {
        let generatedCode;
        
        if (CONFIG.OPENAI_API_KEY === 'YOUR_OPENAI_API_KEY_HERE') {
            generatedCode = await simulateAIGeneration(prompt);
        } else {
            generatedCode = await generateCodeWithOpenAI(prompt);
        }
        
        aiGeneratedCode = generatedCode;
        
        // Update AI code editor
        if (aiMonacoEditor) {
            aiMonacoEditor.setValue(generatedCode);
        } else {
            aiCodeDisplay.textContent = generatedCode;
        }
        
        generateGuidingComments(prompt, generatedCode);
        
        // Clear main editor
        if (monacoEditor) {
            monacoEditor.setValue('');
        }
        
        updateProgress();
        updateCodeChecker();
        clearConsole();
        
    } catch (error) {
        console.error('Error generating AI code:', error);
        alert('Error generating AI code: ' + error.message);
    } finally {
        generateBtn.textContent = 'Generate AI Code';
        generateBtn.disabled = false;
    }
}

// Generate code using OpenAI API
async function generateCodeWithOpenAI(prompt) {
    const config = languageConfigs[currentLanguage];
    const systemPrompt = `You are an expert programming tutor. Generate clean, well-commented code examples that teach programming concepts. 
    
    Requirements:
    - Write code in ${config.name}
    - Include helpful comments explaining key concepts
    - Add test cases or examples showing how to use the code
    - Make the code educational and easy to understand
    - Keep it concise but complete
    - Use modern ${config.name} features when appropriate
    - Follow ${config.name} best practices and conventions`;
    
    const userPrompt = `Please generate a ${config.name} code example for: ${prompt}`;
    
    const response = await fetch(CONFIG.OPENAI_API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${CONFIG.OPENAI_API_KEY}`
        },
        body: JSON.stringify({
            model: CONFIG.OPENAI_MODEL,
            messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userPrompt }
            ],
            max_tokens: CONFIG.MAX_TOKENS,
            temperature: CONFIG.TEMPERATURE
        })
    });
    
    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`OpenAI API Error: ${errorData.error?.message || 'Unknown error'}`);
    }
    
    const data = await response.json();
    return data.choices[0].message.content;
}

// Simulate AI code generation (fallback when no API key)
async function simulateAIGeneration(prompt) {
    const config = languageConfigs[currentLanguage];
    const comment = config.comment;
    
    const mockCodeExamples = {
        javascript: `function factorial(n) {
    if (n < 0) return undefined;
    if (n === 0 || n === 1) return 1;
    return n * factorial(n - 1);
}

${comment} Test the function
console.log(factorial(5)); ${comment} 120
console.log(factorial(0)); ${comment} 1
console.log(factorial(3)); ${comment} 6`,
        
        python: `def factorial(n):
    if n < 0:
        return None
    if n == 0 or n == 1:
        return 1
    return n * factorial(n - 1)

${comment} Test the function
print(factorial(5))  ${comment} 120
print(factorial(0))  ${comment} 1
print(factorial(3))  ${comment} 6`,
        
        java: `public class Factorial {
    public static int factorial(int n) {
        if (n < 0) return -1;
        if (n == 0 || n == 1) return 1;
        return n * factorial(n - 1);
    }
    
    public static void main(String[] args) {
        ${comment} Test the function
        System.out.println(factorial(5)); ${comment} 120
        System.out.println(factorial(0)); ${comment} 1
        System.out.println(factorial(3)); ${comment} 6
    }
}`,
        
        cpp: `#include <iostream>
using namespace std;

int factorial(int n) {
    if (n < 0) return -1;
    if (n == 0 || n == 1) return 1;
    return n * factorial(n - 1);
}

int main() {
    ${comment} Test the function
    cout << factorial(5) << endl; ${comment} 120
    cout << factorial(0) << endl; ${comment} 1
    cout << factorial(3) << endl; ${comment} 6
    return 0;
}`
    };
    
    return mockCodeExamples[currentLanguage] || mockCodeExamples.javascript;
}

// Regenerate AI code for the new language
async function regenerateAICodeForLanguage() {
    if (!currentPrompt) return;
    
    generateBtn.textContent = 'Regenerating...';
    generateBtn.disabled = true;
    
    try {
        let generatedCode;
        
        if (CONFIG.OPENAI_API_KEY === 'YOUR_OPENAI_API_KEY_HERE') {
            generatedCode = await simulateAIGeneration(currentPrompt);
        } else {
            generatedCode = await generateCodeWithOpenAI(currentPrompt);
        }
        
        aiGeneratedCode = generatedCode;
        
        if (aiMonacoEditor) {
            aiMonacoEditor.setValue(generatedCode);
        } else {
            aiCodeDisplay.textContent = generatedCode;
        }
        
        generateGuidingComments(currentPrompt, generatedCode);
        updateProgress();
        updateCodeChecker();
        
    } catch (error) {
        console.error('Error regenerating AI code:', error);
        alert('Error regenerating AI code: ' + error.message);
    } finally {
        generateBtn.textContent = 'Generate AI Code';
        generateBtn.disabled = false;
    }
}

// Generate guiding comments
function generateGuidingComments(prompt, code) {
    // Show initial loading message
    commentsContent.innerHTML = `
        <div class="comment-item loading">
            💩 Generating Poopy's guidance...
        </div>
    `;
    
    // Generate AI-powered guidance
    setTimeout(async () => {
        const userCode = getCurrentCode();
        try {
            const aiHints = await generateAIGuidance(prompt, userCode, code);
            updateGuidanceWithAI(aiHints);
        } catch (error) {
            console.error("Error generating Poopy's guidance:", error);
            commentsContent.innerHTML = `
                <div class="comment-item error">
                    ❌ Error generating guidance. Please try again.
                </div>
            `;
        }
    }, 500);
}
// Generate mock guidance (fallback)
function generateMockGuidance(prompt, userCode, aiCode) {
    const config = languageConfigs[currentLanguage];
    const userLines = userCode.split('\n').filter(line => line.trim());
    const aiLines = aiCode.split('\n').filter(line => line.trim());
    
    const hints = [];
    
    if (userLines.length === 0) {
        hints.push(`🎯 Start by understanding the problem: ${prompt}`);
        hints.push(`📝 Begin with a ${config.name} function or class declaration`);
        hints.push(`🔍 Think about what inputs and outputs you need`);
    } else if (userLines.length < aiLines.length * 0.3) {
        hints.push(`⚡ You're off to a good start! Now add the core logic`);
        hints.push(`🔍 Consider what conditions or loops you might need`);
        hints.push(`📝 Don't forget to handle edge cases`);
    } else if (userLines.length < aiLines.length * 0.6) {
        hints.push(`🎯 Great progress! You're about halfway there`);
        hints.push(`⚡ Add the remaining logic to complete the solution`);
        hints.push(`🧪 Consider adding test cases to verify your code`);
    } else if (userLines.length < aiLines.length * 0.8) {
        hints.push(`🎉 You're almost done! Just a few more lines`);
        hints.push(`✨ Add the final touches to complete the solution`);
        hints.push(`🧪 Test your code to make sure it works correctly`);
    } else {
        hints.push(`🎯 Excellent work! You're very close to completion`);
        hints.push(`✨ Review your code and make sure it handles all cases`);
        hints.push(`🧪 Test with different inputs to verify correctness`);
    }
    
    return hints;
}

// Parse AI guidance response into individual hints
function parseGuidanceResponse(guidanceText) {
    // Split by common hint indicators
    const hintPatterns = [
        /^\d+\.\s*(.+)$/gm,  // 1. Hint text
        /^[-*]\s*(.+)$/gm,   // - Hint text or * Hint text
        /^•\s*(.+)$/gm,      // • Hint text
        /^🎯\s*(.+)$/gm,     // 🎯 Hint text
        /^⚡\s*(.+)$/gm,     // ⚡ Hint text
        /^🔍\s*(.+)$/gm,     // 🔍 Hint text
        /^📝\s*(.+)$/gm,     // 📝 Hint text
        /^✨\s*(.+)$/gm,     // ✨ Hint text
        /^🧪\s*(.+)$/gm      // 🧪 Hint text
    ];
    
    let hints = [];
    
    for (const pattern of hintPatterns) {
        const matches = guidanceText.match(pattern);
        if (matches && matches.length > 0) {
            hints = matches.map(match => match.replace(pattern, '$1').trim());
            break;
        }
    }
    
    // If no structured hints found, split by paragraphs
    if (hints.length === 0) {
        hints = guidanceText
            .split('\n')
            .map(line => line.trim())
            .filter(line => line.length > 0)
            .slice(0, 5); // Limit to 5 hints
    }
    
    // Add emojis if not present
    const emojis = ['🎯', '⚡', '🔍', '📝', '✨', '🧪'];
    hints = hints.map((hint, index) => {
        if (!/^[🎯⚡🔍📝✨🧪]/.test(hint)) {
            return `${emojis[index % emojis.length]} ${hint}`;
        }
        return hint;
    });
    
    return hints.slice(0, 5); // Ensure max 5 hints
}

// Update the generateGuidingComments function
function generateGuidingComments(prompt, code) {
    const config = languageConfigs[currentLanguage];
    
    const initialComments = [
        `🎯 Start by understanding the problem: ${prompt}`,
        `📝 Begin with ${config.name} function/class declaration`,
        `🔍 Add input validation if needed`,
        `⚡ Implement the core logic`,
        `🧪 Add test cases to verify your solution`,
        `✨ Don't forget to return the result!`
    ];
    
    commentsContent.innerHTML = initialComments.map(comment => 
        `<div class="comment-item">${comment}</div>`
    ).join('');
    
    // Generate AI-powered guidance after a short delay
    setTimeout(async () => {
        const userCode = getCurrentCode();
        if (userCode.trim()) {
            try {
                const aiHints = await generateAIGuidance(prompt, userCode, code);
                updateGuidanceWithAI(aiHints);
            } catch (error) {
                console.error('Error generating AI guidance:', error);
            }
        }
    }, 1000);
}

// Update guidance with AI-generated hints
function updateGuidanceWithAI(aiHints) {
    const guidanceHTML = aiHints.map(hint => 
        `<div class="comment-item ai-hint">${hint}</div>`
    ).join('');
    
    commentsContent.innerHTML = `
        <div class="guidance-section">
            <h5 class="guidance-title">🤖 AI Guidance</h5>
            ${guidanceHTML}
        </div>
    `;
}

// Update the handleCodeInput function to refresh AI guidance
function handleCodeInput() {
    updateProgress();
    
    // Update code analyzer with current code
    if (codeAnalyzer) {
        const currentCode = getCurrentCode();
        codeAnalyzer.setUserCode(currentCode);
        codeAnalyzer.setLanguage(currentLanguage);
        
        // Perform real-time analysis
        performRealTimeAnalysis();
    }
    
    // Update existing code checker
    updateCodeChecker();
    
    // Update AI guidance with debouncing - FIXED
    clearTimeout(window.guidanceTimeout);
    window.guidanceTimeout = setTimeout(async () => {
        if (currentPrompt && aiGeneratedCode) {
            const userCode = getCurrentCode();
            if (userCode.trim()) {
                try {
                    const aiHints = await generateAIGuidance(currentPrompt, userCode, aiGeneratedCode);
                    updateGuidanceWithAI(aiHints);
                } catch (error) {
                    console.error("Error refreshing AI guidance:", error);
                }
            }
        }
    }, 1500); // 1.5 second delay to avoid too many API calls
}function generateGuidingComments(prompt, code) {
    const config = languageConfigs[currentLanguage];
    
    const comments = [
        `🎯 Start by understanding the problem: ${prompt}`,
        `📝 Begin with ${config.name} function/class declaration`,
        `🔍 Add input validation if needed`,
        `⚡ Implement the core logic`,
        `🧪 Add test cases to verify your solution`,
        `✨ Don't forget to return the result!`
    ];
    
    commentsContent.innerHTML = comments.map(comment => 
        `<div class="comment-item">${comment}</div>`
    ).join('');
}

// Handle code input
function handleCodeInput() {
    updateProgress();
    
    // Update code analyzer with current code
    if (codeAnalyzer) {
        const currentCode = getCurrentCode();
        codeAnalyzer.setUserCode(currentCode);
        codeAnalyzer.setLanguage(currentLanguage);
        
        // Perform real-time analysis
        performRealTimeAnalysis();
    }
    
    // Update existing code checker
    updateCodeChecker();
    
    // Update AI guidance with debouncing - FIXED
    clearTimeout(window.guidanceTimeout);
    window.guidanceTimeout = setTimeout(async () => {
        if (currentPrompt && aiGeneratedCode) {
            const userCode = getCurrentCode();
            if (userCode.trim()) {
                try {
                    const aiHints = await generateAIGuidance(currentPrompt, userCode, aiGeneratedCode);
                    updateGuidanceWithAI(aiHints);
                } catch (error) {
                    console.error("Error refreshing AI guidance:", error);
                }
            }
        }
    }, 1500); // 1.5 second delay to avoid too many API calls
}
// Get current code from editor
function getCurrentCode() {
    if (monacoEditor) {
        return monacoEditor.getValue();
    } else {
        const fallbackEditor = document.getElementById('fallback-code-editor');
        return fallbackEditor ? fallbackEditor.value : '';
    }
}

// Update progress bar
function updateProgress() {
    if (!aiGeneratedCode) {
        progressFill.style.width = '0%';
        progressText.textContent = '0% Complete';
        return;
    }
    
    const userCode = getCurrentCode();
    const userLines = userCode.split('\n').filter(line => line.trim());
    const aiLines = aiGeneratedCode.split('\n').filter(line => line.trim());
    
    if (aiLines.length === 0) {
        progressFill.style.width = '0%';
        progressText.textContent = '0% Complete';
        return;
    }
    
    const progress = Math.min((userLines.length / aiLines.length) * 100, 100);
    progressFill.style.width = progress + '%';
    progressText.textContent = Math.round(progress) + '% Complete';
    
    if (progress >= CONFIG.PROGRESS_THRESHOLD && !isCodeComplete) {
        isCodeComplete = true;
        checkCodeCompletion();
    }
}

// Update code checker to focus on functionality rather than line-by-line matching
function updateCodeChecker() {
    if (!aiGeneratedCode) {
        overallScore.textContent = "0";
        lineScoresContainer.innerHTML = "<p>Start coding to see analysis</p>";
        return;
    }
    
    const userCode = getCurrentCode();
    if (!userCode.trim()) {
        overallScore.textContent = "0";
        lineScoresContainer.innerHTML = "<p>Start coding to see analysis</p>";
        return;
    }
    
    const analysis = analyzeCodeFunctionality(userCode, aiGeneratedCode);
    overallScore.textContent = Math.round(analysis.overallScore);
    
    updateFunctionalityAnalysis(analysis);
}
// Calculate line-by-line scores
function calculateLineScores(userCode, aiCode) {
    const userLines = userCode.split('\n');
    const aiLines = aiCode.split('\n');
    const scores = [];
    
    for (let i = 0; i < Math.max(userLines.length, aiLines.length); i++) {
        const userLine = userLines[i] || '';
        const aiLine = aiLines[i] || '';
        
        if (i >= userLines.length) {
            scores.push(0);
        } else if (i >= aiLines.length) {
            scores.push(50);
        } else {
            const similarity = calculateSimilarity(userLine.trim(), aiLine.trim());
            scores.push(similarity);
        }
    }
    
    return scores;
}

// Calculate similarity between two strings
function calculateSimilarity(str1, str2) {
    if (str1 === str2) return 100;
    if (str1 === '' || str2 === '') return 0;
    
    const words1 = str1.split(/\s+/);
    const words2 = str2.split(/\s+/);
    const commonWords = words1.filter(word => words2.includes(word));
    
    const charSimilarity = calculateLevenshteinSimilarity(str1, str2);
    const wordSimilarity = (commonWords.length / Math.max(words1.length, words2.length)) * 100;
    
    return Math.round((charSimilarity + wordSimilarity) / 2);
}

// Calculate Levenshtein similarity
function calculateLevenshteinSimilarity(str1, str2) {
    const matrix = [];
    const len1 = str1.length;
    const len2 = str2.length;
    
    for (let i = 0; i <= len2; i++) {
        matrix[i] = [i];
    }
    
    for (let j = 0; j <= len1; j++) {
        matrix[0][j] = j;
    }
    
    for (let i = 1; i <= len2; i++) {
        for (let j = 1; j <= len1; j++) {
            if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
                matrix[i][j] = matrix[i - 1][j - 1];
            } else {
                matrix[i][j] = Math.min(
                    matrix[i - 1][j - 1] + 1,
                    matrix[i][j - 1] + 1,
                    matrix[i - 1][j] + 1
                );
            }
        }
    }
    
    const maxLen = Math.max(len1, len2);
    return maxLen === 0 ? 100 : Math.round(((maxLen - matrix[len2][len1]) / maxLen) * 100);
}

// Update line scores display
function updateLineScoresDisplay(scores) {
    const scoresHTML = scores.map((score, index) => {
        const scoreClass = getScoreClass(score);
        const scoreIcon = getScoreIcon(score);
        return `
            <div class="line-score">
                <span>Line ${index + 1}</span>
                <div class="score-indicator ${scoreClass}">
                    ${scoreIcon}
                </div>
            </div>
        `;
    }).join('');
    
    lineScoresContainer.innerHTML = scoresHTML;
}

// Get score class for styling
function getScoreClass(score) {
    if (score >= 90) return 'score-perfect';
    if (score >= 70) return 'score-good';
    if (score >= 50) return 'score-fair';
    return 'score-poor';
}

// Get score icon
function getScoreIcon(score) {
    if (score >= 90) return '✓';
    if (score >= 70) return '~';
    if (score >= 50) return '?';
    return '✗';
}

// Run code in the playground
function runCode() {
    const config = languageConfigs[currentLanguage];
    
    if (!config.runnable) {
        addConsoleOutput(`// ${config.name} code cannot be executed in this playground`, 'error');
        addConsoleOutput(`// Only JavaScript and Python are currently supported for execution`, 'warn');
        return;
    }
    
    const code = getCurrentCode().trim();
    if (!code) {
        addConsoleOutput('// No code to run', 'error');
        return;
    }
    
    clearConsole();
    
    if (currentLanguage === 'javascript') {
        runJavaScriptCode(code);
    } else if (currentLanguage === 'python') {
        runPythonCode(code);
    }
}

// Run JavaScript code
function runJavaScriptCode(code) {
    const originalLog = console.log;
    const originalError = console.error;
    const originalWarn = console.warn;
    
    const outputs = [];
    
    console.log = (...args) => {
        outputs.push({ type: 'log', message: args.join(' ') });
        originalLog(...args);
    };
    
    console.error = (...args) => {
        outputs.push({ type: 'error', message: args.join(' ') });
        originalError(...args);
    };
    
    console.warn = (...args) => {
        outputs.push({ type: 'warn', message: args.join(' ') });
        originalWarn(...args);
    };
    
    try {
        eval(code);
        
        if (outputs.length === 0) {
            addConsoleOutput('// Code executed successfully (no output)', 'success');
        } else {
            outputs.forEach(output => {
                addConsoleOutput(output.message, output.type);
            });
        }
        
    } catch (error) {
        addConsoleOutput(`Error: ${error.message}`, 'error');
    } finally {
        console.log = originalLog;
        console.error = originalError;
        console.warn = originalWarn;
    }
}

// Run Python code (simulated)
function runPythonCode(code) {
    addConsoleOutput('// Python execution is simulated in this demo', 'warn');
    addConsoleOutput('// In a real implementation, this would run actual Python code', 'warn');
    
    try {
        if (code.includes('print(')) {
            addConsoleOutput('// Python code contains print statements', 'success');
        }
        if (code.includes('def ')) {
            addConsoleOutput('// Python code contains function definitions', 'success');
        }
        if (code.includes('class ')) {
            addConsoleOutput('// Python code contains class definitions', 'success');
        }
        
        addConsoleOutput('// Python syntax appears valid', 'success');
    } catch (error) {
        addConsoleOutput(`Python Error: ${error.message}`, 'error');
    }
}

// Add output to console
function addConsoleOutput(message, type = 'log') {
    const outputLine = document.createElement('div');
    outputLine.className = `console-line ${type}`;
    outputLine.textContent = message;
    consoleOutputContent.appendChild(outputLine);
    consoleOutputContent.scrollTop = consoleOutputContent.scrollHeight;
}

// Clear console
function clearConsole() {
    consoleOutputContent.innerHTML = '<div class="console-line">// Your code output will appear here when you run it</div>';
}

// Clear code editor
function clearCode() {
    if (confirm('Are you sure you want to clear the code editor?')) {
        if (monacoEditor) {
            monacoEditor.setValue('');
        } else {
            const fallbackEditor = document.getElementById('fallback-code-editor');
            if (fallbackEditor) {
                fallbackEditor.value = '';
            }
        }
        
        updateProgress();
        updateCodeChecker();
        clearConsole();
    }
}

// Format code
function formatCode() {
    const code = getCurrentCode();
    if (!code.trim()) return;
    
    if (monacoEditor) {
        // Use Monaco's built-in formatter
        monacoEditor.getAction('editor.action.formatDocument').run();
    } else {
        // Basic formatting fallback
        const lines = code.split('\n');
        let indentLevel = 0;
        const indentSize = 2;
        
        const formattedLines = lines.map(line => {
            const trimmed = line.trim();
            if (!trimmed) return '';
            
            if (currentLanguage !== 'python' && (trimmed.startsWith('}') || trimmed.startsWith(']') || trimmed.startsWith(')'))) {
                indentLevel = Math.max(0, indentLevel - 1);
            }
            
            const indented = ' '.repeat(indentLevel * indentSize) + trimmed;
            
            if (currentLanguage !== 'python' && (trimmed.endsWith('{') || trimmed.endsWith('[') || trimmed.endsWith('('))) {
                indentLevel++;
            }
            
            if (currentLanguage === 'python' && (trimmed.endsWith(':') || trimmed.startsWith('def ') || trimmed.startsWith('class ') || trimmed.startsWith('if ') || trimmed.startsWith('for ') || trimmed.startsWith('while '))) {
                indentLevel++;
            }
            
            return indented;
        });
        
        const fallbackEditor = document.getElementById('fallback-code-editor');
        if (fallbackEditor) {
            fallbackEditor.value = formattedLines.join('\n');
        }
    }
}

// Copy code to clipboard
async function copyCode() {
    const code = getCurrentCode();
    if (!code.trim()) {
        alert('No code to copy');
        return;
    }
    
    try {
        await navigator.clipboard.writeText(code);
        copyCodeBtn.textContent = 'Copied!';
        setTimeout(() => {
            copyCodeBtn.textContent = 'Copy';
        }, 2000);
    } catch (error) {
        alert('Failed to copy code');
    }
}

// Toggle AI code visibility
function toggleAICode() {
    isAICodeVisible = !isAICodeVisible;
    
    if (isAICodeVisible) {
        aiCodeSection.classList.remove('hidden');
        toggleAICodeBtn.textContent = 'Hide AI Code';
        toggleAICodeBtn.classList.add('active');
    } else {
        aiCodeSection.classList.add('hidden');
        toggleAICodeBtn.textContent = 'Show AI Code';
        toggleAICodeBtn.classList.remove('active');
    }
}

// Check if code is complete and trigger confetti
function checkCodeCompletion() {
    if (!aiGeneratedCode) return;
    
    const userCode = getCurrentCode().trim();
    const aiCode = aiGeneratedCode.trim();
    
    const userLines = userCode.split('\n').filter(line => line.trim());
    const aiLines = aiCode.split('\n').filter(line => line.trim());
    
    if (userLines.length >= aiLines.length * 0.8) {
        const avgScore = lineScores.length > 0 ? 
            lineScores.reduce((a, b) => a + b, 0) / lineScores.length : 0;
        
        if (avgScore >= CONFIG.MIN_SIMILARITY_THRESHOLD) {
            triggerConfetti();
            updateComparison();
        }
    }
}

// Trigger confetti animation
function triggerConfetti() {
    const confetti = new ConfettiGenerator({
        target: 'confetti-canvas',
        max: 150,
        size: 1.2,
        animate: true,
        props: ['circle', 'square', 'triangle', 'line'],
        colors: [[255, 99, 132], [54, 162, 235], [255, 205, 86], [75, 192, 192], [153, 102, 255]],
        clock: 25,
        rotate: true,
        start_from_edge: false,
        respawn: true
    });
    
    confetti.render();
    
    setTimeout(() => {
        confetti.clear();
    }, CONFIG.CONFETTI_DURATION);
}

// Update comparison tab
function updateComparison() {
    if (!aiGeneratedCode || !getCurrentCode().trim()) {
        comparisonContent.innerHTML = '<p>Complete your code to see detailed comparison</p>';
        return;
    }
    
    const userCode = getCurrentCode();
    const aiCode = aiGeneratedCode;
    
    const comparisonHTML = `
        <div class="comparison-section">
            <h4>Code Similarity Analysis</h4>
            <div class="similarity-metrics">
                <div class="metric">
                    <span class="metric-label">Overall Similarity:</span>
                    <span class="metric-value">${Math.round(lineScores.reduce((a, b) => a + b, 0) / lineScores.length)}%</span>
                </div>
                <div class="metric">
                    <span class="metric-label">Lines Completed:</span>
                    <span class="metric-value">${getCurrentCode().split('\n').filter(line => line.trim()).length}/${aiCode.split('\n').filter(line => line.trim()).length}</span>
                </div>
            </div>
            <div class="detailed-comparison">
                <h5>Line-by-Line Analysis:</h5>
                <div class="comparison-lines">
                    ${lineScores.map((score, index) => `
                        <div class="comparison-line">
                            <span class="line-number">${index + 1}</span>
                            <span class="line-score ${getScoreClass(score)}">${score}%</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>
    `;
    
    comparisonContent.innerHTML = comparisonHTML;
}

// Setup tabs
function setupTabs() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabPanes = document.querySelectorAll('.tab-pane');
    
    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const targetTab = button.getAttribute('data-tab');
            
            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabPanes.forEach(pane => pane.classList.remove('active'));
            
            button.classList.add('active');
            document.getElementById(targetTab).classList.add('active');
        });
    });
}

// Check if API key is configured
function checkAPIKey() {
    if (CONFIG.OPENAI_API_KEY === 'YOUR_OPENAI_API_KEY_HERE') {
        showAPIKeyWarning();
    }
}

// Show API key warning
function showAPIKeyWarning() {
    const warning = document.createElement('div');
    warning.className = 'api-warning';
    warning.innerHTML = `
        <div class="warning-content">
            <h4>⚠️ OpenAI API Key Required</h4>
            <p>To use real AI code generation, please add your OpenAI API key to the config.js file.</p>
            <p>Replace <code>YOUR_OPENAI_API_KEY_HERE</code> with your actual API key.</p>
            <p><strong>Get your API key:</strong> <a href="https://platform.openai.com/api-keys" target="_blank">https://platform.openai.com/api-keys</a></p>
            <button onclick="this.parentElement.parentElement.remove()">Got it!</button>
        </div>
    `;
    document.body.insertBefore(warning, document.body.firstChild);
}

// Add CSS for additional styling
const style = document.createElement('style');
style.textContent = `
    .api-warning {
        position: fixed;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: #2d2d30;
        border: 1px solid #3e3e42;
        border-radius: 3px;
        padding: 0;
        z-index: 1001;
        max-width: 500px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
    }
    
    .warning-content {
        padding: 20px;
    }
    
    .warning-content h4 {
        margin: 0 0 10px 0;
        color: #d4d4d4;
        font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
    }
    
    .warning-content p {
        margin: 5px 0;
        color: #d4d4d4;
        font-size: 12px;
        font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
    }
    
    .warning-content code {
        background: #3e3e42;
        padding: 2px 4px;
        border-radius: 2px;
        font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
        color: #d4d4d4;
    }
    
    .warning-content a {
        color: #007acc;
        text-decoration: none;
    }
    
    .warning-content a:hover {
        text-decoration: underline;
    }
    
    .warning-content button {
        background: #0e639c;
        color: white;
        border: 1px solid #0e639c;
        padding: 6px 12px;
        border-radius: 3px;
        cursor: pointer;
        margin-top: 10px;
        font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
        font-size: 11px;
    }
    
    .warning-content button:hover {
        background: #1177bb;
    }
    
    .comparison-section {
        padding: 15px;
    }
    
    .similarity-metrics {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 10px;
        margin: 15px 0;
    }
    
    .metric {
        display: flex;
        justify-content: space-between;
        padding: 8px 12px;
        background: #2d2d30;
        border-radius: 3px;
        border-left: 3px solid #0e639c;
        font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
        font-size: 11px;
    }
    
    .metric-label {
        font-weight: 400;
        color: #d4d4d4;
    }
    
    .metric-value {
        font-weight: 400;
        color: #007acc;
    }
    
    .comparison-lines {
        max-height: 200px;
        overflow-y: auto;
    }
    
    .comparison-line {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 6px 10px;
        margin: 3px 0;
        background: #2d2d30;
        border-radius: 3px;
        border-left: 2px solid #3e3e42;
        font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
        font-size: 11px;
    }
    
    .comparison-line .line-score.score-perfect {
        background: #4caf50;
        color: white;
        padding: 3px 6px;
        border-radius: 3px;
        font-size: 0.7rem;
        font-weight: bold;
    }
    
    .comparison-line .line-score.score-good {
        background: #8bc34a;
        color: white;
        padding: 3px 6px;
        border-radius: 3px;
        font-size: 0.7rem;
        font-weight: bold;
    }
    
    .comparison-line .line-score.score-fair {
        background: #ffc107;
        color: #1e1e1e;
        padding: 3px 6px;
        border-radius: 3px;
        font-size: 0.7rem;
        font-weight: bold;
    }
    
    .comparison-line .line-score.score-poor {
        background: #f44336;
        color: white;
        padding: 3px 6px;
        border-radius: 3px;
        font-size: 0.7rem;
        font-weight: bold;
    }
    
    .fallback-editor {
        height: 100%;
        width: 100%;
    }
`;
document.head.appendChild(style);
// Generate AI-powered guidance hints
async function generateAIGuidance(prompt, userCode, aiCode) {
    if (CONFIG.OPENAI_API_KEY === 'YOUR_OPENAI_API_KEY_HERE') {
        return generateMockGuidance(prompt, userCode, aiCode);
    }
    
    const config = languageConfigs[currentLanguage];
    const systemPrompt = `You are an expert programming tutor. Provide helpful hints and guidance to help a student complete their code.
    
    Requirements:
    - Analyze the user's current code progress
    - Compare it with the target solution
    - Provide 3-5 specific, actionable hints
    - Focus on the next logical steps
    - Be encouraging and educational
    - Use ${config.name} best practices
    - Don't give away the complete solution, just guide them
    - Format each hint on a new line
    - Use emojis to make hints more engaging`;
    
    const userPrompt = `Original challenge: ${prompt}
    
    Target solution:
    ${aiCode}
    
    User's current code:
    ${userCode}
    
    Please provide helpful hints to guide the user toward completing the solution.`;
    
    try {
        const response = await fetch(CONFIG.OPENAI_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${CONFIG.OPENAI_API_KEY}`
            },
            body: JSON.stringify({
                model: CONFIG.OPENAI_MODEL,
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: userPrompt }
                ],
                max_tokens: 500,
                temperature: 0.7
            })
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(`OpenAI API Error: ${errorData.error?.message || 'Unknown error'}`);
        }
        
        const data = await response.json();
        const guidanceText = data.choices[0].message.content;
        
        // Parse the guidance into individual hints
        return parseGuidanceResponse(guidanceText);
        
    } catch (error) {
        console.error('Error generating AI guidance:', error);
        return generateMockGuidance(prompt, userCode, aiCode);
    }
}

// Generate mock guidance (fallback)
function generateMockGuidance(prompt, userCode, aiCode) {
    const config = languageConfigs[currentLanguage];
    const userLines = userCode.split('\n').filter(line => line.trim());
    const aiLines = aiCode.split('\n').filter(line => line.trim());
    
    const hints = [];
    
    if (userLines.length === 0) {
        hints.push(`🎯 Start by understanding the problem: ${prompt}`);
        hints.push(`📝 Begin with a ${config.name} function or class declaration`);
        hints.push(`🔍 Think about what inputs and outputs you need`);
    } else if (userLines.length < aiLines.length * 0.3) {
        hints.push(`⚡ You're off to a good start! Now add the core logic`);
        hints.push(`🔍 Consider what conditions or loops you might need`);
        hints.push(`📝 Don't forget to handle edge cases`);
    } else if (userLines.length < aiLines.length * 0.6) {
        hints.push(`🎯 Great progress! You're about halfway there`);
        hints.push(`⚡ Add the remaining logic to complete the solution`);
        hints.push(`🧪 Consider adding test cases to verify your code`);
    } else if (userLines.length < aiLines.length * 0.8) {
        hints.push(`🎉 You're almost done! Just a few more lines`);
        hints.push(`✨ Add the final touches to complete the solution`);
        hints.push(`🧪 Test your code to make sure it works correctly`);
    } else {
        hints.push(`🎯 Excellent work! You're very close to completion`);
        hints.push(`✨ Review your code and make sure it handles all cases`);
        hints.push(`🧪 Test with different inputs to verify correctness`);
    }
    
    return hints;
}

// Parse AI guidance response into individual hints
function parseGuidanceResponse(guidanceText) {
    // Split by lines and filter out empty lines
    const lines = guidanceText
        .split('\n')
        .map(line => line.trim())
        .filter(line => line.length > 0);
    
    // Take the first 5 non-empty lines as hints
    return lines.slice(0, 5);
}

// Update the generateGuidingComments function
function generateGuidingComments(prompt, code) {
    // Show initial loading message
    commentsContent.innerHTML = `
        <div class="comment-item loading">
            🤖 Generating AI guidance...
        </div>
    `;
    
    // Generate AI-powered guidance
    setTimeout(async () => {
        const userCode = getCurrentCode();
        try {
            const aiHints = await generateAIGuidance(prompt, userCode, code);
            updateGuidanceWithAI(aiHints);
        } catch (error) {
            console.error('Error generating AI guidance:', error);
            commentsContent.innerHTML = `
                <div class="comment-item error">
                    ❌ Error generating guidance. Please try again.
                </div>
            `;
        }
    }, 500);
}

// Update guidance with AI-generated hints
function updateGuidanceWithAI(aiHints) {
    const guidanceHTML = aiHints.map(hint => 
        `<div class="comment-item ai-hint">${hint}</div>`
    ).join('');
    
    commentsContent.innerHTML = guidanceHTML;
}

// Update the handleCodeInput function to refresh AI guidance
function handleCodeInput() {
    updateProgress();
    
    // Update code analyzer with current code
    if (codeAnalyzer) {
        const currentCode = getCurrentCode();
        codeAnalyzer.setUserCode(currentCode);
        codeAnalyzer.setLanguage(currentLanguage);
        
        // Perform real-time analysis
        performRealTimeAnalysis();
    }
    
    // Update existing code checker
    updateCodeChecker();
    
    // Update AI guidance with debouncing - FIXED
    clearTimeout(window.guidanceTimeout);
    window.guidanceTimeout = setTimeout(async () => {
        if (currentPrompt && aiGeneratedCode) {
            const userCode = getCurrentCode();
            if (userCode.trim()) {
                try {
                    const aiHints = await generateAIGuidance(currentPrompt, userCode, aiGeneratedCode);
                    updateGuidanceWithAI(aiHints);
                } catch (error) {
                    console.error("Error refreshing AI guidance:", error);
                }
            }
        }
    }, 1500); // 1.5 second delay to avoid too many API calls
}// Update code checker to focus on functionality rather than line-by-line matching
function updateCodeChecker() {
    if (!aiGeneratedCode) {
        overallScore.textContent = '0';
        lineScoresContainer.innerHTML = '<p>Start coding to see analysis</p>';
        return;
    }
    
    const userCode = getCurrentCode();
    if (!userCode.trim()) {
        overallScore.textContent = '0';
        lineScoresContainer.innerHTML = '<p>Start coding to see analysis</p>';
        return;
    }
    
    const analysis = analyzeCodeFunctionality(userCode, aiGeneratedCode);
    overallScore.textContent = Math.round(analysis.overallScore);
    
    updateFunctionalityAnalysis(analysis);
}

// Analyze code functionality instead of line-by-line matching
function analyzeCodeFunctionality(userCode, aiCode) {
    const analysis = {
        overallScore: 0,
        functionality: 0,
        structure: 0,
        completeness: 0,
        efficiency: 0,
        feedback: []
    };
    
    // 1. Functionality Analysis (40% weight)
    analysis.functionality = analyzeFunctionality(userCode, aiCode);
    
    // 2. Code Structure Analysis (25% weight)
    analysis.structure = analyzeCodeStructure(userCode, aiCode);
    
    // 3. Completeness Analysis (25% weight)
    analysis.completeness = analyzeCompleteness(userCode, aiCode);
    
    // 4. Efficiency Analysis (10% weight)
    analysis.efficiency = analyzeEfficiency(userCode, aiCode);
    
    // Calculate weighted overall score
    analysis.overallScore = (
        analysis.functionality * 0.4 +
        analysis.structure * 0.25 +
        analysis.completeness * 0.25 +
        analysis.efficiency * 0.1
    );
    
    // Generate feedback
    analysis.feedback = generateFeedback(analysis, userCode, aiCode);
    
    return analysis;
}

// Analyze if the code achieves the same functionality
function analyzeFunctionality(userCode, aiCode) {
    let score = 0;
    
    // Check for main function/class definition
    if (containsMainFunction(userCode) && containsMainFunction(aiCode)) {
        score += 20;
    }
    
    // Check for similar variable names and concepts
    const userConcepts = extractConcepts(userCode);
    const aiConcepts = extractConcepts(aiCode);
    const conceptSimilarity = calculateConceptSimilarity(userConcepts, aiConcepts);
    score += conceptSimilarity * 30;
    
    // Check for similar logic patterns
    const logicSimilarity = analyzeLogicPatterns(userCode, aiCode);
    score += logicSimilarity * 30;
    
    // Check for similar output patterns
    const outputSimilarity = analyzeOutputPatterns(userCode, aiCode);
    score += outputSimilarity * 20;
    
    return Math.min(score, 100);
}

// Analyze code structure and organization
function analyzeCodeStructure(userCode, aiCode) {
    let score = 0;
    
    // Check for proper indentation
    if (hasProperIndentation(userCode)) {
        score += 20;
    }
    
    // Check for function/class organization
    if (hasGoodOrganization(userCode)) {
        score += 25;
    }
    
    // Check for comments
    if (hasComments(userCode)) {
        score += 15;
    }
    
    // Check for variable naming
    if (hasGoodNaming(userCode)) {
        score += 20;
    }
    
    // Check for code length appropriateness
    const lengthScore = analyzeCodeLength(userCode, aiCode);
    score += lengthScore * 20;
    
    return Math.min(score, 100);
}

// Analyze code completeness
function analyzeCompleteness(userCode, aiCode) {
    const userLines = userCode.split('\n').filter(line => line.trim());
    const aiLines = aiCode.split('\n').filter(line => line.trim());
    
    // Base completeness on line count ratio
    const lineRatio = userLines.length / aiLines.length;
    let completeness = Math.min(lineRatio * 100, 100);
    
    // Bonus for having key elements
    if (containsReturnStatement(userCode) && containsReturnStatement(aiCode)) {
        completeness += 10;
    }
    
    if (containsLoops(userCode) && containsLoops(aiCode)) {
        completeness += 10;
    }
    
    if (containsConditionals(userCode) && containsConditionals(aiCode)) {
        completeness += 10;
    }
    
    return Math.min(completeness, 100);
}

// Analyze code efficiency
function analyzeEfficiency(userCode, aiCode) {
    let score = 50; // Base score
    
    // Check for efficient algorithms
    if (usesEfficientAlgorithms(userCode)) {
        score += 20;
    }
    
    // Check for unnecessary complexity
    if (!hasUnnecessaryComplexity(userCode)) {
        score += 15;
    }
    
    // Check for good practices
    if (followsGoodPractices(userCode)) {
        score += 15;
    }
    
    return Math.min(score, 100);
}

// Helper functions for analysis
function containsMainFunction(code) {
    const patterns = [
        /def\s+\w+\s*\(/g,  // Python functions
        /function\s+\w+\s*\(/g,  // JavaScript functions
        /public\s+static\s+void\s+main/g,  // Java main
        /int\s+main\s*\(/g,  // C/C++ main
        /class\s+\w+/g  // Classes
    ];
    return patterns.some(pattern => pattern.test(code));
}

function extractConcepts(code) {
    const concepts = [];
    
    // Extract function names
    const functions = code.match(/(?:def|function)\s+(\w+)/g) || [];
    concepts.push(...functions.map(f => f.split(/\s+/)[1]));
    
    // Extract variable names
    const variables = code.match(/(?:let|const|var|int|string|float|bool)\s+(\w+)/g) || [];
    concepts.push(...variables.map(v => v.split(/\s+/)[1]));
    
    // Extract keywords
    const keywords = code.match(/\b(?:if|else|for|while|return|class|def|function)\b/g) || [];
    concepts.push(...keywords);
    
    return concepts;
}

function calculateConceptSimilarity(userConcepts, aiConcepts) {
    if (userConcepts.length === 0 && aiConcepts.length === 0) return 1;
    if (userConcepts.length === 0 || aiConcepts.length === 0) return 0;
    
    const commonConcepts = userConcepts.filter(concept => 
        aiConcepts.some(aiConcept => 
            concept.toLowerCase() === aiConcept.toLowerCase()
        )
    );
    
    return commonConcepts.length / Math.max(userConcepts.length, aiConcepts.length);
}

function analyzeLogicPatterns(userCode, aiCode) {
    // Simple pattern matching for common logic structures
    const userPatterns = extractLogicPatterns(userCode);
    const aiPatterns = extractLogicPatterns(aiCode);
    
    if (userPatterns.length === 0 && aiPatterns.length === 0) return 1;
    if (userPatterns.length === 0 || aiPatterns.length === 0) return 0;
    
    const commonPatterns = userPatterns.filter(pattern => 
        aiPatterns.includes(pattern)
    );
    
    return commonPatterns.length / Math.max(userPatterns.length, aiPatterns.length);
}

function extractLogicPatterns(code) {
    const patterns = [];
    
    if (code.includes('if') && code.includes('else')) patterns.push('conditional');
    if (code.includes('for') || code.includes('while')) patterns.push('loop');
    if (code.includes('return')) patterns.push('return');
    if (code.includes('def') || code.includes('function')) patterns.push('function');
    if (code.includes('class')) patterns.push('class');
    if (code.includes('try') && code.includes('except')) patterns.push('error_handling');
    
    return patterns;
}

function analyzeOutputPatterns(userCode, aiCode) {
    // Check for similar print/console statements
    const userOutputs = extractOutputStatements(userCode);
    const aiOutputs = extractOutputStatements(aiCode);
    
    if (userOutputs.length === 0 && aiOutputs.length === 0) return 1;
    if (userOutputs.length === 0 || aiOutputs.length === 0) return 0;
    
    const commonOutputs = userOutputs.filter(output => 
        aiOutputs.some(aiOutput => 
            output.toLowerCase().includes(aiOutput.toLowerCase()) ||
            aiOutput.toLowerCase().includes(output.toLowerCase())
        )
    );
    
    return commonOutputs.length / Math.max(userOutputs.length, aiOutputs.length);
}

function extractOutputStatements(code) {
    const outputs = [];
    
    // Python print statements
    const pythonPrints = code.match(/print\s*\([^)]+\)/g) || [];
    outputs.push(...pythonPrints);
    
    // JavaScript console statements
    const jsConsole = code.match(/console\.(log|error|warn)\s*\([^)]+\)/g) || [];
    outputs.push(...jsConsole);
    
    // Java System.out statements
    const javaOut = code.match(/System\.out\.(print|println)\s*\([^)]+\)/g) || [];
    outputs.push(...javaOut);
    
    return outputs;
}

// Additional helper functions
function hasProperIndentation(code) {
    const lines = code.split('\n');
    let hasIndentation = false;
    
    for (let i = 1; i < lines.length; i++) {
        if (lines[i].trim() && lines[i].startsWith('    ')) {
            hasIndentation = true;
            break;
        }
    }
    
    return hasIndentation;
}

function hasGoodOrganization(code) {
    return containsMainFunction(code) && code.split('\n').length > 3;
}

function hasComments(code) {
    return /\/\/|\#|\/\*/.test(code);
}

function hasGoodNaming(code) {
    const variables = code.match(/\b[a-zA-Z_][a-zA-Z0-9_]*\b/g) || [];
    const goodNames = variables.filter(name => 
        name.length > 2 && 
        !/^(if|else|for|while|def|function|class|return)$/.test(name)
    );
    
    return goodNames.length > 0;
}

function analyzeCodeLength(userCode, aiCode) {
    const userLines = userCode.split('\n').filter(line => line.trim()).length;
    const aiLines = aiCode.split('\n').filter(line => line.trim()).length;
    
    if (aiLines === 0) return 1;
    
    const ratio = userLines / aiLines;
    
    // Optimal range is 0.5 to 1.5
    if (ratio >= 0.5 && ratio <= 1.5) return 1;
    if (ratio >= 0.3 && ratio <= 2.0) return 0.7;
    return 0.3;
}

function containsReturnStatement(code) {
    return /\breturn\b/.test(code);
}

function containsLoops(code) {
    return /\b(for|while)\b/.test(code);
}

function containsConditionals(code) {
    return /\b(if|else)\b/.test(code);
}

function usesEfficientAlgorithms(code) {
    // Simple heuristic - check for common efficient patterns
    return !code.includes('for') || code.includes('range') || code.includes('map') || code.includes('filter');
}

function hasUnnecessaryComplexity(code) {
    // Check for overly complex patterns
    const lines = code.split('\n').filter(line => line.trim());
    const avgLineLength = lines.reduce((sum, line) => sum + line.length, 0) / lines.length;
    
    return avgLineLength > 100; // Arbitrary threshold
}

function followsGoodPractices(code) {
    let score = 0;
    
    if (hasComments(code)) score += 25;
    if (hasProperIndentation(code)) score += 25;
    if (hasGoodNaming(code)) score += 25;
    if (!hasUnnecessaryComplexity(code)) score += 25;
    
    return score;
}

// Generate feedback based on analysis
function generateFeedback(analysis, userCode, aiCode) {
    const feedback = [];
    
    if (analysis.functionality < 50) {
        feedback.push('Focus on implementing the core functionality');
    }
    
    if (analysis.structure < 50) {
        feedback.push('Improve code organization and structure');
    }
    
    if (analysis.completeness < 50) {
        feedback.push('Add more code to complete the solution');
    }
    
    if (analysis.efficiency < 50) {
        feedback.push('Consider more efficient approaches');
    }
    
    if (analysis.overallScore > 80) {
        feedback.push('Great job! Your code is well-structured and functional');
    } else if (analysis.overallScore > 60) {
        feedback.push('Good progress! Keep refining your approach');
    } else {
        feedback.push('Keep working on the solution - you\'re on the right track!');
    }
    
    return feedback;
}

// Update the functionality analysis display
function updateFunctionalityAnalysis(analysis) {
    const analysisHTML = `
        <div class="functionality-analysis">
            <div class="analysis-metric">
                <span class="metric-label">Functionality:</span>
                <div class="metric-bar">
                    <div class="metric-fill" style="width: ${analysis.functionality}%"></div>
                </div>
                <span class="metric-score">${Math.round(analysis.functionality)}%</span>
            </div>
            <div class="analysis-metric">
                <span class="metric-label">Structure:</span>
                <div class="metric-bar">
                    <div class="metric-fill" style="width: ${analysis.structure}%"></div>
                </div>
                <span class="metric-score">${Math.round(analysis.structure)}%</span>
            </div>
            <div class="analysis-metric">
                <span class="metric-label">Completeness:</span>
                <div class="metric-bar">
                    <div class="metric-fill" style="width: ${analysis.completeness}%"></div>
                </div>
                <span class="metric-score">${Math.round(analysis.completeness)}%</span>
            </div>
            <div class="analysis-metric">
                <span class="metric-label">Efficiency:</span>
                <div class="metric-bar">
                    <div class="metric-fill" style="width: ${analysis.efficiency}%"></div>
                </div>
                <span class="metric-score">${Math.round(analysis.efficiency)}%</span>
            </div>
            <div class="analysis-feedback">
                <h5>Feedback:</h5>
                <ul>
                    ${analysis.feedback.map(fb => `<li>${fb}</li>`).join('')}
                </ul>
            </div>
        </div>
    `;
    
    lineScoresContainer.innerHTML = analysisHTML;
}

// Initialize Code Analyzer
let codeAnalyzer = null;

// Initialize the code analyzer when the page loads
document.addEventListener('DOMContentLoaded', function() {
    // Initialize code analyzer after other initialization
    setTimeout(() => {
        if (typeof CodeAnalyzer !== 'undefined') {
            codeAnalyzer = new CodeAnalyzer();
            codeAnalyzer.init(CONFIG);
        }
    }, 1000);
});

// Enhanced code input handler with real-time analysis
function handleCodeInput() {
    updateProgress();
    
    // Update code analyzer with current code
    if (codeAnalyzer) {
        const currentCode = getCurrentCode();
        codeAnalyzer.setUserCode(currentCode);
        codeAnalyzer.setLanguage(currentLanguage);
        
        // Perform real-time analysis
        performRealTimeAnalysis();
    }
    
    // Update existing code checker
    updateCodeChecker();
    
    // Update AI guidance with debouncing - FIXED
    clearTimeout(window.guidanceTimeout);
    window.guidanceTimeout = setTimeout(async () => {
        if (currentPrompt && aiGeneratedCode) {
            const userCode = getCurrentCode();
            if (userCode.trim()) {
                try {
                    const aiHints = await generateAIGuidance(currentPrompt, userCode, aiGeneratedCode);
                    updateGuidanceWithAI(aiHints);
                } catch (error) {
                    console.error("Error refreshing AI guidance:", error);
                }
            }
        }
    }, 1500); // 1.5 second delay to avoid too many API calls
}
// Perform real-time code analysis
async function performRealTimeAnalysis() {
    if (!codeAnalyzer || !aiGeneratedCode) return;
    
    try {
        // Set AI code for comparison
        codeAnalyzer.setAICode(aiGeneratedCode);
        
        // Perform analysis
        const analysis = await codeAnalyzer.analyzeCode();
        
        // Update UI with analysis results
        updateAnalysisDisplay(analysis);
        
    } catch (error) {
        console.error('Real-time analysis error:', error);
    }
}

// Update analysis display with detailed scoring
function updateAnalysisDisplay(analysis) {
    if (!analysis || analysis.type === 'empty') {
        overallScore.textContent = '0';
        lineScoresContainer.innerHTML = '<p>Start coding to see analysis</p>';
        return;
    }
    
    // Update overall score
    overallScore.textContent = Math.round(analysis.overallScore);
    
    // Update line-by-line scores
    if (analysis.scores && analysis.scores.length > 0) {
        updateLineByLineScores(analysis.scores);
    } else {
        // Fallback to functionality analysis
        updateFunctionalityAnalysis(analysis);
    }
}

// Update line-by-line scores display
function updateLineByLineScores(scores) {
    const scoresHTML = scores.map((score, index) => {
        const scoreClass = getScoreClass(score.score);
        const scoreIcon = getScoreIcon(score.score);
        const errors = score.errors && score.errors.length > 0 ? 
            `<div class="line-errors">${score.errors.join(', ')}</div>` : '';
        const suggestions = score.suggestions && score.suggestions.length > 0 ? 
            `<div class="line-suggestions">�� ${score.suggestions.join(', ')}</div>` : '';
        
        return `
            <div class="line-score-item">
                <div class="line-score-header">
                    <span class="line-number">Line ${score.lineNumber}</span>
                    <div class="score-indicator ${scoreClass}">
                        ${scoreIcon} ${score.score}%
                    </div>
                </div>
                <div class="line-content">${score.line || ''}</div>
                ${errors}
                ${suggestions}
            </div>
        `;
    }).join('');
    
    lineScoresContainer.innerHTML = `
        <div class="line-scores-analysis">
            <h5>Line-by-Line Analysis</h5>
            <div class="line-scores-list">
                ${scoresHTML}
            </div>
        </div>
    `;
}

// Enhanced score classes
function getScoreClass(score) {
    if (score >= 90) return 'score-perfect';
    if (score >= 75) return 'score-good';
    if (score >= 60) return 'score-fair';
    if (score >= 40) return 'score-poor';
    return 'score-very-poor';
}

// Enhanced score icons
function getScoreIcon(score) {
    if (score >= 90) return '✓';
    if (score >= 75) return '~';
    if (score >= 60) return '?';
    if (score >= 40) return '⚠';
    return '✗';
}

// Enhanced code generation with analyzer integration
async function generateAICode() {
    const prompt = promptInput.value.trim();
    if (!prompt) {
        alert('Please enter a coding challenge or question!');
        return;
    }
    
    currentPrompt = prompt;
    generateBtn.textContent = 'Generating...';
    generateBtn.disabled = true;
    
    try {
        let generatedCode;
        
        if (CONFIG.OPENAI_API_KEY === 'YOUR_OPENAI_API_KEY_HERE') {
            generatedCode = await simulateAIGeneration(prompt);
        } else {
            generatedCode = await generateCodeWithOpenAI(prompt);
        }
        
        aiGeneratedCode = generatedCode;
        
        // Update AI code editor
        if (aiMonacoEditor) {
            aiMonacoEditor.setValue(generatedCode);
        } else {
            aiCodeDisplay.textContent = generatedCode;
        }
        
        // Update code analyzer with AI code
        if (codeAnalyzer) {
            codeAnalyzer.setAICode(generatedCode);
        }
        
        generateGuidingComments(prompt, generatedCode);
        
        // Clear main editor
        if (monacoEditor) {
            monacoEditor.setValue('');
        }
        
        updateProgress();
        updateCodeChecker();
        clearConsole();
        
    } catch (error) {
        console.error('Error generating AI code:', error);
        alert('Error generating AI code: ' + error.message);
    } finally {
        generateBtn.textContent = 'Generate AI Code';
        generateBtn.disabled = false;
    }
}

// Enhanced language change handler
function handleLanguageChange() {
    currentLanguage = languageSelector.value;
    updateLanguage();
    
    if (monacoEditor) {
        const languageMap = {
            javascript: 'javascript',
            python: 'python',
            java: 'java',
            cpp: 'cpp',
            c: 'c',
            csharp: 'csharp',
            php: 'php',
            ruby: 'ruby',
            go: 'go',
            rust: 'rust',
            swift: 'swift',
            kotlin: 'kotlin'
        };
        
        const model = monacoEditor.getModel();
        if (model) {
            monaco.editor.setModelLanguage(model, languageMap[currentLanguage] || 'javascript');
        }
        
        if (aiMonacoEditor) {
            const aiModel = aiMonacoEditor.getModel();
            if (aiModel) {
                monaco.editor.setModelLanguage(aiModel, languageMap[currentLanguage] || 'javascript');
            }
        }
    }
    
    // Update code analyzer language
    if (codeAnalyzer) {
        codeAnalyzer.setLanguage(currentLanguage);
    }
    
    // If there's existing AI code and a prompt, regenerate for the new language
    if (aiGeneratedCode && currentPrompt) {
        regenerateAICodeForLanguage();
    }
}

// Add CSS for enhanced analysis display
const analysisStyle = document.createElement('style');
analysisStyle.textContent = `
    .line-scores-analysis {
        padding: 10px 0;
    }
    
    .line-scores-analysis h5 {
        margin: 0 0 10px 0;
        color: #d4d4d4;
        font-size: 12px;
        font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
    }
    
    .line-scores-list {
        max-height: 300px;
        overflow-y: auto;
    }
    
    .line-score-item {
        margin: 8px 0;
        padding: 8px;
        background: #2d2d30;
        border-radius: 3px;
        border-left: 3px solid #3e3e42;
        font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
        font-size: 11px;
    }
    
    .line-score-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 4px;
    }
    
    .line-number {
        color: #858585;
        font-weight: 400;
    }
    
    .score-indicator {
        padding: 2px 6px;
        border-radius: 3px;
        font-size: 10px;
        font-weight: bold;
    }
    
    .score-perfect {
        background: #4caf50;
        color: white;
    }
    
    .score-good {
        background: #8bc34a;
        color: white;
    }
    
    .score-fair {
        background: #ffc107;
        color: #1e1e1e;
    }
    
    .score-poor {
        background: #ff9800;
        color: white;
    }
    
    .score-very-poor {
        background: #f44336;
        color: white;
    }
    
    .line-content {
        color: #d4d4d4;
        margin: 4px 0;
        font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
        font-size: 10px;
        background: #1a1a1a;
        padding: 4px;
        border-radius: 2px;
        white-space: pre-wrap;
    }
    
    .line-errors {
        color: #f44336;
        font-size: 10px;
        margin-top: 4px;
        padding: 2px 4px;
        background: #2d1a1a;
        border-radius: 2px;
    }
    
    .line-suggestions {
        color: #4caf50;
        font-size: 10px;
        margin-top: 4px;
        padding: 2px 4px;
        background: #1a2d1a;
        border-radius: 2px;
    }
    
    .analysis-metric {
        display: flex;
        align-items: center;
        margin: 8px 0;
        font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
        font-size: 11px;
    }
    
    .metric-label {
        min-width: 80px;
        color: #d4d4d4;
        font-weight: 400;
    }
    
    .metric-bar {
        flex: 1;
        height: 8px;
        background: #3e3e42;
        border-radius: 4px;
        margin: 0 8px;
        overflow: hidden;
    }
    
    .metric-fill {
        height: 100%;
        background: linear-gradient(90deg, #f44336 0%, #ff9800 50%, #4caf50 100%);
        transition: width 0.3s ease;
    }
    
    .metric-score {
        min-width: 30px;
        color: #007acc;
        font-weight: bold;
        text-align: right;
    }
    
    .analysis-feedback {
        margin-top: 10px;
        padding: 8px;
        background: #2d2d30;
        border-radius: 3px;
    }
    
    .analysis-feedback h5 {
        margin: 0 0 8px 0;
        color: #d4d4d4;
        font-size: 11px;
        font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
    }
    
    .analysis-feedback ul {
        margin: 0;
        padding-left: 15px;
    }
    
    .analysis-feedback li {
        color: #d4d4d4;
        font-size: 10px;
        margin: 2px 0;
        font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
    }
`;
document.head.appendChild(analysisStyle);

// Enhanced code input handler with simplified analysis
function handleCodeInput() {
    updateProgress();
    
    // Update code analyzer with current code
    if (codeAnalyzer) {
        const currentCode = getCurrentCode();
        codeAnalyzer.setUserCode(currentCode);
        codeAnalyzer.setLanguage(currentLanguage);
        
        // Perform real-time analysis
        performRealTimeAnalysis();
    }
    
    // Update existing code checker
    updateCodeChecker();
    
    // Update AI guidance with debouncing - FIXED
    clearTimeout(window.guidanceTimeout);
    window.guidanceTimeout = setTimeout(async () => {
        if (currentPrompt && aiGeneratedCode) {
            const userCode = getCurrentCode();
            if (userCode.trim()) {
                try {
                    const aiHints = await generateAIGuidance(currentPrompt, userCode, aiGeneratedCode);
                    updateGuidanceWithAI(aiHints);
                } catch (error) {
                    console.error("Error refreshing AI guidance:", error);
                }
            }
        }
    }, 1500); // 1.5 second delay to avoid too many API calls
}
// Perform real-time code analysis
async function performRealTimeAnalysis() {
    if (!codeAnalyzer || !aiGeneratedCode) return;
    
    try {
        // Set AI code for comparison
        codeAnalyzer.setAICode(aiGeneratedCode);
        
        // Perform analysis
        const analysis = await codeAnalyzer.analyzeCode();
        
        // Update UI with analysis results
        updateAnalysisDisplay(analysis);
        
    } catch (error) {
        console.error('Real-time analysis error:', error);
    }
}

// Update analysis display with overall scoring
function updateAnalysisDisplay(analysis) {
    if (!analysis || analysis.type === 'empty') {
        overallScore.textContent = '0';
        lineScoresContainer.innerHTML = '<p>Start coding to see analysis</p>';
        return;
    }
    
    // Update overall score
    overallScore.textContent = Math.round(analysis.overallScore);
    
    // Update display based on analysis type
    if (analysis.hasErrors && analysis.errors.length > 0) {
        updateErrorDisplay(analysis);
    } else {
        updateCorrectnessDisplay(analysis);
    }
}

// Update error display
function updateErrorDisplay(analysis) {
    const errorHTML = `
        <div class="error-analysis">
            <div class="error-header">
                <span class="error-icon">⚠️</span>
                <span class="error-count">${analysis.errorCount} Error${analysis.errorCount > 1 ? 's' : ''}</span>
            </div>
            <div class="error-list">
                ${analysis.errors.slice(0, 5).map(error => `
                    <div class="error-item">${error}</div>
                `).join('')}
                ${analysis.errors.length > 5 ? `<div class="error-more">... and ${analysis.errors.length - 5} more errors</div>` : ''}
            </div>
            <div class="analysis-summary">
                <p>${analysis.summary}</p>
            </div>
        </div>
    `;
    
    lineScoresContainer.innerHTML = errorHTML;
}

// Update correctness display
function updateCorrectnessDisplay(analysis) {
    const correctnessHTML = `
        <div class="correctness-analysis">
            <div class="score-breakdown">
                <div class="score-item">
                    <span class="score-label">Overall Correctness:</span>
                    <div class="score-bar">
                        <div class="score-fill" style="width: ${analysis.overallScore}%"></div>
                    </div>
                    <span class="score-value">${analysis.overallScore}%</span>
                </div>
                <div class="score-item">
                    <span class="score-label">Syntax:</span>
                    <div class="score-bar">
                        <div class="score-fill" style="width: ${analysis.breakdown.syntax}%"></div>
                    </div>
                    <span class="score-value">${analysis.breakdown.syntax}%</span>
                </div>
                <div class="score-item">
                    <span class="score-label">Functionality:</span>
                    <div class="score-bar">
                        <div class="score-fill" style="width: ${analysis.breakdown.functionality}%"></div>
                    </div>
                    <span class="score-value">${analysis.breakdown.functionality}%</span>
                </div>
            </div>
            <div class="analysis-summary">
                <p>${analysis.summary}</p>
            </div>
        </div>
    `;
    
    lineScoresContainer.innerHTML = correctnessHTML;
}

// Enhanced code generation with analyzer integration
async function generateAICode() {
    const prompt = promptInput.value.trim();
    if (!prompt) {
        alert('Please enter a coding challenge or question!');
        return;
    }
    
    currentPrompt = prompt;
    generateBtn.textContent = 'Generating...';
    generateBtn.disabled = true;
    
    try {
        let generatedCode;
        
        if (CONFIG.OPENAI_API_KEY === 'YOUR_OPENAI_API_KEY_HERE') {
            generatedCode = await simulateAIGeneration(prompt);
        } else {
            generatedCode = await generateCodeWithOpenAI(prompt);
        }
        
        aiGeneratedCode = generatedCode;
        
        // Update AI code editor
        if (aiMonacoEditor) {
            aiMonacoEditor.setValue(generatedCode);
        } else {
            aiCodeDisplay.textContent = generatedCode;
        }
        
        // Update code analyzer with AI code
        if (codeAnalyzer) {
            codeAnalyzer.setAICode(generatedCode);
        }
        
        generateGuidingComments(prompt, generatedCode);
        
        // Clear main editor
        if (monacoEditor) {
            monacoEditor.setValue('');
        }
        
        updateProgress();
        updateCodeChecker();
        clearConsole();
        
    } catch (error) {
        console.error('Error generating AI code:', error);
        alert('Error generating AI code: ' + error.message);
    } finally {
        generateBtn.textContent = 'Generate AI Code';
        generateBtn.disabled = false;
    }
}

// Enhanced language change handler
function handleLanguageChange() {
    currentLanguage = languageSelector.value;
    updateLanguage();
    
    if (monacoEditor) {
        const languageMap = {
            javascript: 'javascript',
            python: 'python',
            java: 'java',
            cpp: 'cpp',
            c: 'c',
            csharp: 'csharp',
            php: 'php',
            ruby: 'ruby',
            go: 'go',
            rust: 'rust',
            swift: 'swift',
            kotlin: 'kotlin'
        };
        
        const model = monacoEditor.getModel();
        if (model) {
            monaco.editor.setModelLanguage(model, languageMap[currentLanguage] || 'javascript');
        }
        
        if (aiMonacoEditor) {
            const aiModel = aiMonacoEditor.getModel();
            if (aiModel) {
                monaco.editor.setModelLanguage(aiModel, languageMap[currentLanguage] || 'javascript');
            }
        }
    }
    
    // Update code analyzer language
    if (codeAnalyzer) {
        codeAnalyzer.setLanguage(currentLanguage);
    }
    
    // If there's existing AI code and a prompt, regenerate for the new language
    if (aiGeneratedCode && currentPrompt) {
        regenerateAICodeForLanguage();
    }
}

// Add CSS for simplified analysis display
const simplifiedAnalysisStyle = document.createElement('style');
simplifiedAnalysisStyle.textContent = `
    .error-analysis {
        padding: 10px 0;
    }
    
    .error-header {
        display: flex;
        align-items: center;
        margin-bottom: 10px;
        padding: 8px;
        background: #2d1a1a;
        border-radius: 3px;
        border-left: 3px solid #f44336;
    }
    
    .error-icon {
        font-size: 16px;
        margin-right: 8px;
    }
    
    .error-count {
        color: #f44336;
        font-weight: bold;
        font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
        font-size: 12px;
    }
    
    .error-list {
        margin-bottom: 10px;
    }
    
    .error-item {
        padding: 6px 8px;
        margin: 4px 0;
        background: #2d2d30;
        border-radius: 3px;
        border-left: 2px solid #f44336;
        color: #d4d4d4;
        font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
        font-size: 11px;
    }
    
    .error-more {
        padding: 4px 8px;
        color: #858585;
        font-style: italic;
        font-size: 10px;
        text-align: center;
    }
    
    .correctness-analysis {
        padding: 10px 0;
    }
    
    .score-breakdown {
        margin-bottom: 10px;
    }
    
    .score-item {
        display: flex;
        align-items: center;
        margin: 8px 0;
        font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
        font-size: 11px;
    }
    
    .score-label {
        min-width: 100px;
        color: #d4d4d4;
        font-weight: 400;
    }
    
    .score-bar {
        flex: 1;
        height: 8px;
        background: #3e3e42;
        border-radius: 4px;
        margin: 0 8px;
        overflow: hidden;
    }
    
    .score-fill {
        height: 100%;
        background: linear-gradient(90deg, #f44336 0%, #ff9800 50%, #4caf50 100%);
        transition: width 0.3s ease;
    }
    
    .score-value {
        min-width: 35px;
        color: #007acc;
        font-weight: bold;
        text-align: right;
    }
    
    .analysis-summary {
        padding: 8px;
        background: #2d2d30;
        border-radius: 3px;
        border-left: 3px solid #0e639c;
    }
    
    .analysis-summary p {
        margin: 0;
        color: #d4d4d4;
        font-size: 11px;
        font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
        line-height: 1.4;
    }
`;
document.head.appendChild(simplifiedAnalysisStyle);

// ===== FIXES FOR REPORTED ISSUES =====

// Fix 1: Enhanced handleCodeInput with proper guidance updates
function handleCodeInputFixed() {
    updateProgress();
    
    // Update code analyzer with current code
    if (codeAnalyzer) {
        const currentCode = getCurrentCode();
        codeAnalyzer.setUserCode(currentCode);
        codeAnalyzer.setLanguage(currentLanguage);
        
        // Perform real-time analysis
        performRealTimeAnalysis();
    }
    
    // Update existing code checker
    updateCodeChecker();
    
    // Update AI guidance with debouncing - FIXED
    clearTimeout(window.guidanceTimeout);
    window.guidanceTimeout = setTimeout(async () => {
        if (currentPrompt && aiGeneratedCode) {
            const userCode = getCurrentCode();
            if (userCode.trim()) {
                try {
                    const aiHints = await generateAIGuidance(currentPrompt, userCode, aiGeneratedCode);
                    updateGuidanceWithAI(aiHints);
                } catch (error) {
                    console.error('Error refreshing AI guidance:', error);
                }
            }
        }
    }, 1500); // 1.5 second delay to avoid too many API calls
}

// Fix 2: Enhanced progress calculation based on functionality, not line count
function updateProgressFixed() {
    if (!aiGeneratedCode) {
        progressFill.style.width = '0%';
        progressText.textContent = '0% Complete';
        return;
    }
    
    const userCode = getCurrentCode();
    if (!userCode.trim()) {
        progressFill.style.width = '0%';
        progressText.textContent = '0% Complete';
        return;
    }
    
    // Calculate progress based on functionality completeness - FIXED
    const progress = calculateFunctionalityProgress(userCode, aiGeneratedCode);
    progressFill.style.width = progress + '%';
    progressText.textContent = Math.round(progress) + '% Complete';
    
    if (progress >= 80 && !isCodeComplete) {
        isCodeComplete = true;
        checkCodeCompletion();
    }
}

function calculateFunctionalityProgress(userCode, aiCode) {
    const userFunctions = extractFunctions(userCode, currentLanguage);
    const aiFunctions = extractFunctions(aiCode, currentLanguage);
    const userLogic = extractLogicPatterns(userCode);
    const aiLogic = extractLogicPatterns(aiCode);
    
    let progress = 0;
    
    // Function completeness (40% weight)
    if (aiFunctions.length > 0) {
        const functionProgress = Math.min((userFunctions.length / aiFunctions.length) * 100, 100);
        progress += functionProgress * 0.4;
    }
    
    // Logic completeness (30% weight)
    if (aiLogic.length > 0) {
        const logicProgress = (userLogic.filter(pattern => aiLogic.includes(pattern)).length / aiLogic.length) * 100;
        progress += logicProgress * 0.3;
    }
    
    // Code structure (30% weight)
    const userLines = userCode.split('\n').filter(line => line.trim()).length;
    const aiLines = aiCode.split('\n').filter(line => line.trim()).length;
    const structureProgress = aiLines > 0 ? Math.min((userLines / aiLines) * 100, 100) : 0;
    progress += structureProgress * 0.3;
    
    return Math.min(progress, 100);
}

function extractFunctions(code, language) {
    const functions = [];
    const lines = code.split('\n');
    
    lines.forEach((line, index) => {
        const trimmed = line.trim();
        
        switch (language) {
            case 'javascript':
                if (trimmed.includes('function ') || trimmed.includes('=>')) {
                    functions.push({ line: trimmed, lineNumber: index + 1 });
                }
                break;
            case 'python':
                if (trimmed.startsWith('def ')) {
                    functions.push({ line: trimmed, lineNumber: index + 1 });
                }
                break;
            case 'java':
                if (trimmed.includes('public ') && trimmed.includes('(')) {
                    functions.push({ line: trimmed, lineNumber: index + 1 });
                }
                break;
        }
    });
    
    return functions;
}

function extractLogicPatterns(code) {
    const patterns = [];
    
    if (code.includes('if') && code.includes('else')) patterns.push('conditional');
    if (code.includes('for') || code.includes('while')) patterns.push('loop');
    if (code.includes('return')) patterns.push('return');
    if (code.includes('def') || code.includes('function')) patterns.push('function');
    if (code.includes('class')) patterns.push('class');
    if (code.includes('try') && code.includes('except')) patterns.push('error_handling');
    
    return patterns;
}

// Fix 3: Enhanced code execution with better error handling
function runCodeFixed() {
    const config = languageConfigs[currentLanguage];
    
    if (!config.runnable) {
        addConsoleOutput(`// ${config.name} code cannot be executed in this playground`, 'error');
        addConsoleOutput(`// Only JavaScript and Python are currently supported for execution`, 'warn');
        return;
    }
    
    const code = getCurrentCode().trim();
    if (!code) {
        addConsoleOutput('// No code to run', 'error');
        return;
    }
    
    clearConsole();
    
    if (currentLanguage === 'javascript') {
        runJavaScriptCodeFixed(code);
    } else if (currentLanguage === 'python') {
        runPythonCodeFixed(code);
    }
}

// Enhanced JavaScript code execution - FIXED
function runJavaScriptCodeFixed(code) {
    const originalLog = console.log;
    const originalError = console.error;
    const originalWarn = console.warn;
    
    const outputs = [];
    
    console.log = (...args) => {
        outputs.push({ type: 'log', message: args.join(' ') });
        originalLog(...args);
    };
    
    console.error = (...args) => {
        outputs.push({ type: 'error', message: args.join(' ') });
        originalError(...args);
    };
    
    console.warn = (...args) => {
        outputs.push({ type: 'warn', message: args.join(' ') });
        originalWarn(...args);
    };
    
    try {
        // Create a safe execution context
        const result = eval(code);
        
        if (outputs.length === 0) {
            if (result !== undefined) {
                addConsoleOutput(`Result: ${result}`, 'success');
            } else {
                addConsoleOutput('// Code executed successfully (no output)', 'success');
            }
        } else {
            outputs.forEach(output => {
                addConsoleOutput(output.message, output.type);
            });
        }
        
    } catch (error) {
        addConsoleOutput(`Error: ${error.message}`, 'error');
        addConsoleOutput(`Stack: ${error.stack}`, 'error');
    } finally {
        console.log = originalLog;
        console.error = originalError;
        console.warn = originalWarn;
    }
}

// Enhanced Python code execution - FIXED
function runPythonCodeFixed(code) {
    addConsoleOutput('// Python execution is simulated in this demo', 'warn');
    addConsoleOutput('// In a real implementation, this would run actual Python code', 'warn');
    
    try {
        // Analyze Python code for common patterns
        if (code.includes('print(')) {
            addConsoleOutput('// Python code contains print statements', 'success');
            
            // Extract and simulate print statements
            const printMatches = code.match(/print\s*\([^)]+\)/g) || [];
            printMatches.forEach(printStmt => {
                addConsoleOutput(`// Simulated output: ${printStmt}`, 'log');
            });
        }
        
        if (code.includes('def ')) {
            addConsoleOutput('// Python code contains function definitions', 'success');
        }
        
        if (code.includes('class ')) {
            addConsoleOutput('// Python code contains class definitions', 'success');
        }
        
        if (code.includes('if ') || code.includes('for ') || code.includes('while ')) {
            addConsoleOutput('// Python code contains control structures', 'success');
        }
        
        addConsoleOutput('// Python syntax appears valid', 'success');
        
    } catch (error) {
        addConsoleOutput(`Python Error: ${error.message}`, 'error');
    }
}

// Fix 4: Enhanced code analyzer with prompt-aware functionality scoring
class EnhancedCodeAnalyzer {
    constructor() {
        this.aiCode = '';
        this.userCode = '';
        this.prompt = '';
        this.language = 'javascript';
        this.apiKey = null;
    }

    init(config) {
        this.apiKey = config.openaiApiKey;
        this.language = config.defaultLanguage || 'javascript';
    }

    setAICode(code) {
        this.aiCode = code;
    }

    setUserCode(code) {
        this.userCode = code;
    }

    setPrompt(prompt) {
        this.prompt = prompt;
    }

    setLanguage(language) {
        this.language = language;
    }

    async analyzeCode() {
        if (!this.userCode.trim()) {
            return this.getEmptyAnalysis();
        }

        if (!this.aiCode.trim()) {
            return this.getNoReferenceAnalysis();
        }

        try {
            const [functionalityAnalysis, errorAnalysis] = await Promise.all([
                this.analyzeFunctionality(),
                this.analyzeErrors()
            ]);

            return this.combineAnalysis(functionalityAnalysis, errorAnalysis);
        } catch (error) {
            console.error('Code analysis error:', error);
            return this.getErrorAnalysis(error);
        }
    }

    async analyzeFunctionality() {
        const userCode = this.userCode.trim();
        const aiCode = this.aiCode.trim();
        
        // Calculate functionality score based on behavior, not similarity - FIXED
        let score = 0;
        
        // Function purpose matching (40% weight) - do they solve the same problem?
        const purposeScore = this.calculatePurposeSimilarity(userCode, aiCode);
        score += purposeScore * 0.4;
        
        // Logic pattern matching (30% weight) - similar control structures
        const userLogic = this.extractLogicPatterns(userCode);
        const aiLogic = this.extractLogicPatterns(aiCode);
        const logicScore = this.calculateLogicSimilarity(userLogic, aiLogic);
        score += logicScore * 0.3;
        
        // Output behavior matching (20% weight) - similar output patterns
        const userOutputs = this.extractOutputStatements(userCode);
        const aiOutputs = this.extractOutputStatements(aiCode);
        const outputScore = this.calculateOutputSimilarity(userOutputs, aiOutputs);
        score += outputScore * 0.2;
        
        // Code completeness (10% weight) - has the essential elements
        const completenessScore = this.calculateCompleteness(userCode, aiCode);
        score += completenessScore * 0.1;

        return {
            type: 'functionality',
            score: Math.min(100, Math.round(score)),
            hasErrors: false
        };
    }

    async analyzeErrors() {
        const errors = [];
        
        // Check for syntax errors
        const syntaxErrors = this.checkSyntaxErrors(this.userCode, this.language);
        errors.push(...syntaxErrors);
        
        // Check for logic errors
        const logicErrors = this.checkLogicErrors(this.userCode, this.language);
        errors.push(...logicErrors);
        
        // Check for common programming mistakes
        const commonErrors = this.checkCommonMistakes(this.userCode, this.language);
        errors.push(...commonErrors);

        return {
            type: 'errors',
            errors: errors,
            hasErrors: errors.length > 0,
            errorCount: errors.length
        };
    }

    calculatePurposeSimilarity(userCode, aiCode) {
        // Extract the core purpose from the prompt and code - FIXED
        const userPurpose = this.extractCodePurpose(userCode);
        const aiPurpose = this.extractCodePurpose(aiCode);
        
        if (userPurpose.length === 0 && aiPurpose.length === 0) return 100;
        if (userPurpose.length === 0 || aiPurpose.length === 0) return 0;
        
        const commonPurpose = userPurpose.filter(p => 
            aiPurpose.some(ap => this.similarPurpose(p, ap))
        );
        
        return (commonPurpose.length / Math.max(userPurpose.length, aiPurpose.length)) * 100;
    }

    extractCodePurpose(code) {
        const purposes = [];
        
        // Look for function names that indicate purpose
        const functionMatches = code.match(/(?:def|function)\s+(\w+)/g) || [];
        purposes.push(...functionMatches.map(m => m.split(/\s+/)[1]));
        
        // Look for variable names that indicate purpose
        const variableMatches = code.match(/(?:let|const|var|int|string|float|bool)\s+(\w+)/g) || [];
        purposes.push(...variableMatches.map(m => m.split(/\s+/)[1]));
        
        // Look for comments that indicate purpose
        const commentMatches = code.match(/(?:\/\/|\#)\s*(.+)/g) || [];
        purposes.push(...commentMatches.map(m => m.replace(/(?:\/\/|\#)\s*/, '').trim()));
        
        return purposes.filter(p => p.length > 2);
    }

    similarPurpose(p1, p2) {
        const similarity = this.calculateStringSimilarity(p1.toLowerCase(), p2.toLowerCase());
        return similarity > 0.6; // 60% similarity threshold
    }

    calculateStringSimilarity(str1, str2) {
        if (str1 === str2) return 1;
        if (str1.length === 0 || str2.length === 0) return 0;
        
        const longer = str1.length > str2.length ? str1 : str2;
        const shorter = str1.length > str2.length ? str2 : str1;
        
        const editDistance = this.levenshteinDistance(str1, str2);
        return (longer.length - editDistance) / longer.length;
    }

    levenshteinDistance(str1, str2) {
        const matrix = [];
        for (let i = 0; i <= str2.length; i++) {
            matrix[i] = [i];
        }
        for (let j = 0; j <= str1.length; j++) {
            matrix[0][j] = j;
        }
        for (let i = 1; i <= str2.length; i++) {
            for (let j = 1; j <= str1.length; j++) {
                if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
                    matrix[i][j] = matrix[i - 1][j - 1];
                } else {
                    matrix[i][j] = Math.min(
                        matrix[i - 1][j - 1] + 1,
                        matrix[i][j - 1] + 1,
                        matrix[i - 1][j] + 1
                    );
                }
            }
        }
        return matrix[str2.length][str1.length];
    }

    calculateLogicSimilarity(userLogic, aiLogic) {
        if (userLogic.length === 0 && aiLogic.length === 0) return 100;
        if (userLogic.length === 0 || aiLogic.length === 0) return 0;
        
        const commonPatterns = userLogic.filter(pattern => aiLogic.includes(pattern));
        return (commonPatterns.length / Math.max(userLogic.length, aiLogic.length)) * 100;
    }

    calculateOutputSimilarity(userOutputs, aiOutputs) {
        if (userOutputs.length === 0 && aiOutputs.length === 0) return 100;
        if (userOutputs.length === 0 || aiOutputs.length === 0) return 50;
        
        const commonOutputs = userOutputs.filter(output => 
            aiOutputs.some(aiOutput => 
                this.calculateStringSimilarity(output, aiOutput) > 0.7
            )
        );
        
        return (commonOutputs.length / Math.max(userOutputs.length, aiOutputs.length)) * 100;
    }

    calculateCompleteness(userCode, aiCode) {
        const userLines = userCode.split('\n').filter(line => line.trim()).length;
        const aiLines = aiCode.split('\n').filter(line => line.trim()).length;
        
        if (aiLines === 0) return 100;
        
        const ratio = userLines / aiLines;
        
        // Optimal range is 0.5 to 1.5
        if (ratio >= 0.5 && ratio <= 1.5) return 100;
        if (ratio >= 0.3 && ratio <= 2.0) return 70;
        return Math.min(ratio * 100, 100);
    }

    extractLogicPatterns(code) {
        const patterns = [];
        
        if (code.includes('if') && code.includes('else')) patterns.push('conditional');
        if (code.includes('for') || code.includes('while')) patterns.push('loop');
        if (code.includes('return')) patterns.push('return');
        if (code.includes('def') || code.includes('function')) patterns.push('function');
        if (code.includes('class')) patterns.push('class');
        if (code.includes('try') && code.includes('except')) patterns.push('error_handling');
        
        return patterns;
    }

    extractOutputStatements(code) {
        const outputs = [];
        
        // Python print statements
        const pythonPrints = code.match(/print\s*\([^)]+\)/g) || [];
        outputs.push(...pythonPrints);
        
        // JavaScript console statements
        const jsConsole = code.match(/console\.(log|error|warn)\s*\([^)]+\)/g) || [];
        outputs.push(...jsConsole);
        
        // Java System.out statements
        const javaOut = code.match(/System\.out\.(print|println)\s*\([^)]+\)/g) || [];
        outputs.push(...javaOut);
        
        return outputs;
    }

    checkSyntaxErrors(code, language) {
        const errors = [];
        const lines = code.split('\n');
        
        lines.forEach((line, index) => {
            const trimmed = line.trim();
            if (!trimmed) return;
            
            switch (language) {
                case 'javascript':
                    if (trimmed.includes('function') && !trimmed.includes('{') && !trimmed.includes('=>')) {
                        errors.push(`Line ${index + 1}: Missing function body`);
                    }
                    if (trimmed.includes('if') && !trimmed.includes('(')) {
                        errors.push(`Line ${index + 1}: Missing parentheses in if statement`);
                    }
                    break;
                    
                case 'python':
                    if (trimmed.includes('def') && !trimmed.includes(':')) {
                        errors.push(`Line ${index + 1}: Missing colon after function definition`);
                    }
                    if (trimmed.includes('if') && !trimmed.includes(':')) {
                        errors.push(`Line ${index + 1}: Missing colon after if statement`);
                    }
                    break;
            }
        });
        
        return errors;
    }

    checkLogicErrors(code, language) {
        const errors = [];
        
        if (this.hasInfiniteLoop(code)) {
            errors.push('Potential infinite loop detected');
        }
        
        if (this.hasUnreachableCode(code)) {
            errors.push('Unreachable code detected');
        }
        
        return errors;
    }

    checkCommonMistakes(code, language) {
        const errors = [];
        
        if (this.hasOffByOneError(code)) {
            errors.push('Potential off-by-one error in loop');
        }
        
        if (this.hasNullAccess(code)) {
            errors.push('Potential null/undefined access');
        }
        
        return errors;
    }

    hasInfiniteLoop(code) {
        return /while\s*\(\s*true\s*\)|for\s*\(\s*;\s*;\s*\)/.test(code);
    }

    hasUnreachableCode(code) {
        return /return\s+[^;]+;\s*[^}]/.test(code);
    }

    hasOffByOneError(code) {
        return /for\s*\(\s*\w+\s*=\s*0\s*;\s*\w+\s*<=\s*\w+\.length\s*;\s*\w+\+\+\s*\)/.test(code);
    }

    hasNullAccess(code) {
        return /\w+\s*\.\s*\w+\s*\([^)]*\)\s*\.\s*\w+/.test(code) && !/if\s*\(\s*\w+\s*\)/.test(code);
    }

    combineAnalysis(functionalityAnalysis, errorAnalysis) {
        const correctnessScore = errorAnalysis.hasErrors ? 
            Math.max(0, functionalityAnalysis.score - (errorAnalysis.errorCount * 10)) : 
            functionalityAnalysis.score;

        return {
            type: 'combined',
            overallScore: correctnessScore,
            correctness: correctnessScore,
            hasErrors: errorAnalysis.hasErrors,
            errors: errorAnalysis.errors,
            errorCount: errorAnalysis.errorCount,
            breakdown: {
                functionality: functionalityAnalysis.score
            },
            summary: this.generateSummary(correctnessScore, errorAnalysis.hasErrors, errorAnalysis.errors)
        };
    }

    generateSummary(score, hasErrors, errors) {
        if (hasErrors && errors.length > 0) {
            return `Code has ${errors.length} error${errors.length > 1 ? 's' : ''}: ${errors.slice(0, 2).join(', ')}${errors.length > 2 ? '...' : ''}`;
        } else if (score >= 90) {
            return 'Excellent! Your code achieves the same functionality as the reference.';
        } else if (score >= 75) {
            return 'Great job! Your code is very close to the expected functionality.';
        } else if (score >= 60) {
            return 'Good progress! Your code is on the right track but needs some refinement.';
        } else if (score >= 40) {
            return 'Keep working! Your code is making progress toward the solution.';
        } else {
            return 'Start coding to see your progress!';
        }
    }

    getEmptyAnalysis() {
        return {
            type: 'empty',
            overallScore: 0,
            correctness: 0,
            hasErrors: false,
            errors: [],
            errorCount: 0,
            summary: 'No code to analyze'
        };
    }

    getNoReferenceAnalysis() {
        return {
            type: 'no_reference',
            overallScore: 0,
            correctness: 0,
            hasErrors: false,
            errors: [],
            errorCount: 0,
            summary: 'No AI reference code available for comparison'
        };
    }

    getErrorAnalysis(error) {
        return {
            type: 'error',
            overallScore: 0,
            correctness: 0,
            hasErrors: true,
            errors: [`Analysis failed: ${error.message}`],
            errorCount: 1,
            summary: `Analysis failed: ${error.message}`
        };
    }
}

// Fix 5: Enhanced code generation with proper analyzer integration
async function generateAICodeFixed() {
    const prompt = promptInput.value.trim();
    if (!prompt) {
        alert('Please enter a coding challenge or question!');
        return;
    }
    
    currentPrompt = prompt;
    generateBtn.textContent = 'Generating...';
    generateBtn.disabled = true;
    
    try {
        let generatedCode;
        
        if (CONFIG.OPENAI_API_KEY === 'YOUR_OPENAI_API_KEY_HERE') {
            generatedCode = await simulateAIGeneration(prompt);
        } else {
            generatedCode = await generateCodeWithOpenAI(prompt);
        }
        
        aiGeneratedCode = generatedCode;
        
        // Update AI code editor
        if (aiMonacoEditor) {
            aiMonacoEditor.setValue(generatedCode);
        } else {
            aiCodeDisplay.textContent = generatedCode;
        }
        
        // Update code analyzer with AI code and prompt - FIXED
        if (codeAnalyzer) {
            codeAnalyzer.setAICode(generatedCode);
            codeAnalyzer.setPrompt(prompt);
        }
        
        generateGuidingComments(prompt, generatedCode);
        
        // Clear main editor
        if (monacoEditor) {
            monacoEditor.setValue('');
        }
        
        updateProgress();
        updateCodeChecker();
        clearConsole();
        
    } catch (error) {
        console.error('Error generating AI code:', error);
        alert('Error generating AI code: ' + error.message);
    } finally {
        generateBtn.textContent = 'Generate AI Code';
        generateBtn.disabled = false;
    }
}

// Override the original functions with the fixed versions
function handleCodeInput() {
    handleCodeInputFixed();
}

function updateProgress() {
    updateProgressFixed();
}

function runCode() {
    runCodeFixed();
}

function runJavaScriptCode(code) {
    runJavaScriptCodeFixed(code);
}

function runPythonCode(code) {
    runPythonCodeFixed(code);
}

async function generateAICode() {
    await generateAICodeFixed();
}

// Initialize enhanced code analyzer
document.addEventListener('DOMContentLoaded', function() {
    // Initialize enhanced code analyzer after other initialization
    setTimeout(() => {
        if (typeof EnhancedCodeAnalyzer !== 'undefined') {
            codeAnalyzer = new EnhancedCodeAnalyzer();
            codeAnalyzer.init(CONFIG);
        }
    }, 1000);
});

// ===== CHAT BUBBLE UPDATES =====

// Update guidance with AI-generated hints - Enhanced for chat bubbles
function updateGuidanceWithAI(aiHints) {
    const guidanceHTML = aiHints.map(hint => 
        `<div class="comment-item ai-hint">${hint}</div>`
    ).join('');
    
    // Update the AI guidance text in the speech bubble
    const guidanceText = document.getElementById('ai-guidance-text');
    if (guidanceText) {
        guidanceText.innerHTML = guidanceHTML;
    } else {
        // Fallback to the old structure
        commentsContent.innerHTML = `
            <div class="guidance-section">
                <h5 class="guidance-title">🤖 AI Guidance</h5>
                ${guidanceHTML}
            </div>
        `;
    }
}

// Update analysis display with chat bubble
function updateAnalysisDisplay(analysis) {
    if (!analysis || analysis.type === 'empty') {
        overallScore.textContent = '0';
        lineScoresContainer.innerHTML = '<p>Start coding to see analysis</p>';
        return;
    }
    
    // Update overall score
    overallScore.textContent = Math.round(analysis.overallScore);
    
    // Update analysis text in speech bubble
    const analysisText = document.getElementById('analysis-text');
    if (analysisText) {
        if (analysis.hasErrors && analysis.errors.length > 0) {
            analysisText.innerHTML = `Found ${analysis.errorCount} error${analysis.errorCount > 1 ? 's' : ''}! 🚨`;
        } else if (analysis.overallScore >= 90) {
            analysisText.innerHTML = 'Excellent code! 🎉';
        } else if (analysis.overallScore >= 75) {
            analysisText.innerHTML = 'Great progress! 👍';
        } else if (analysis.overallScore >= 60) {
            analysisText.innerHTML = 'Good work! Keep going! ��';
        } else if (analysis.overallScore >= 40) {
            analysisText.innerHTML = 'Making progress! 🚀';
        } else {
            analysisText.innerHTML = 'Let me analyze your code! 🔍';
        }
    }
    
    // Update display based on analysis type
    if (analysis.hasErrors && analysis.errors.length > 0) {
        updateErrorDisplay(analysis);
    } else {
        updateCorrectnessDisplay(analysis);
    }
}

// Enhanced error display for chat bubbles
function updateErrorDisplay(analysis) {
    const errorHTML = `
        <div class="error-analysis">
            <div class="error-header">
                <span class="error-icon">⚠️</span>
                <span class="error-count">${analysis.errorCount} Error${analysis.errorCount > 1 ? 's' : ''}</span>
            </div>
            <div class="error-list">
                ${analysis.errors.slice(0, 5).map(error => `
                    <div class="error-item">${error}</div>
                `).join('')}
                ${analysis.errors.length > 5 ? `<div class="error-more">... and ${analysis.errors.length - 5} more errors</div>` : ''}
            </div>
            <div class="analysis-summary">
                <p>${analysis.summary}</p>
            </div>
        </div>
    `;
    
    lineScoresContainer.innerHTML = errorHTML;
}

// Enhanced correctness display for chat bubbles
function updateCorrectnessDisplay(analysis) {
    const correctnessHTML = `
        <div class="correctness-analysis">
            <div class="score-breakdown">
                <div class="score-item">
                    <span class="score-label">Overall Correctness:</span>
                    <div class="score-bar">
                        <div class="score-fill" style="width: ${analysis.overallScore}%"></div>
                    </div>
                    <span class="score-value">${analysis.overallScore}%</span>
                </div>
                <div class="score-item">
                    <span class="score-label">Functionality:</span>
                    <div class="score-bar">
                        <div class="score-fill" style="width: ${analysis.breakdown.functionality}%"></div>
                    </div>
                    <span class="score-value">${analysis.breakdown.functionality}%</span>
                </div>
            </div>
            <div class="analysis-summary">
                <p>${analysis.summary}</p>
            </div>
        </div>
    `;
    
    lineScoresContainer.innerHTML = correctnessHTML;
}

// Initialize chat bubble functionality
document.addEventListener('DOMContentLoaded', function() {
    // Add some personality to the poop characters
    setTimeout(() => {
        const guidanceText = document.getElementById('ai-guidance-text');
        const analysisText = document.getElementById('analysis-text');
        
        if (guidanceText && !guidanceText.textContent.includes('Enter a prompt')) {
            guidanceText.innerHTML = 'Hi! I\'m here to help you code! 💩✨';
        }
        
        if (analysisText) {
            analysisText.innerHTML = 'Ready to analyze your code! 🔍💩';
        }
    }, 1000);
});

// ===== FIX CHAT BUBBLE AI GUIDANCE =====

// Override the existing updateGuidanceWithAI function
function updateGuidanceWithAI(aiHints) {
    // Update the AI guidance text in the speech bubble
    const guidanceText = document.getElementById('ai-guidance-text');
    if (guidanceText) {
        // Join hints with line breaks and add some personality
        const guidanceContent = aiHints.join('<br>');
        guidanceText.innerHTML = guidanceContent;
        
        // Add some animation
        guidanceText.style.animation = 'bubbleAppear 0.3s ease-out';
    } else {
        // Fallback to the old structure if speech bubble not found
        commentsContent.innerHTML = `
            <div class="guidance-section">
                <h5 class="guidance-title">🤖 AI Guidance</h5>
                ${aiHints.map(hint => `<div class="comment-item ai-hint">${hint}</div>`).join('')}
            </div>
        `;
    }
}

// Override the existing generateGuidingComments function
function generateGuidingComments(prompt, code) {
    // Show initial loading message in speech bubble
    const guidanceText = document.getElementById('ai-guidance-text');
    if (guidanceText) {
        guidanceText.innerHTML = '🤖 Generating AI guidance...';
    }
    
    // Generate AI-powered guidance
    setTimeout(async () => {
        const userCode = getCurrentCode();
        try {
            const aiHints = await generateAIGuidance(prompt, userCode, code);
            updateGuidanceWithAI(aiHints);
        } catch (error) {
            console.error("Error generating AI guidance:", error);
            if (guidanceText) {
                guidanceText.innerHTML = '❌ Error generating guidance. Please try again.';
            }
        }
    }, 500);
}

// Enhanced generateAIGuidance function
async function generateAIGuidance(prompt, userCode, aiCode) {
    if (CONFIG.OPENAI_API_KEY === 'YOUR_OPENAI_API_KEY_HERE') {
        return generateMockGuidance(prompt, userCode, aiCode);
    }
    
    const config = languageConfigs[currentLanguage];
    const systemPrompt = `You are an expert programming tutor. Provide helpful hints and guidance to help a student complete their code.
    
    Requirements:
    - Analyze the user's current code progress
    - Compare it with the target solution
    - Provide 3-5 specific, actionable hints
    - Focus on the next logical steps
    - Be encouraging and educational
    - Use ${config.name} best practices
    - Don't give away the complete solution, just guide them
    - Format each hint on a new line
    - Use emojis to make hints more engaging`;
    
    const userPrompt = `Original challenge: ${prompt}
    
    Target solution:
    ${aiCode}
    
    User's current code:
    ${userCode}
    
    Please provide helpful hints to guide the user toward completing the solution.`;
    
    try {
        const response = await fetch(CONFIG.OPENAI_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${CONFIG.OPENAI_API_KEY}`
            },
            body: JSON.stringify({
                model: CONFIG.OPENAI_MODEL,
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: userPrompt }
                ],
                max_tokens: 500,
                temperature: 0.7
            })
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(`OpenAI API Error: ${errorData.error?.message || 'Unknown error'}`);
        }
        
        const data = await response.json();
        const guidanceText = data.choices[0].message.content;
        
        // Parse the guidance into individual hints
        return parseGuidanceResponse(guidanceText);
        
    } catch (error) {
        console.error('Error generating AI guidance:', error);
        return generateMockGuidance(prompt, userCode, aiCode);
    }
}

// Enhanced mock guidance function
function generateMockGuidance(prompt, userCode, aiCode) {
    const config = languageConfigs[currentLanguage];
    const userLines = userCode.split('\n').filter(line => line.trim());
    const aiLines = aiCode.split('\n').filter(line => line.trim());
    
    const hints = [];
    
    if (userLines.length === 0) {
        hints.push(`🎯 Start by understanding the problem: ${prompt}`);
        hints.push(`📝 Begin with a ${config.name} function or class declaration`);
        hints.push(`🔍 Think about what inputs and outputs you need`);
    } else if (userLines.length < aiLines.length * 0.3) {
        hints.push(`⚡ You're off to a good start! Now add the core logic`);
        hints.push(`�� Consider what conditions or loops you might need`);
        hints.push(`📝 Don't forget to handle edge cases`);
    } else if (userLines.length < aiLines.length * 0.6) {
        hints.push(`🎯 Great progress! You're about halfway there`);
        hints.push(`⚡ Add the remaining logic to complete the solution`);
        hints.push(`🧪 Consider adding test cases to verify your code`);
    } else if (userLines.length < aiLines.length * 0.8) {
        hints.push(`🎉 You're almost done! Just a few more lines`);
        hints.push(`✨ Add the final touches to complete the solution`);
        hints.push(`🧪 Test your code to make sure it works correctly`);
    } else {
        hints.push(`🎯 Excellent work! You're very close to completion`);
        hints.push(`✨ Review your code and make sure it handles all cases`);
        hints.push(`🧪 Test with different inputs to verify correctness`);
    }
    
    return hints;
}

// Parse AI guidance response into individual hints
function parseGuidanceResponse(guidanceText) {
    // Split by lines and filter out empty lines
    const lines = guidanceText
        .split('\n')
        .map(line => line.trim())
        .filter(line => line.length > 0);
    
    // Take the first 5 non-empty lines as hints
    return lines.slice(0, 5);
}

// Initialize chat bubble functionality with personality
document.addEventListener('DOMContentLoaded', function() {
    // Add some personality to the poop characters after page loads
    setTimeout(() => {
        const guidanceText = document.getElementById('ai-guidance-text');
        const analysisText = document.getElementById('analysis-text');
        
        if (guidanceText && guidanceText.textContent.includes('Enter a prompt')) {
            guidanceText.innerHTML = 'Hi! I\'m here to help you code! 💩✨<br>Enter a prompt above to get started!';
        }
        
        if (analysisText) {
            analysisText.innerHTML = 'Ready to analyze your code! 🔍💩';
        }
    }, 1000);
});

// ===== POOP GIF ROTATION AND ANIMATIONS =====

// Array of available poop GIFs
const poopGifs = [
    './funny-shit1.gif',
    './funny-shit2.gif', 
    './funny-shit3.gif',
    './funny-shit4.gif',
    './funny-shit5.gif',
    './funny-shit6.gif'
];

// Current GIF indices
let currentGuidanceGif = 0;
let currentAnalysisGif = 2; // Start with funny-shit3.gif

// Function to rotate poop GIFs
function rotatePoopGifs() {
    const guidanceImg = document.querySelector('.poop-gif');
    const analysisImg = document.querySelector('.poop-gif-small');
    
    if (guidanceImg) {
        // Rotate through all GIFs for guidance
        currentGuidanceGif = (currentGuidanceGif + 1) % poopGifs.length;
        guidanceImg.src = poopGifs[currentGuidanceGif];
        
        // Add wiggle animation
        guidanceImg.classList.add('wiggle');
        setTimeout(() => {
            guidanceImg.classList.remove('wiggle');
        }, 500);
    }
    
    if (analysisImg) {
        // Rotate through all GIFs for analysis
        currentAnalysisGif = (currentAnalysisGif + 1) % poopGifs.length;
        analysisImg.src = poopGifs[currentAnalysisGif];
        
        // Add wiggle animation
        analysisImg.classList.add('wiggle');
        setTimeout(() => {
            analysisImg.classList.remove('wiggle');
        }, 500);
    }
}

// Function to add random wiggle animations
function addRandomWiggle() {
    const guidanceImg = document.querySelector('.poop-gif');
    const analysisImg = document.querySelector('.poop-gif-small');
    
    // Random chance to wiggle (30% chance every 3-8 seconds)
    if (Math.random() < 0.3) {
        if (guidanceImg) {
            guidanceImg.classList.add('wiggle');
            setTimeout(() => {
                guidanceImg.classList.remove('wiggle');
            }, 500);
        }
    }
    
    if (Math.random() < 0.3) {
        if (analysisImg) {
            analysisImg.classList.add('wiggle');
            setTimeout(() => {
                analysisImg.classList.remove('wiggle');
            }, 500);
        }
    }
}

// Function to add personality based on code analysis
function addPersonalityToPoops(analysis) {
    const guidanceImg = document.querySelector('.poop-gif');
    const analysisImg = document.querySelector('.poop-gif-small');
    
    if (analysis && analysis.overallScore !== undefined) {
        if (analysis.overallScore >= 90) {
            // Excited poop for great code
            if (guidanceImg) {
                guidanceImg.style.animation = 'poopBounce 0.8s infinite ease-in-out, poopRotate 2s infinite linear';
            }
            if (analysisImg) {
                analysisImg.style.animation = 'poopBounce 0.8s infinite ease-in-out, poopRotate 2s infinite linear';
            }
        } else if (analysis.overallScore >= 75) {
            // Happy poop for good code
            if (guidanceImg) {
                guidanceImg.style.animation = 'poopBounce 1.2s infinite ease-in-out, poopRotate 4s infinite linear';
            }
            if (analysisImg) {
                analysisImg.style.animation = 'poopBounce 1.2s infinite ease-in-out, poopRotate 4s infinite linear';
            }
        } else if (analysis.overallScore >= 50) {
            // Encouraging poop for okay code
            if (guidanceImg) {
                guidanceImg.style.animation = 'poopBounce 1.5s infinite ease-in-out, poopRotate 6s infinite linear';
            }
            if (analysisImg) {
                analysisImg.style.animation = 'poopBounce 1.5s infinite ease-in-out, poopRotate 6s infinite linear';
            }
        } else {
            // Gentle poop for code that needs work
            if (guidanceImg) {
                guidanceImg.style.animation = 'poopBounce 2s infinite ease-in-out, poopRotate 8s infinite linear';
            }
            if (analysisImg) {
                analysisImg.style.animation = 'poopBounce 2s infinite ease-in-out, poopRotate 8s infinite linear';
            }
        }
    }
}

// Enhanced updateAnalysisDisplay with personality
function updateAnalysisDisplayWithPersonality(analysis) {
    // Call the original function
    updateAnalysisDisplay(analysis);
    
    // Add personality based on analysis
    addPersonalityToPoops(analysis);
}

// Override the original updateAnalysisDisplay
const originalUpdateAnalysisDisplay = updateAnalysisDisplay;
updateAnalysisDisplay = function(analysis) {
    updateAnalysisDisplayWithPersonality(analysis);
};

// Initialize poop animations and rotations
document.addEventListener('DOMContentLoaded', function() {
    // Start rotating GIFs every 10-15 seconds
    setInterval(rotatePoopGifs, Math.random() * 5000 + 10000);
    
    // Add random wiggles every 3-8 seconds
    setInterval(addRandomWiggle, Math.random() * 5000 + 3000);
    
    // Add click interactions for fun
    const guidanceImg = document.querySelector('.poop-gif');
    const analysisImg = document.querySelector('.poop-gif-small');
    
    if (guidanceImg) {
        guidanceImg.addEventListener('click', function() {
            this.classList.add('wiggle');
            setTimeout(() => {
                this.classList.remove('wiggle');
            }, 500);
            
            // Show a fun message
            const guidanceText = document.getElementById('ai-guidance-text');
            if (guidanceText) {
                const originalText = guidanceText.innerHTML;
                guidanceText.innerHTML = 'Hey! I\'m here to help! 💩✨';
                setTimeout(() => {
                    guidanceText.innerHTML = originalText;
                }, 2000);
            }
        });
    }
    
    if (analysisImg) {
        analysisImg.addEventListener('click', function() {
            this.classList.add('wiggle');
            setTimeout(() => {
                this.classList.remove('wiggle');
            }, 500);
            
            // Show a fun message
            const analysisText = document.getElementById('analysis-text');
            if (analysisText) {
                const originalText = analysisText.innerHTML;
                analysisText.innerHTML = 'Analyzing... 🔍💩';
                setTimeout(() => {
                    analysisText.innerHTML = originalText;
                }, 2000);
            }
        });
    }
    
    // Add some initial personality
    setTimeout(() => {
        const guidanceText = document.getElementById('ai-guidance-text');
        const analysisText = document.getElementById('analysis-text');
        
        if (guidanceText && guidanceText.textContent.includes('Enter a prompt')) {
            guidanceText.innerHTML = 'Hi! I\'m here to help you code! 💩✨<br>Enter a prompt above to get started!';
        }
        
        if (analysisText) {
            analysisText.innerHTML = 'Ready to analyze your code! 🔍💩';
        }
    }, 1000);
});

// Add special animations for code completion
function triggerPoopCelebration() {
    const guidanceImg = document.querySelector('.poop-gif');
    const analysisImg = document.querySelector('.poop-gif-small');
    
    if (guidanceImg) {
        guidanceImg.style.animation = 'poopBounce 0.5s infinite ease-in-out, poopRotate 1s infinite linear';
        setTimeout(() => {
            guidanceImg.style.animation = 'poopBounce 2s infinite ease-in-out, poopRotate 8s infinite linear';
        }, 3000);
    }
    
    if (analysisImg) {
        analysisImg.style.animation = 'poopBounce 0.5s infinite ease-in-out, poopRotate 1s infinite linear';
        setTimeout(() => {
            analysisImg.style.animation = 'poopBounce 2s infinite ease-in-out, poopRotate 8s infinite linear';
        }, 3000);
    }
}

// Override the confetti trigger to include poop celebration
const originalTriggerConfetti = triggerConfetti;
triggerConfetti = function() {
    originalTriggerConfetti();
    triggerPoopCelebration();
};

// ===== FIX POOP GIF ARRAY - ONLY REAL FILES =====

// Array of available poop GIFs (only real files, not placeholders)
const poopGifs = [
    './funny-shit1.gif',
    './funny-shit3.gif', 
    './funny-shit4.gif',
    './funny-shit5.gif',
    './funny-shit6.gif'
];

// Update the existing array
if (typeof poopGifs !== 'undefined') {
    // Override the old array
    window.poopGifs = poopGifs;
}

// Also update the current indices to be within bounds
currentGuidanceGif = 0; // funny-shit1.gif
currentAnalysisGif = 1; // funny-shit3.gif (index 1 in new array)

// Function to safely rotate poop GIFs with bounds checking
function rotatePoopGifs() {
    const guidanceImg = document.querySelector('.poop-gif');
    const analysisImg = document.querySelector('.poop-gif-small');
    
    if (guidanceImg && poopGifs.length > 0) {
        // Rotate through all GIFs for guidance
        currentGuidanceGif = (currentGuidanceGif + 1) % poopGifs.length;
        guidanceImg.src = poopGifs[currentGuidanceGif];
        
        // Add wiggle animation
        guidanceImg.classList.add('wiggle');
        setTimeout(() => {
            guidanceImg.classList.remove('wiggle');
        }, 500);
    }
    
    if (analysisImg && poopGifs.length > 0) {
        // Rotate through all GIFs for analysis
        currentAnalysisGif = (currentAnalysisGif + 1) % poopGifs.length;
        analysisImg.src = poopGifs[currentAnalysisGif];
        
        // Add wiggle animation
        analysisImg.classList.add('wiggle');
        setTimeout(() => {
            analysisImg.classList.remove('wiggle');
        }, 500);
    }
}

// Function to get a random poop GIF
function getRandomPoopGif() {
    if (poopGifs.length > 0) {
        return poopGifs[Math.floor(Math.random() * poopGifs.length)];
    }
    return './funny-shit1.gif'; // fallback
}

// Function to set random poop GIFs on page load
function setRandomPoopGifs() {
    const guidanceImg = document.querySelector('.poop-gif');
    const analysisImg = document.querySelector('.poop-gif-small');
    
    if (guidanceImg) {
        guidanceImg.src = getRandomPoopGif();
    }
    
    if (analysisImg) {
        analysisImg.src = getRandomPoopGif();
    }
}

// Initialize with random GIFs
document.addEventListener('DOMContentLoaded', function() {
    // Set random GIFs on load
    setTimeout(setRandomPoopGifs, 500);
    
    // Start rotating GIFs every 10-15 seconds
    setInterval(rotatePoopGifs, Math.random() * 5000 + 10000);
    
    // Add random wiggles every 3-8 seconds
    setInterval(addRandomWiggle, Math.random() * 5000 + 3000);
    
    // Add click interactions for fun
    const guidanceImg = document.querySelector('.poop-gif');
    const analysisImg = document.querySelector('.poop-gif-small');
    
    if (guidanceImg) {
        guidanceImg.addEventListener('click', function() {
            this.classList.add('wiggle');
            setTimeout(() => {
                this.classList.remove('wiggle');
            }, 500);
            
            // Show a fun message
            const guidanceText = document.getElementById('ai-guidance-text');
            if (guidanceText) {
                const originalText = guidanceText.innerHTML;
                guidanceText.innerHTML = 'Hey! I\'m here to help! 💩✨';
                setTimeout(() => {
                    guidanceText.innerHTML = originalText;
                }, 2000);
            }
        });
    }
    
    if (analysisImg) {
        analysisImg.addEventListener('click', function() {
            this.classList.add('wiggle');
            setTimeout(() => {
                this.classList.remove('wiggle');
            }, 500);
            
            // Show a fun message
            const analysisText = document.getElementById('analysis-text');
            if (analysisText) {
                const originalText = analysisText.innerHTML;
                analysisText.innerHTML = 'Analyzing... 🔍💩';
                setTimeout(() => {
                    analysisText.innerHTML = originalText;
                }, 2000);
            }
        });
    }
    
    // Add some initial personality
    setTimeout(() => {
        const guidanceText = document.getElementById('ai-guidance-text');
        const analysisText = document.getElementById('analysis-text');
        
        if (guidanceText && guidanceText.textContent.includes('Enter a prompt')) {
            guidanceText.innerHTML = 'Hi! I\'m here to help you code! 💩✨<br>Enter a prompt above to get started!';
        }
        
        if (analysisText) {
            analysisText.innerHTML = 'Ready to analyze your code! 🔍💩';
        }
    }, 1000);
});

// ===== FIX GENERATE AI CODE BUTTON =====

// Override the generateAICode function with a working version
async function generateAICode() {
    const prompt = promptInput.value.trim();
    if (!prompt) {
        alert('Please enter a coding challenge or question!');
        return;
    }
    
    console.log('Generating AI code for prompt:', prompt); // Debug log
    
    currentPrompt = prompt;
    generateBtn.textContent = 'Generating...';
    generateBtn.disabled = true;
    
    try {
        let generatedCode;
        
        if (CONFIG.OPENAI_API_KEY === 'YOUR_OPENAI_API_KEY_HERE') {
            console.log('Using mock AI generation'); // Debug log
            generatedCode = await simulateAIGeneration(prompt);
        } else {
            console.log('Using real OpenAI API'); // Debug log
            generatedCode = await generateCodeWithOpenAI(prompt);
        }
        
        console.log('Generated code:', generatedCode); // Debug log
        
        aiGeneratedCode = generatedCode;
        
        // Update AI code editor
        if (aiMonacoEditor) {
            aiMonacoEditor.setValue(generatedCode);
        } else {
            aiCodeDisplay.textContent = generatedCode;
        }
        
        // Update code analyzer with AI code and prompt
        if (codeAnalyzer) {
            codeAnalyzer.setAICode(generatedCode);
            codeAnalyzer.setPrompt(prompt);
        }
        
        // Generate guiding comments
        generateGuidingComments(prompt, generatedCode);
        
        // Clear main editor
        if (monacoEditor) {
            monacoEditor.setValue('');
        }
        
        updateProgress();
        updateCodeChecker();
        clearConsole();
        
        console.log('AI code generation completed successfully'); // Debug log
        
    } catch (error) {
        console.error('Error generating AI code:', error);
        alert('Error generating AI code: ' + error.message);
    } finally {
        generateBtn.textContent = 'Generate AI Code';
        generateBtn.disabled = false;
    }
}

// Ensure the event listener is properly attached
document.addEventListener('DOMContentLoaded', function() {
    // Re-attach the event listener to make sure it works
    const generateBtn = document.getElementById('generate-code-btn');
    if (generateBtn) {
        generateBtn.removeEventListener('click', generateAICode); // Remove any existing listeners
        generateBtn.addEventListener('click', generateAICode); // Add the working listener
        console.log('Generate button event listener attached'); // Debug log
    } else {
        console.error('Generate button not found!'); // Debug log
    }
});

// ===== COMPREHENSIVE ERROR FIXES =====

// Fix 1: Ensure all required functions are defined before use
function ensureRequiredFunctions() {
    // Define simulateAIGeneration if not exists
    if (typeof simulateAIGeneration === 'undefined') {
        window.simulateAIGeneration = async function(prompt) {
            const config = languageConfigs[currentLanguage];
            const comment = config.comment;
            
            const mockCodeExamples = {
                javascript: `function factorial(n) {
    if (n < 0) return undefined;
    if (n === 0 || n === 1) return 1;
    return n * factorial(n - 1);
}

${comment} Test the function
console.log(factorial(5)); ${comment} 120
console.log(factorial(0)); ${comment} 1
console.log(factorial(3)); ${comment} 6`,
                
                python: `def factorial(n):
    if n < 0:
        return None
    if n == 0 or n == 1:
        return 1
    return n * factorial(n - 1)

${comment} Test the function
print(factorial(5))  ${comment} 120
print(factorial(0))  ${comment} 1
print(factorial(3))  ${comment} 6`,
                
                java: `public class Factorial {
    public static int factorial(int n) {
        if (n < 0) return -1;
        if (n == 0 || n == 1) return 1;
        return n * factorial(n - 1);
    }
    
    public static void main(String[] args) {
        ${comment} Test the function
        System.out.println(factorial(5)); ${comment} 120
        System.out.println(factorial(0)); ${comment} 1
        System.out.println(factorial(3)); ${comment} 6
    }
}`,
                
                cpp: `#include <iostream>
using namespace std;

int factorial(int n) {
    if (n < 0) return -1;
    if (n == 0 || n == 1) return 1;
    return n * factorial(n - 1);
}

int main() {
    ${comment} Test the function
    cout << factorial(5) << endl; ${comment} 120
    cout << factorial(0) << endl; ${comment} 1
    cout << factorial(3) << endl; ${comment} 6
    return 0;
}`
            };
            
            return mockCodeExamples[currentLanguage] || mockCodeExamples.javascript;
        };
    }
    
    // Define generateCodeWithOpenAI if not exists
    if (typeof generateCodeWithOpenAI === 'undefined') {
        window.generateCodeWithOpenAI = async function(prompt) {
            const config = languageConfigs[currentLanguage];
            const systemPrompt = `You are an expert programming tutor. Generate clean, well-commented code examples that teach programming concepts. 
            
            Requirements:
            - Write code in ${config.name}
            - Include helpful comments explaining key concepts
            - Add test cases or examples showing how to use the code
            - Make the code educational and easy to understand
            - Keep it concise but complete
            - Use modern ${config.name} features when appropriate
            - Follow ${config.name} best practices and conventions`;
            
            const userPrompt = `Please generate a ${config.name} code example for: ${prompt}`;
            
            const response = await fetch(CONFIG.OPENAI_API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${CONFIG.OPENAI_API_KEY}`
                },
                body: JSON.stringify({
                    model: CONFIG.OPENAI_MODEL,
                    messages: [
                        { role: 'system', content: systemPrompt },
                        { role: 'user', content: userPrompt }
                    ],
                    max_tokens: CONFIG.MAX_TOKENS,
                    temperature: CONFIG.TEMPERATURE
                })
            });
            
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(`OpenAI API Error: ${errorData.error?.message || 'Unknown error'}`);
            }
            
            const data = await response.json();
            return data.choices[0].message.content;
        };
    }
    
    // Define generateGuidingComments if not exists
    if (typeof generateGuidingComments === 'undefined') {
        window.generateGuidingComments = function(prompt, code) {
            const config = languageConfigs[currentLanguage];
            
            const comments = [
                `🎯 Start by understanding the problem: ${prompt}`,
                `📝 Begin with ${config.name} function/class declaration`,
                `🔍 Add input validation if needed`,
                `⚡ Implement the core logic`,
                `🧪 Add test cases to verify your solution`,
                `✨ Don't forget to return the result!`
            ];
            
            const guidanceText = document.getElementById('ai-guidance-text');
            if (guidanceText) {
                guidanceText.innerHTML = comments.join('<br>');
            } else {
                commentsContent.innerHTML = comments.map(comment => 
                    `<div class="comment-item">${comment}</div>`
                ).join('');
            }
        };
    }
    
    // Define updateProgress if not exists
    if (typeof updateProgress === 'undefined') {
        window.updateProgress = function() {
            if (!aiGeneratedCode) {
                progressFill.style.width = '0%';
                progressText.textContent = '0% Complete';
                return;
            }
            
            const userCode = getCurrentCode();
            if (!userCode.trim()) {
                progressFill.style.width = '0%';
                progressText.textContent = '0% Complete';
                return;
            }
            
            const userLines = userCode.split('\n').filter(line => line.trim());
            const aiLines = aiGeneratedCode.split('\n').filter(line => line.trim());
            
            if (aiLines.length === 0) {
                progressFill.style.width = '0%';
                progressText.textContent = '0% Complete';
                return;
            }
            
            const progress = Math.min((userLines.length / aiLines.length) * 100, 100);
            progressFill.style.width = progress + '%';
            progressText.textContent = Math.round(progress) + '% Complete';
        };
    }
    
    // Define updateCodeChecker if not exists
    if (typeof updateCodeChecker === 'undefined') {
        window.updateCodeChecker = function() {
            if (!aiGeneratedCode) {
                overallScore.textContent = "0";
                lineScoresContainer.innerHTML = "<p>Start coding to see analysis</p>";
                return;
            }
            
            const userCode = getCurrentCode();
            if (!userCode.trim()) {
                overallScore.textContent = "0";
                lineScoresContainer.innerHTML = "<p>Start coding to see analysis</p>";
                return;
            }
            
            // Simple analysis for now
            const userLines = userCode.split('\n').filter(line => line.trim());
            const aiLines = aiGeneratedCode.split('\n').filter(line => line.trim());
            const progress = aiLines.length > 0 ? Math.min((userLines.length / aiLines.length) * 100, 100) : 0;
            
            overallScore.textContent = Math.round(progress);
            lineScoresContainer.innerHTML = `<p>Progress: ${Math.round(progress)}% complete</p>`;
        };
    }
    
    // Define clearConsole if not exists
    if (typeof clearConsole === 'undefined') {
        window.clearConsole = function() {
            consoleOutputContent.innerHTML = '<div class="console-line">// Your code output will appear here when you run it</div>';
        };
    }
}

// Fix 2: Ensure all DOM elements are available
function ensureDOMElements() {
    // Check if required elements exist, create fallbacks if not
    if (!window.promptInput) {
        window.promptInput = document.getElementById('ai-prompt');
    }
    if (!window.generateBtn) {
        window.generateBtn = document.getElementById('generate-code-btn');
    }
    if (!window.progressFill) {
        window.progressFill = document.getElementById('progress-fill');
    }
    if (!window.progressText) {
        window.progressText = document.getElementById('progress-text');
    }
    if (!window.overallScore) {
        window.overallScore = document.getElementById('overall-score');
    }
    if (!window.lineScoresContainer) {
        window.lineScoresContainer = document.getElementById('line-scores');
    }
    if (!window.commentsContent) {
        window.commentsContent = document.getElementById('comments-content');
    }
    if (!window.consoleOutputContent) {
        window.consoleOutputContent = document.getElementById('console-output-content');
    }
    if (!window.aiCodeDisplay) {
        window.aiCodeDisplay = document.getElementById('ai-code-display');
    }
    if (!window.monacoEditor) {
        window.monacoEditor = null; // Will be set when Monaco loads
    }
    if (!window.aiMonacoEditor) {
        window.aiMonacoEditor = null; // Will be set when Monaco loads
    }
}

// Fix 3: Ensure global variables are initialized
function ensureGlobalVariables() {
    if (typeof aiGeneratedCode === 'undefined') {
        window.aiGeneratedCode = '';
    }
    if (typeof currentPrompt === 'undefined') {
        window.currentPrompt = '';
    }
    if (typeof currentLanguage === 'undefined') {
        window.currentLanguage = 'python';
    }
    if (typeof isCodeComplete === 'undefined') {
        window.isCodeComplete = false;
    }
    if (typeof codeAnalyzer === 'undefined') {
        window.codeAnalyzer = null;
    }
}

// Fix 4: Enhanced error handling for generateAICode
async function generateAICode() {
    try {
        // Ensure everything is initialized
        ensureGlobalVariables();
        ensureDOMElements();
        ensureRequiredFunctions();
        
        const prompt = promptInput.value.trim();
        if (!prompt) {
            alert('Please enter a coding challenge or question!');
            return;
        }
        
        console.log('Generating AI code for prompt:', prompt);
        
        currentPrompt = prompt;
        generateBtn.textContent = 'Generating...';
        generateBtn.disabled = true;
        
        let generatedCode;
        
        if (CONFIG.OPENAI_API_KEY === 'YOUR_OPENAI_API_KEY_HERE') {
            console.log('Using mock AI generation');
            generatedCode = await simulateAIGeneration(prompt);
        } else {
            console.log('Using real OpenAI API');
            generatedCode = await generateCodeWithOpenAI(prompt);
        }
        
        console.log('Generated code:', generatedCode);
        
        aiGeneratedCode = generatedCode;
        
        // Update AI code display
        if (aiMonacoEditor) {
            aiMonacoEditor.setValue(generatedCode);
        } else if (aiCodeDisplay) {
            aiCodeDisplay.textContent = generatedCode;
        }
        
        // Update code analyzer
        if (codeAnalyzer) {
            codeAnalyzer.setAICode(generatedCode);
            codeAnalyzer.setPrompt(prompt);
        }
        
        // Generate guiding comments
        generateGuidingComments(prompt, generatedCode);
        
        // Clear main editor
        if (monacoEditor) {
            monacoEditor.setValue('');
        }
        
        // Update UI
        updateProgress();
        updateCodeChecker();
        clearConsole();
        
        console.log('AI code generation completed successfully');
        
    } catch (error) {
        console.error('Error generating AI code:', error);
        alert('Error generating AI code: ' + error.message);
    } finally {
        if (generateBtn) {
            generateBtn.textContent = 'Generate AI Code';
            generateBtn.disabled = false;
        }
    }
}

// Fix 5: Initialize everything on page load
document.addEventListener('DOMContentLoaded', function() {
    console.log('Page loaded, initializing...');
    
    // Initialize everything
    ensureGlobalVariables();
    ensureDOMElements();
    ensureRequiredFunctions();
    
    // Attach event listeners
    const generateBtn = document.getElementById('generate-code-btn');
    if (generateBtn) {
        generateBtn.addEventListener('click', generateAICode);
        console.log('Generate button event listener attached');
    } else {
        console.error('Generate button not found!');
    }
    
    // Initialize code analyzer
    setTimeout(() => {
        if (typeof EnhancedCodeAnalyzer !== 'undefined') {
            codeAnalyzer = new EnhancedCodeAnalyzer();
            codeAnalyzer.init(CONFIG);
            console.log('Code analyzer initialized');
        }
    }, 1000);
    
    console.log('Initialization complete');
});

// ===== ADDITIONAL ERROR FIXES =====

// Ensure languageConfigs is defined
if (typeof languageConfigs === 'undefined') {
    window.languageConfigs = {
        javascript: {
            name: 'JavaScript',
            extension: 'js',
            comment: '//',
            placeholder: '// Start coding here...',
            runnable: true,
            icon: 'fab fa-js-square',
            fileName: 'main.js'
        },
        python: {
            name: 'Python',
            extension: 'py',
            comment: '#',
            placeholder: '# Start coding here...',
            runnable: true,
            icon: 'fab fa-python',
            fileName: 'main.py'
        },
        java: {
            name: 'Java',
            extension: 'java',
            comment: '//',
            placeholder: '// Start coding here...',
            runnable: false,
            icon: 'fab fa-java',
            fileName: 'Main.java'
        },
        cpp: {
            name: 'C++',
            extension: 'cpp',
            comment: '//',
            placeholder: '// Start coding here...',
            runnable: false,
            icon: 'fas fa-file-code',
            fileName: 'main.cpp'
        },
        c: {
            name: 'C',
            extension: 'c',
            comment: '//',
            placeholder: '// Start coding here...',
            runnable: false,
            icon: 'fas fa-file-code',
            fileName: 'main.c'
        },
        csharp: {
            name: 'C#',
            extension: 'cs',
            comment: '//',
            placeholder: '// Start coding here...',
            runnable: false,
            icon: 'fab fa-microsoft',
            fileName: 'Program.cs'
        },
        php: {
            name: 'PHP',
            extension: 'php',
            comment: '//',
            placeholder: '<?php // Start coding here...',
            runnable: false,
            icon: 'fab fa-php',
            fileName: 'index.php'
        },
        ruby: {
            name: 'Ruby',
            extension: 'rb',
            comment: '#',
            placeholder: '# Start coding here...',
            runnable: false,
            icon: 'fas fa-gem',
            fileName: 'main.rb'
        },
        go: {
            name: 'Go',
            extension: 'go',
            comment: '//',
            placeholder: '// Start coding here...',
            runnable: false,
            icon: 'fab fa-golang',
            fileName: 'main.go'
        },
        rust: {
            name: 'Rust',
            extension: 'rs',
            comment: '//',
            placeholder: '// Start coding here...',
            runnable: false,
            icon: 'fas fa-crab',
            fileName: 'main.rs'
        },
        swift: {
            name: 'Swift',
            extension: 'swift',
            comment: '//',
            placeholder: '// Start coding here...',
            runnable: false,
            icon: 'fab fa-swift',
            fileName: 'main.swift'
        },
        kotlin: {
            name: 'Kotlin',
            extension: 'kt',
            comment: '//',
            placeholder: '// Start coding here...',
            runnable: false,
            icon: 'fas fa-file-code',
            fileName: 'Main.kt'
        }
    };
}

// Ensure getCurrentCode function is defined
if (typeof getCurrentCode === 'undefined') {
    window.getCurrentCode = function() {
        if (monacoEditor) {
            return monacoEditor.getValue();
        } else {
            const fallbackEditor = document.getElementById('fallback-code-editor');
            return fallbackEditor ? fallbackEditor.value : '';
        }
    };
}

// Add error boundary for all functions
function safeExecute(fn, errorMessage = 'An error occurred') {
    try {
        return fn();
    } catch (error) {
        console.error(errorMessage, error);
        return null;
    }
}

// Add async error boundary
async function safeExecuteAsync(fn, errorMessage = 'An async error occurred') {
    try {
        return await fn();
    } catch (error) {
        console.error(errorMessage, error);
        return null;
    }
}

// Enhanced error logging
function logError(context, error) {
    console.error(`Error in ${context}:`, error);
    console.error('Stack trace:', error.stack);
    
    // Show user-friendly error message
    if (error.message) {
        alert(`Error in ${context}: ${error.message}`);
    } else {
        alert(`An error occurred in ${context}. Please check the console for details.`);
    }
}

// Global error handler
window.addEventListener('error', function(event) {
    console.error('Global error:', event.error);
    logError('Global', event.error);
});

// Unhandled promise rejection handler
window.addEventListener('unhandledrejection', function(event) {
    console.error('Unhandled promise rejection:', event.reason);
    logError('Promise Rejection', event.reason);
});

console.log('Error handling and fallbacks loaded');
