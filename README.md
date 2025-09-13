# Code Learning AI Website

A interactive code learning platform that uses AI to generate coding challenges and provides real-time feedback on your code.

## Features

- **AI-Powered Code Generation**: Enter a coding challenge or question to get AI-generated example code
- **Real-Time Code Analysis**: Get instant feedback on your code with line-by-line scoring
- **Progress Tracking**: Visual progress bar shows your completion percentage
- **Guiding Comments**: AI-generated hints and guidance to help you code
- **Interactive Code Editor**: Syntax highlighting and line numbers for better coding experience
- **Celebration Animation**: Confetti animation when you complete the code correctly
- **Comparison Tools**: Detailed analysis comparing your code with the AI-generated solution

## OpenAI Integration

This website can connect to OpenAI's API for real AI-generated code. Follow these steps to set it up:

### 1. Get Your OpenAI API Key

1. Go to [OpenAI Platform](https://platform.openai.com/api-keys)
2. Sign in or create an account
3. Click "Create new secret key"
4. Copy your API key

### 2. Configure the API Key

1. Open `config.js` in your code editor
2. Replace `YOUR_OPENAI_API_KEY_HERE` with your actual API key:
   ```javascript
   const CONFIG = {
       OPENAI_API_KEY: 'sk-your-actual-api-key-here',
       // ... other settings
   };
   ```

### 3. API Configuration Options

You can customize the AI behavior in `config.js`:

```javascript
const CONFIG = {
    // OpenAI API Settings
    OPENAI_API_KEY: 'your-api-key-here',
    OPENAI_MODEL: 'gpt-3.5-turbo', // or 'gpt-4' for better results
    MAX_TOKENS: 1000,
    TEMPERATURE: 0.7,
    
    // Code Analysis Settings
    MIN_SIMILARITY_THRESHOLD: 80, // Minimum similarity to trigger confetti
    PROGRESS_THRESHOLD: 90, // Progress percentage to consider code complete
    
    // UI Settings
    CONFETTI_DURATION: 5000, // Confetti animation duration
    DEBOUNCE_DELAY: 300 // Delay for real-time updates
};
```

### 4. Fallback Mode

If no API key is configured, the website will use mock data for demonstration purposes. You'll see a warning message at the top of the page.

## How to Use

1. **Enter a Prompt**: Type a coding challenge in the prompt box at the top (e.g., "Create a function that calculates the factorial of a number")

2. **Generate AI Code**: Click "Generate AI Code" to get an AI-generated solution

3. **Start Coding**: Type your code in the main editor area

4. **Get Feedback**: Watch the real-time analysis as you type:
   - Overall score in the right sidebar
   - Line-by-line scores showing correctness
   - Progress bar showing completion percentage
   - Guiding comments on the left

5. **View Results**: Use the tabs at the bottom to see:
   - AI Generated Code
   - Your Output
   - Detailed Comparison

6. **Celebrate**: When you complete the code correctly, enjoy the confetti animation!

## Example Prompts

- "Create a function that calculates the factorial of a number"
- "Write a Fibonacci sequence generator"
- "Implement bubble sort algorithm"
- "Create a function to reverse a string"
- "Build a simple calculator with basic operations"
- "Write a function to find the longest word in a string"

## Technical Details

- Built with vanilla HTML, CSS, and JavaScript
- Uses Prism.js for syntax highlighting
- Confetti.js for celebration animations
- OpenAI API integration for real AI code generation
- Responsive design that works on desktop and mobile
- Real-time code similarity analysis using Levenshtein distance

## File Structure

- `index.html` - Main HTML structure
- `styles.css` - CSS styling and responsive design
- `script.js` - JavaScript functionality and AI integration
- `config.js` - Configuration file for API keys and settings
- `README.md` - This documentation

## API Costs

Using OpenAI's API will incur costs based on usage:
- GPT-3.5-turbo: ~$0.002 per 1K tokens
- GPT-4: ~$0.03 per 1K tokens

A typical code generation request uses about 200-500 tokens, so costs are minimal for personal use.

## Security Notes

- Never commit your API key to version control
- Consider using environment variables for production
- The API key is stored in the client-side code, so only use this for personal/educational projects

## Future Enhancements

- Integration with other AI providers (Claude, Gemini, etc.)
- Support for multiple programming languages
- More sophisticated code analysis algorithms
- User accounts and progress tracking
- Collaborative coding features
- Offline mode with local AI models
