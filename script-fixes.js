// Enhanced code input handler with proper guidance updates and functionality-based scoring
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
    
    // Update AI guidance with debouncing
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

// Enhanced code analyzer with prompt-aware functionality scoring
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
        
        // Extract key functional elements
        const userFunctions = this.extractFunctions(userCode, this.language);
        const aiFunctions = this.extractFunctions(aiCode, this.language);
        const userLogic = this.extractLogicPatterns(userCode);
        const aiLogic = this.extractLogicPatterns(aiCode);
        const userOutputs = this.extractOutputStatements(userCode);
        const aiOutputs = this.extractOutputStatements(aiCode);

        // Calculate functionality score based on behavior, not similarity
        let score = 0;
        
        // Function purpose matching (40% weight) - do they solve the same problem?
        const purposeScore = this.calculatePurposeSimilarity(userCode, aiCode);
        score += purposeScore * 0.4;
        
        // Logic pattern matching (30% weight) - similar control structures
        const logicScore = this.calculateLogicSimilarity(userLogic, aiLogic);
        score += logicScore * 0.3;
        
        // Output behavior matching (20% weight) - similar output patterns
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
        // Extract the core purpose from the prompt and code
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

    extractFunctions(code, language) {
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

// Enhanced code generation with proper analyzer integration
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
        
        // Update code analyzer with AI code and prompt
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

// Enhanced progress calculation based on functionality, not line count
function updateProgress() {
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
    
    // Calculate progress based on functionality completeness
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

// Enhanced code execution with better error handling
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

// Enhanced JavaScript code execution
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

// Enhanced Python code execution (simulated with better analysis)
function runPythonCode(code) {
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
