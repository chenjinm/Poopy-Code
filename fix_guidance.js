// Read the script.js file
const fs = require('fs');
let content = fs.readFileSync('script.js', 'utf8');

// Find the generateGuidingComments call and add success message after it
const pattern = /(\s+)(\/\/ Generate guiding comments\n\s+generateGuidingComments\(prompt, generatedCode\);)/g;
const replacement = '$1$2\n$1\n$1// Show success message\n$1const guidanceText = document.getElementById(\'ai-guidance-text\');\n$1if (guidanceText) {\n$1    guidanceText.innerHTML = \'✅ Code generated successfully! Check the guidance below.\';\n$1}';

content = content.replace(pattern, replacement);

// Write back to file
fs.writeFileSync('script.js', content);
console.log('Fixed guidance message');
