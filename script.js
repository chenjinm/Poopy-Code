// Global variables
let aiGeneratedCode = '';
let currentPrompt = '';
let lineScores = [];
let isCodeComplete = false;
let isAICodeVisible = false;
let currentLanguage = 'javascript';

// Language configurations
const languageConfigs = {
    javascript: {
        name: 'JavaScript',
        extension: 'js',
        comment: '//',
        placeholder: '// Start coding here...',
        runnable: true
    },
    python: {
        name: 'Python',
        extension: 'py',
        comment: '#',
        placeholder: '# Start coding here...',
        runnable: true
    },
    java: {
        name: 'Java',
        extension: 'java',
        comment: '//',
        placeholder: '// Start coding here...',
        runnable: false
    },
    cpp: {
        name: 'C++',
        extension: 'cpp',
        comment: '//',
        placeholder: '// Start coding here...',
        runnable: false
    },
    c: {
        name: 'C',
        extension: 'c',
        comment: '//',
        placeholder: '// Start coding here...',
        runnable: false
    },
    csharp: {
        name: 'C#',
        extension: 'cs',
        comment: '//',
        placeholder: '// Start coding here...',
        runnable: false
    },
    php: {
        name: 'PHP',
        extension: 'php',
        comment: '//',
        placeholder: '// Start coding here...',
        runnable: false
    },
    ruby: {
        name: 'Ruby',
        extension: 'rb',
        comment: '#',
        placeholder: '# Start coding here...',
        runnable: false
    },
    go: {
        name: 'Go',
        extension: 'go',
        comment: '//',
        placeholder: '// Start coding here...',
        runnable: false
    },
    rust: {
        name: 'Rust',
        extension: 'rs',
        comment: '//',
        placeholder: '// Start coding here...',
        runnable: false
    },
    swift: {
        name: 'Swift',
        extension: 'swift',
        comment: '//',
        placeholder: '// Start coding here...',
        runnable: false
    },
    kotlin: {
        name: 'Kotlin',
        extension: 'kt',
        comment: '//',
        placeholder: '// Start coding here...',
        runnable: false
    }
};

// DOM elements
const promptInput = document.getElementById('ai-prompt');
const generateBtn = document.getElementById('generate-code-btn');
const codeEditor = document.getElementById('code-editor');
const lineNumbers = document.getElementById('line-numbers');
const progressFill = document.getElementById('progress-fill');
const progressText = document.getElementById('progress-text');
const overallScore = document.getElementById('overall-score');
const lineScoresContainer = document.getElementById('line-scores');
const commentsContent = document.getElementById('comments-content');
const aiCodeDisplay = document.getElementById('ai-code-display');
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

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    setupEventListeners();
    updateLineNumbers();
    setupTabs();
    checkAPIKey();
    updateLanguage();
});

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

// Event listeners
function setupEventListeners() {
    generateBtn.addEventListener('click', generateAICode);
    codeEditor.addEventListener('input', handleCodeInput);
    codeEditor.addEventListener('keydown', handleKeyDown);
    codeEditor.addEventListener('scroll', syncScroll);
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
    
    // If there's existing AI code and a prompt, regenerate for the new language
    if (aiGeneratedCode && currentPrompt) {
        regenerateAICodeForLanguage();
    }
}

