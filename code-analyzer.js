/**
 * Code Analyzer - Measures overall correctness and error-ness of user code
 * Compares user code with AI-generated code based on functionality rather than exact syntax
 */

class CodeAnalyzer {
    constructor() {
        this.aiCode = '';
        this.userCode = '';
        this.language = 'javascript';
        this.apiKey = null; // Will be set from config
        this.analysisCache = new Map();
    }

    /**
     * Initialize the analyzer with configuration
     */
    init(config) {
        this.apiKey = config.openaiApiKey;
        this.language = config.defaultLanguage || 'javascript';
    }

    /**
     * Set the AI-generated reference code
     */
    setAICode(code) {
        this.aiCode = code;
        this.analysisCache.clear(); // Clear cache when AI code changes
    }

    /**
     * Set the user-written code to analyze
     */
    setUserCode(code) {
        this.userCode = code;
    }

    /**
     * Set the programming language
     */
    setLanguage(language) {
        this.language = language;
    }

    /**
     * Main analysis function - returns overall correctness and error analysis
     */
    async analyzeCode() {
        if (!this.userCode.trim()) {
            return this.getEmptyAnalysis();
        }

        if (!this.aiCode.trim()) {
            return this.getNoReferenceAnalysis();
        }

        try {
            // Run analysis methods in parallel
            const [syntaxAnalysis, functionalityAnalysis, errorAnalysis] = await Promise.all([
                this.analyzeSyntax(),
                this.analyzeFunctionality(),
                this.analyzeErrors()
            ]);

            return this.combineAnalysis(syntaxAnalysis, functionalityAnalysis, errorAnalysis);
        } catch (error) {
            console.error('Code analysis error:', error);
            return this.getErrorAnalysis(error);
        }
    }

    /**
     * Analyze syntax correctness
     */
    async analyzeSyntax() {
        const errors = this.checkSyntaxErrors(this.userCode, this.language);
        const score = errors.length === 0 ? 100 : Math.max(0, 100 - (errors.length * 15));
        
        return {
            type: 'syntax',
            score: score,
            errors: errors,
            hasErrors: errors.length > 0
        };
    }

    /**
     * Analyze functionality by comparing code behavior
     */
    async analyzeFunctionality() {
        const userCode = this.userCode.trim();
        const aiCode = this.aiCode.trim();
        
        // Extract key functional elements
        const userFunctions = this.extractFunctions(userCode, this.language);
        const aiFunctions = this.extractFunctions(aiCode, this.language);
        const userVariables = this.extractVariables(userCode, this.language);
        const aiVariables = this.extractVariables(aiCode, this.language);
        const userLogic = this.extractLogicPatterns(userCode);
        const aiLogic = this.extractLogicPatterns(aiCode);

        // Calculate functionality score
        let score = 0;
        
        // Function matching (40% weight)
        const functionScore = this.calculateFunctionSimilarity(userFunctions, aiFunctions);
        score += functionScore * 0.4;
        
        // Variable usage (20% weight)
        const variableScore = this.calculateVariableSimilarity(userVariables, aiVariables);
        score += variableScore * 0.2;
        
        // Logic patterns (30% weight)
        const logicScore = this.calculateLogicSimilarity(userLogic, aiLogic);
        score += logicScore * 0.3;
        
        // Code structure (10% weight)
        const structureScore = this.analyzeCodeStructure(userCode);
        score += structureScore * 0.1;

        return {
            type: 'functionality',
            score: Math.min(100, Math.round(score)),
            hasErrors: false
        };
    }

    /**
     * Analyze for logic errors and other issues
     */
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
        
        // Check for runtime errors
        const runtimeErrors = this.checkRuntimeErrors(this.userCode, this.language);
        errors.push(...runtimeErrors);

