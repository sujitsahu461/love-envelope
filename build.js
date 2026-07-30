const fs = require('fs');

// Read original files
let scriptContent = fs.readFileSync('script.js', 'utf8');
let htmlContent = fs.readFileSync('index.html', 'utf8');

// Read Environment Variables (with fallback defaults)
const password = process.env.PASSWORD || '2311';
const recipient = process.env.RECIPIENT_NAME || 'Tanu';
const sender = process.env.SENDER_NAME || 'Sujit';

console.log(`Injecting environment variables...`);
console.log(`- Recipient: ${recipient}`);
console.log(`- Sender: ${sender}`);
console.log(`- Password: ${password ? '****' : '(default)'}`);

// Replace password in script.js (replacing "2311" password check)
scriptContent = scriptContent.replace(/entered !== "2311"/g, `entered !== "${password}"`);

// Replace Recipient Name ("Tanu") and Sender Name ("Sujit")
// Using global regex to replace all instances in JavaScript and HTML
scriptContent = scriptContent.replace(/Tanu/g, recipient);
scriptContent = scriptContent.replace(/Sujit/g, sender);

htmlContent = htmlContent.replace(/Tanu/g, recipient);
htmlContent = htmlContent.replace(/Sujit/g, sender);

// Write modified files back
fs.writeFileSync('script.js', scriptContent, 'utf8');
fs.writeFileSync('index.html', htmlContent, 'utf8');

console.log('Build completed: Environment variables injected successfully!');
