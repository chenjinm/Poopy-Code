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

// SINGLE CLEAN GENERATE AI CODE FUNCTION
async function generateAICode() {
    const prompt = promptInput.value.trim();
    if (!prompt) {
        const guidanceText = document.getElementById('ai-guidance-text');
        if (guidanceText) {
            guidanceText.innerHTML = '💭 Please enter a coding challenge above to get started!';
        }
        return;
    }
    
    console.log('Generating AI code for prompt:', prompt);
    
    currentPrompt = prompt;
    generateBtn.textContent = 'Generating...';
    generateBtn.disabled = true;
    
    // Show generating message
    const guidanceText = document.getElementById('ai-guidance-text');
    if (guidanceText) {
        guidanceText.innerHTML = '🤖 Generating AI code...';
    }
    
    try {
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
        
        // Generate guiding comments - this should show proper guidance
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
        if (guidanceText) {
            guidanceText.innerHTML = '❌ Error generating code. Please try again.';
        }
    } finally {
        if (generateBtn) {
            generateBtn.textContent = 'Generate AI Code';
            generateBtn.disabled = false;
        }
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

// Generate guiding comments
function generateGuidingComments(prompt, code) {
    const guidanceText = document.getElementById('ai-guidance-text');
    if (guidanceText) {
        // Show initial guidance immediately
        const initialGuidance = [
            `🎯 Start by understanding: ${prompt}`,
            `📝 Begin with a function declaration`,
            `🔍 Add the core logic`,
            `⚡ Test your solution`,
            `✨ Don't forget to return the result!`
        ];
        
        guidanceText.innerHTML = initialGuidance.join('<br>');
        guidanceText.style.animation = 'bubbleAppear 0.3s ease-out';
        
        console.log('Initial guidance set successfully');
    }
}

// Handle code input
function handleCodeInput() {
    updateProgress();
    updateCodeChecker();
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
}

// Update code checker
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
    
    const userLines = userCode.split('\n').filter(line => line.trim());
    const aiLines = aiGeneratedCode.split('\n').filter(line => line.trim());
    const progress = aiLines.length > 0 ? Math.min((userLines.length / aiLines.length) * 100, 100) : 0;
    
    overallScore.textContent = Math.round(progress);
    lineScoresContainer.innerHTML = `<p>Progress: ${Math.round(progress)}% complete</p>`;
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
        const guidanceText = document.getElementById('ai-guidance-text');
        if (guidanceText) {
            guidanceText.innerHTML = '💭 No code to copy. Start coding first!';
        }
        return;
    }
    
    try {
        await navigator.clipboard.writeText(code);
        copyCodeBtn.textContent = 'Copied!';
        setTimeout(() => {
            copyCodeBtn.textContent = 'Copy';
        }, 2000);
        
        const guidanceText = document.getElementById('ai-guidance-text');
        if (guidanceText) {
            guidanceText.innerHTML = '✨ Code copied to clipboard!';
        }
    } catch (error) {
        console.error('Failed to copy code:', error);
        const guidanceText = document.getElementById('ai-guidance-text');
        if (guidanceText) {
            guidanceText.innerHTML = '❌ Failed to copy code. Please try again.';
        }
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
    
    .fallback-editor {
        height: 100%;
        width: 100%;
    }
`;
document.head.appendChild(style);

console.log('Clean script loaded successfully');