        return {
            type: 'errors',
            errors: errors,
            hasErrors: errors.length > 0,
            errorCount: errors.length
        };
    }

    /**
     * Check for syntax errors
     */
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
                    if (trimmed.includes('=') && !trimmed.includes('==') && !trimmed.includes('===') && 
                        trimmed.includes('if') && !trimmed.includes('(')) {
                        errors.push(`Line ${index + 1}: Assignment in condition should use == or ===`);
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
                    
                case 'java':
                    if (trimmed.includes('public') && trimmed.includes('class') && !trimmed.includes('{')) {
                        errors.push(`Line ${index + 1}: Missing opening brace for class`);
                    }
                    break;
            }
        });
        
        return errors;
    }

    /**
     * Check for logic errors
     */
    checkLogicErrors(code, language) {
        const errors = [];
        
        // Check for infinite loops
        if (this.hasInfiniteLoop(code)) {
            errors.push('Potential infinite loop detected');
        }
        
        // Check for unreachable code
        if (this.hasUnreachableCode(code)) {
            errors.push('Unreachable code detected');
        }
        
        // Check for missing return statements
        if (this.hasMissingReturn(code, language)) {
            errors.push('Function may be missing return statement');
        }
        
        // Check for variable scope issues
        if (this.hasVariableScopeIssues(code, language)) {
            errors.push('Variable scope issues detected');
        }
        
        return errors;
    }

    /**
     * Check for common programming mistakes
     */
    checkCommonMistakes(code, language) {
        const errors = [];
        
        // Check for off-by-one errors
        if (this.hasOffByOneError(code)) {
            errors.push('Potential off-by-one error in loop');
        }
        
        // Check for null/undefined access
        if (this.hasNullAccess(code)) {
            errors.push('Potential null/undefined access');
        }
        
        // Check for division by zero
        if (this.hasDivisionByZero(code)) {
            errors.push('Potential division by zero');
        }
        
        return errors;
    }

    /**
     * Check for runtime errors
     */
    checkRuntimeErrors(code, language) {
        const errors = [];
        
        // Check for array bounds
        if (this.hasArrayBoundsError(code)) {
            errors.push('Potential array bounds error');
        }
        
        // Check for type errors
        if (this.hasTypeError(code, language)) {
            errors.push('Potential type error');
        }
        
        return errors;
    }

    /**
     * Extract function definitions from code
     */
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

    /**
     * Extract variable declarations from code
     */
    extractVariables(code, language) {
        const variables = [];
        const lines = code.split('\n');
        
        lines.forEach((line, index) => {
            const trimmed = line.trim();
            
            switch (language) {
                case 'javascript':
                    if (trimmed.includes('let ') || trimmed.includes('const ') || trimmed.includes('var ')) {
                        variables.push({ line: trimmed, lineNumber: index + 1 });
                    }
                    break;
                case 'python':
                    if (trimmed.includes('=') && !trimmed.includes('==') && !trimmed.includes('!=')) {
                        variables.push({ line: trimmed, lineNumber: index + 1 });
                    }
                    break;
                case 'java':
                    if (trimmed.includes('int ') || trimmed.includes('String ') || trimmed.includes('double ')) {
                        variables.push({ line: trimmed, lineNumber: index + 1 });
                    }
                    break;
            }
        });
        
        return variables;
    }

    /**
     * Extract logic patterns from code
     */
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

    /**
     * Calculate function similarity
     */
    calculateFunctionSimilarity(userFunctions, aiFunctions) {
        if (userFunctions.length === 0 && aiFunctions.length === 0) return 100;
        if (userFunctions.length === 0 || aiFunctions.length === 0) return 0;
        
        const userNames = userFunctions.map(f => this.extractFunctionName(f.line));
        const aiNames = aiFunctions.map(f => this.extractFunctionName(f.line));
        
        const commonFunctions = userNames.filter(name => 
            aiNames.some(aiName => name && aiName && name.toLowerCase() === aiName.toLowerCase())
        );
        
        return (commonFunctions.length / Math.max(userNames.length, aiNames.length)) * 100;
    }

    /**
     * Calculate variable similarity
     */
    calculateVariableSimilarity(userVariables, aiVariables) {
        if (userVariables.length === 0 && aiVariables.length === 0) return 100;
        if (userVariables.length === 0 || aiVariables.length === 0) return 50;
        
        const userNames = userVariables.map(v => this.extractVariableName(v.line));
        const aiNames = aiVariables.map(v => this.extractVariableName(v.line));
        
        const commonVariables = userNames.filter(name => 
            aiNames.some(aiName => name && aiName && name.toLowerCase() === aiName.toLowerCase())
        );
        
        return (commonVariables.length / Math.max(userNames.length, aiNames.length)) * 100;
    }

    /**
     * Calculate logic similarity
     */
    calculateLogicSimilarity(userLogic, aiLogic) {
        if (userLogic.length === 0 && aiLogic.length === 0) return 100;
        if (userLogic.length === 0 || aiLogic.length === 0) return 0;
        
        const commonPatterns = userLogic.filter(pattern => aiLogic.includes(pattern));
        return (commonPatterns.length / Math.max(userLogic.length, aiLogic.length)) * 100;
    }

    /**
     * Analyze code structure
     */
    analyzeCodeStructure(code) {
        let score = 0;
        
        // Check for proper indentation
        if (this.hasProperIndentation(code)) score += 25;
        
        // Check for comments
        if (this.hasComments(code)) score += 25;
        
        // Check for good naming
        if (this.hasGoodNaming(code)) score += 25;
        
        // Check for appropriate length
        if (this.hasAppropriateLength(code)) score += 25;
        
        return score;
    }

    /**
     * Extract function name from line
     */
    extractFunctionName(line) {
        const match = line.match(/(?:function\s+(\w+)|(\w+)\s*=>|def\s+(\w+)|public\s+\w+\s+(\w+))/);
        return match ? (match[1] || match[2] || match[3] || match[4]) : null;
    }

    /**
     * Extract variable name from line
     */
    extractVariableName(line) {
        const match = line.match(/(?:let|const|var)\s+(\w+)|(\w+)\s*=|(int|String|double)\s+(\w+)/);
        return match ? (match[1] || match[2] || match[4]) : null;
    }

    /**
     * Combine analysis results
     */
    combineAnalysis(syntaxAnalysis, functionalityAnalysis, errorAnalysis) {
        // Calculate overall correctness score
        const correctnessScore = Math.round(
            (syntaxAnalysis.score * 0.3) + 
            (functionalityAnalysis.score * 0.7)
        );

        return {
            type: 'combined',
            overallScore: correctnessScore,
            correctness: correctnessScore,
            hasErrors: errorAnalysis.hasErrors,
            errors: errorAnalysis.errors,
            errorCount: errorAnalysis.errorCount,
            breakdown: {
                syntax: syntaxAnalysis.score,
                functionality: functionalityAnalysis.score
            },
            summary: this.generateSummary(correctnessScore, errorAnalysis.hasErrors, errorAnalysis.errors)
        };
    }

    /**
     * Generate summary based on analysis
     */
    generateSummary(score, hasErrors, errors) {
        if (hasErrors && errors.length > 0) {
            return `Code has ${errors.length} error${errors.length > 1 ? 's' : ''}: ${errors.slice(0, 3).join(', ')}${errors.length > 3 ? '...' : ''}`;
        } else if (score >= 90) {
            return 'Excellent! Your code is highly correct and well-structured.';
        } else if (score >= 75) {
            return 'Good job! Your code is mostly correct with minor improvements needed.';
        } else if (score >= 60) {
            return 'Fair progress. Your code needs some work to match the expected functionality.';
        } else if (score >= 40) {
            return 'Keep working! Your code is on the right track but needs significant improvements.';
        } else {
            return 'Start coding to see your progress!';
        }
    }

    // Helper methods for error detection
    hasInfiniteLoop(code) {
        return /while\s*\(\s*true\s*\)|for\s*\(\s*;\s*;\s*\)/.test(code);
    }

    hasUnreachableCode(code) {
        return /return\s+[^;]+;\s*[^}]/.test(code);
    }

    hasMissingReturn(code, language) {
        if (language === 'python') {
            return /def\s+\w+\s*\([^)]*\):/.test(code) && !/return\s+/.test(code);
        }
        return false;
    }

    hasVariableScopeIssues(code, language) {
        return /let\s+\w+\s*=\s*\w+\s*;\s*let\s+\1/.test(code);
    }

    hasOffByOneError(code) {
        return /for\s*\(\s*\w+\s*=\s*0\s*;\s*\w+\s*<=\s*\w+\.length\s*;\s*\w+\+\+\s*\)/.test(code);
    }

    hasNullAccess(code) {
        return /\w+\s*\.\s*\w+\s*\([^)]*\)\s*\.\s*\w+/.test(code) && !/if\s*\(\s*\w+\s*\)/.test(code);
    }

    hasDivisionByZero(code) {
        return /\/\s*\w+\s*[^=]/.test(code) && !/if\s*\(\s*\w+\s*!=\s*0\s*\)/.test(code);
    }

    hasArrayBoundsError(code) {
        return /\[\s*\w+\s*\]/.test(code) && !/if\s*\(\s*\w+\s*<\s*\w+\.length\s*\)/.test(code);
    }

    hasTypeError(code, language) {
        if (language === 'javascript') {
            return /"string"\s*\+\s*\d+|\d+\s*\+\s*"string"/.test(code);
        }
        return false;
    }

    hasProperIndentation(code) {
        const lines = code.split('\n');
        return lines.some(line => line.startsWith('    '));
    }

    hasComments(code) {
        return /\/\/|\#|\/\*/.test(code);
    }

    hasGoodNaming(code) {
        const variables = code.match(/\b[a-zA-Z_][a-zA-Z0-9_]*\b/g) || [];
        return variables.some(name => name.length > 2 && !/^(if|else|for|while|def|function|class|return)$/.test(name));
    }

    hasAppropriateLength(code) {
        const lines = code.split('\n').filter(line => line.trim()).length;
        return lines >= 3 && lines <= 100;
    }

    /**
     * Get empty analysis for when no code is provided
     */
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

    /**
     * Get analysis when no AI reference code is available
     */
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

    /**
     * Get error analysis
     */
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

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CodeAnalyzer;
} else {
    window.CodeAnalyzer = CodeAnalyzer;
}
