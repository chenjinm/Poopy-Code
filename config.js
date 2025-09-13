// OpenAI API Configuration
// Replace 'YOUR_OPENAI_API_KEY_HERE' with your actual OpenAI API key
// Get your API key from: https://platform.openai.com/api-keys

const CONFIG = {
    // OpenAI API Settings
    OPENAI_API_KEY: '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',
    OPENAI_API_URL: 'https://api.openai.com/v1/chat/completions',
    OPENAI_MODEL: 'gpt-3.5-turbo', // or 'gpt-4' for better results
    
    // API Request Settings
    MAX_TOKENS: 1000,
    TEMPERATURE: 0.7,
    
    // Code Analysis Settings
    MIN_SIMILARITY_THRESHOLD: 80, // Minimum similarity to trigger confetti
    PROGRESS_THRESHOLD: 90, // Progress percentage to consider code complete
    
    // UI Settings
    CONFETTI_DURATION: 5000, // Confetti animation duration in milliseconds
    DEBOUNCE_DELAY: 300 // Delay for real-time updates in milliseconds
};

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CONFIG;
}