// Regenerate AI code for the new language
async function regenerateAICodeForLanguage() {
    if (!currentPrompt) return;
    
    generateBtn.textContent = 'Regenerating...';
    generateBtn.disabled = true;
    
    try {
        let generatedCode;
        
        if (CONFIG.OPENAI_API_KEY === 'YOUR_OPENAI_API_KEY_HERE') {
            // Fallback to mock data if no API key
            generatedCode = await simulateAIGeneration(currentPrompt);
        } else {
            // Use real OpenAI API
            generatedCode = await generateCodeWithOpenAI(currentPrompt);
        }
        
        aiGeneratedCode = generatedCode;
        
        // Update AI code display
        aiCodeDisplay.textContent = generatedCode;
        
        // Update guiding comments for new language
        generateGuidingComments(currentPrompt, generatedCode);
        
        // Reset progress and analysis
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

// Update language-specific settings
function updateLanguage() {
    const config = languageConfigs[currentLanguage];
    
    // Update placeholder
    codeEditor.placeholder = config.placeholder;
    
    // Update run button state
    if (config.runnable) {
        runCodeBtn.disabled = false;
        runCodeBtn.textContent = '▶ Run Code';
    } else {
        runCodeBtn.disabled = true;
        runCodeBtn.textContent = '▶ Not Runnable';
    }
    
    // Clear editor if switching languages and there's no user code
    if (codeEditor.value.trim() === '') {
        codeEditor.value = '';
        updateLineNumbers();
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
            // Fallback to mock data if no API key
            generatedCode = await simulateAIGeneration(prompt);
        } else {
            // Use real OpenAI API
            generatedCode = await generateCodeWithOpenAI(prompt);
        }
        
        aiGeneratedCode = generatedCode;
        
        // Display AI code in hidden section
        aiCodeDisplay.textContent = generatedCode;
        
        // Generate guiding comments
        generateGuidingComments(prompt, generatedCode);
        
        // Reset user code
        codeEditor.value = '';
        updateLineNumbers();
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
                {
                    role: 'system',
                    content: systemPrompt
                },
                {
                    role: 'user',
                    content: userPrompt
                }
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
}`,
        
        c: `#include <stdio.h>

int factorial(int n) {
    if (n < 0) return -1;
    if (n == 0 || n == 1) return 1;
    return n * factorial(n - 1);
}

int main() {
    ${comment} Test the function
    printf("%d\\n", factorial(5)); ${comment} 120
    printf("%d\\n", factorial(0)); ${comment} 1
    printf("%d\\n", factorial(3)); ${comment} 6
    return 0;
}`,
        
        csharp: `using System;

class Program {
    static int Factorial(int n) {
        if (n < 0) return -1;
        if (n == 0 || n == 1) return 1;
        return n * Factorial(n - 1);
    }
    
    static void Main() {
        ${comment} Test the function
        Console.WriteLine(Factorial(5)); ${comment} 120
        Console.WriteLine(Factorial(0)); ${comment} 1
        Console.WriteLine(Factorial(3)); ${comment} 6
    }
}`,
        
        php: `<?php
function factorial($n) {
    if ($n < 0) return -1;
    if ($n == 0 || $n == 1) return 1;
    return $n * factorial($n - 1);
}

${comment} Test the function
echo factorial(5) . "\\n"; ${comment} 120
echo factorial(0) . "\\n"; ${comment} 1
echo factorial(3) . "\\n"; ${comment} 6
?>`,
        
        ruby: `def factorial(n)
    return -1 if n < 0
    return 1 if n == 0 || n == 1
    n * factorial(n - 1)
end

${comment} Test the function
puts factorial(5)  ${comment} 120
puts factorial(0)  ${comment} 1
puts factorial(3)  ${comment} 6`,
        
        go: `package main
import "fmt"

func factorial(n int) int {
    if n < 0 {
        return -1
    }
    if n == 0 || n == 1 {
        return 1
    }
    return n * factorial(n - 1)
}

func main() {
    ${comment} Test the function
    fmt.Println(factorial(5)) ${comment} 120
    fmt.Println(factorial(0)) ${comment} 1
    fmt.Println(factorial(3)) ${comment} 6
}`,
        
        rust: `fn factorial(n: i32) -> i32 {
    if n < 0 {
        return -1;
    }
    if n == 0 || n == 1 {
        return 1;
    }
    n * factorial(n - 1)
}

fn main() {
    ${comment} Test the function
    println!("{}", factorial(5)); ${comment} 120
    println!("{}", factorial(0)); ${comment} 1
    println!("{}", factorial(3)); ${comment} 6
}`,
        
        swift: `func factorial(_ n: Int) -> Int {
    if n < 0 {
        return -1
    }
    if n == 0 || n == 1 {
        return 1
    }
    return n * factorial(n - 1)
}

${comment} Test the function
print(factorial(5)) ${comment} 120
print(factorial(0)) ${comment} 1
print(factorial(3)) ${comment} 6`,
        
        kotlin: `fun factorial(n: Int): Int {
    if (n < 0) return -1
    if (n == 0 || n == 1) return 1
    return n * factorial(n - 1)
}

fun main() {
    ${comment} Test the function
    println(factorial(5)) ${comment} 120
    println(factorial(0)) ${comment} 1
    println(factorial(3)) ${comment} 6
}`
    };
    
    // Return language-specific example or default to JavaScript
    return mockCodeExamples[currentLanguage] || mockCodeExamples.javascript;
}

// Generate guiding comments
function generateGuidingComments(prompt, code) {
    const config = languageConfigs[currentLanguage];
    const comment = config.comment;
    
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
    updateLineNumbers();
    updateProgress();
    updateCodeChecker();
}

// Handle special key events
function handleKeyDown(e) {
    if (e.key === 'Tab') {
        e.preventDefault();
        const start = codeEditor.selectionStart;
        const end = codeEditor.selectionEnd;
        const value = codeEditor.value;
        const config = languageConfigs[currentLanguage];
        
        // Use appropriate indentation based on language
        const indent = currentLanguage === 'python' ? '    ' : '    ';
        codeEditor.value = value.substring(0, start) + indent + value.substring(end);
        codeEditor.selectionStart = codeEditor.selectionEnd = start + indent.length;
    }
    
    // Ctrl+Enter to run code
    if (e.ctrlKey && e.key === 'Enter') {
        e.preventDefault();
        runCode();
    }
}

// Update line numbers
function updateLineNumbers() {
    const lines = codeEditor.value.split('\n');
    const lineNumbersHTML = lines.map((_, index) => 
        `<div>${index + 1}</div>`
    ).join('');
    lineNumbers.innerHTML = lineNumbersHTML;
}

// Sync scroll between editor and line numbers
function syncScroll() {
    lineNumbers.scrollTop = codeEditor.scrollTop;
}

// Update progress bar
function updateProgress() {
    if (!aiGeneratedCode) {
        progressFill.style.width = '0%';
        progressText.textContent = '0% Complete';
        return;
    }
    
    const userLines = codeEditor.value.split('\n').filter(line => line.trim());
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

// Update code checker
function updateCodeChecker() {
    if (!aiGeneratedCode || !codeEditor.value.trim()) {
        overallScore.textContent = '0';
        lineScoresContainer.innerHTML = '<p>Start coding to see line-by-line analysis</p>';
        return;
    }
    
    const userCode = codeEditor.value;
    const aiCode = aiGeneratedCode;
    
    const scores = calculateLineScores(userCode, aiCode);
    lineScores = scores;
    
    const avgScore = scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
    overallScore.textContent = Math.round(avgScore);
    
    updateLineScoresDisplay(scores);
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
    
    const code = codeEditor.value.trim();
    if (!code) {
        addConsoleOutput('// No code to run', 'error');
        return;
    }
    
    // Clear previous output
    clearConsole();
    
    if (currentLanguage === 'javascript') {
        runJavaScriptCode(code);
    } else if (currentLanguage === 'python') {
        runPythonCode(code);
    }
}

// Run JavaScript code
function runJavaScriptCode(code) {
    // Capture console.log output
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
        // Execute the code
        eval(code);
        
        // Display outputs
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
        // Restore original console methods
        console.log = originalLog;
        console.error = originalError;
        console.warn = originalWarn;
    }
}

// Run Python code (simulated)
function runPythonCode(code) {
    // For now, we'll simulate Python execution
    // In a real implementation, you'd need a Python interpreter
    addConsoleOutput('// Python execution is simulated in this demo', 'warn');
    addConsoleOutput('// In a real implementation, this would run actual Python code', 'warn');
    
    // Basic syntax checking
    try {
        // Simple Python syntax validation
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
        codeEditor.value = '';
        updateLineNumbers();
        updateProgress();
        updateCodeChecker();
        clearConsole();
    }
}

// Format code (basic indentation)
function formatCode() {
    const code = codeEditor.value;
    if (!code.trim()) return;
    
    const config = languageConfigs[currentLanguage];
    const lines = code.split('\n');
    let indentLevel = 0;
    const indentSize = currentLanguage === 'python' ? 4 : 4;
    
    const formattedLines = lines.map(line => {
        const trimmed = line.trim();
        if (!trimmed) return '';
        
        // Decrease indent for closing braces (non-Python languages)
        if (currentLanguage !== 'python' && (trimmed.startsWith('}') || trimmed.startsWith(']') || trimmed.startsWith(')'))) {
            indentLevel = Math.max(0, indentLevel - 1);
        }
        
        const indented = ' '.repeat(indentLevel * indentSize) + trimmed;
        
        // Increase indent for opening braces (non-Python languages)
        if (currentLanguage !== 'python' && (trimmed.endsWith('{') || trimmed.endsWith('[') || trimmed.endsWith('('))) {
            indentLevel++;
        }
        
        // Python-specific indentation
        if (currentLanguage === 'python' && (trimmed.endsWith(':') || trimmed.startsWith('def ') || trimmed.startsWith('class ') || trimmed.startsWith('if ') || trimmed.startsWith('for ') || trimmed.startsWith('while '))) {
            indentLevel++;
        }
        
        return indented;
    });
    
    codeEditor.value = formattedLines.join('\n');
    updateLineNumbers();
}

// Copy code to clipboard
async function copyCode() {
    const code = codeEditor.value;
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
    
    const userCode = codeEditor.value.trim();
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
    if (!aiGeneratedCode || !codeEditor.value.trim()) {
        comparisonContent.innerHTML = '<p>Complete your code to see detailed comparison</p>';
        return;
    }
    
    const userCode = codeEditor.value;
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
                    <span class="metric-value">${codeEditor.value.split('\n').filter(line => line.trim()).length}/${aiCode.split('\n').filter(line => line.trim()).length}</span>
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

// Add CSS for additional styling
const style = document.createElement('style');
style.textContent = `
    .editor-title-container {
        display: flex;
        align-items: center;
        gap: 8px;
    }
    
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
`;
document.head.appendChild(style);

// Poop Speaker functionality
class PoopSpeaker {
    constructor() {
        this.gifFiles = [
            'funny-shit.gif',
            'funny-shit1.gif',
            'funny-shit2.gif',
            'funny-shit3.gif',
            'funny-shit4.gif',
            'funny-shit5.gif',
            'funny-shit6.gif'
        ];
        this.messages = [
            "Enter a prompt above to get started!",
            "I'm here to help you code! 💩",
            "What coding challenge can I help with?",
            "Ready to generate some awesome code!",
            "Just type your question and I'll assist!",
            "Let's make some magic happen! ✨",
            "I'm your coding companion! 🚀"
        ];
        this.currentMessageIndex = 0;
        this.init();
    }

    init() {
        this.poopGif = document.querySelector('.poop-gif');
        this.guidanceText = document.getElementById('ai-guidance-text');
        this.analysisGif = document.querySelector('.poop-gif-small');
        this.analysisText = document.getElementById('analysis-text');
        
        if (this.poopGif && this.guidanceText) {
            this.startAnimation();
            this.addEventListeners();
        }
        
        if (this.analysisGif && this.analysisText) {
            this.startAnalysisAnimation();
        }
    }

    startAnimation() {
        // Change GIF every 3 seconds
        setInterval(() => {
            this.changeGif();
        }, 3000);

        // Change message every 5 seconds
        setInterval(() => {
            this.changeMessage();
        }, 5000);
    }

    changeGif() {
        if (this.poopGif) {
            const randomGif = this.gifFiles[Math.floor(Math.random() * this.gifFiles.length)];
            this.poopGif.src = `./${randomGif}`;
        }
    }

    changeMessage() {
        if (this.guidanceText) {
            this.currentMessageIndex = (this.currentMessageIndex + 1) % this.messages.length;
            this.guidanceText.textContent = this.messages[this.currentMessageIndex];
        }
    }

    startAnalysisAnimation() {
        const analysisMessages = [
            "Let me analyze your code! 🔍",
            "Checking for bugs... 🐛",
            "Looking for improvements... ✨",
            "Scanning for best practices... 📋",
            "Analyzing performance... ⚡",
            "Code quality check... ✅"
        ];
        
        let analysisIndex = 0;
        
        // Change analysis message every 4 seconds
        setInterval(() => {
            if (this.analysisText) {
                analysisIndex = (analysisIndex + 1) % analysisMessages.length;
                this.analysisText.textContent = analysisMessages[analysisIndex];
            }
        }, 4000);
        
        // Change analysis GIF every 5 seconds
        setInterval(() => {
            if (this.analysisGif) {
                const randomGif = this.gifFiles[Math.floor(Math.random() * this.gifFiles.length)];
                this.analysisGif.src = `./${randomGif}`;
            }
        }, 5000);
    }

    addEventListeners() {
        // Change message when user types in prompt
        const promptInput = document.getElementById('ai-prompt');
        if (promptInput) {
            promptInput.addEventListener('input', () => {
                if (promptInput.value.trim()) {
                    this.guidanceText.textContent = "Great! Now click 'Generate AI Code' to see the magic! ✨";
                } else {
                    this.guidanceText.textContent = "Enter a prompt above to get started!";
                }
            });
        }

        // Change message when code is generated
        const generateBtn = document.getElementById('generate-code-btn');
        if (generateBtn) {
            generateBtn.addEventListener('click', () => {
                setTimeout(() => {
                    this.guidanceText.textContent = "Code generated! Check the output below! 🎉";
                }, 1000);
            });
        }
    }
}

// Initialize poop speaker when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new PoopSpeaker();
});
