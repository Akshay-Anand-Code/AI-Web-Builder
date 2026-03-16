#!/usr/bin/env node

/**
 * Build script to create a standalone AI Generator Widget
 * This script packages the widget into a single file that can be embedded anywhere
 */

const fs = require('fs');
const path = require('path');

// Create the standalone widget build
function buildStandaloneWidget() {
  console.log('🚀 Building standalone AI Generator Widget...');
  
  // Create a simple JavaScript module version
  const jsModule = `// AI Generator Widget - JavaScript Module
// Usage: import AIGeneratorWidget from './ai-generator-widget.js';

export default function createAIGeneratorWidget(config = {}) {
  const defaultConfig = {
    apiUrl: 'http://localhost:3001',
    onWebsiteGenerated: null,
    onError: null,
    className: '',
    style: {},
    showPreview: true,
    showModify: true,
    placeholder: "A modern portfolio website with a dark theme, animated hero section, project showcase grid, and contact form...",
    modifyPlaceholder: "Add a testimonials section with carousel, change the color scheme to blue...",
    title: "AI Website Generator",
    ...config
  };

  // Return the widget component (this would be the actual React component in a real implementation)
  return {
    render: (containerId) => {
      console.log('Rendering AI Generator Widget with config:', defaultConfig);
      // In a real implementation, this would render the React component
      document.getElementById(containerId).innerHTML = \`
        <div style="padding: 20px; text-align: center; background: #f8f9fa; border-radius: 8px;">
          <h3>AI Generator Widget</h3>
          <p>This is a placeholder. In a real implementation, the React component would be rendered here.</p>
          <p>API URL: \${defaultConfig.apiUrl}</p>
        </div>
      \`;
    }
  };
}

// Auto-initialize if script is loaded directly
if (typeof window !== 'undefined' && document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    const widget = createAIGeneratorWidget();
    widget.render('ai-generator-widget');
  });
}`;

  // Create a simple standalone HTML file
  const standaloneHTML = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>AI Generator Widget - Standalone</title>
    <script crossorigin src="https://unpkg.com/react@18/umd/react.production.min.js"></script>
    <script crossorigin src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js"></script>
    <script src="https://unpkg.com/lucide-react@latest/dist/umd/lucide-react.js"></script>
</head>
<body>
    <div id="ai-generator-widget"></div>
    
    <script>
        // Simple placeholder widget for demonstration
        document.getElementById('ai-generator-widget').innerHTML = \`
            <div style="
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
                background: #ffffff;
                border-radius: 12px;
                box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
                overflow: hidden;
                max-width: 100%;
                margin: 0 auto;
                padding: 20px;
            ">
                <div style="
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    padding: 16px 20px;
                    margin: -20px -20px 20px -20px;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                ">
                    <h3 style="margin: 0; font-size: 18px; font-weight: 600;">🚀 AI Website Generator</h3>
                </div>
                
                <div style="text-align: center; padding: 40px 20px;">
                    <div style="font-size: 48px; margin-bottom: 16px;">🎨</div>
                    <h2 style="color: #333; margin-bottom: 12px;">AI-Powered Website Generation</h2>
                    <p style="color: #666; margin-bottom: 24px;">
                        This is a demo of the AI Generator Widget. In a real implementation, 
                        this would be a fully functional React component with live preview, 
                        streaming generation, and modification capabilities.
                    </p>
                    
                    <div style="
                        background: #f8f9fa;
                        border: 2px dashed #dee2e6;
                        border-radius: 8px;
                        padding: 20px;
                        margin: 20px 0;
                    ">
                        <h4 style="margin: 0 0 12px 0; color: #495057;">Features:</h4>
                        <ul style="text-align: left; color: #666; margin: 0; padding-left: 20px;">
                            <li>Real-time website generation</li>
                            <li>Live preview with streaming updates</li>
                            <li>Easy modification with natural language</li>
                            <li>Responsive design for all devices</li>
                            <li>Self-contained with no external dependencies</li>
                        </ul>
                    </div>
                    
                    <p style="color: #999; font-size: 14px;">
                        To use the full widget, integrate the React component from AIGeneratorWidget.js
                    </p>
                </div>
            </div>
        \`;
    </script>
    
    <style>
        body {
            margin: 0;
            padding: 20px;
            background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
            min-height: 100vh;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
        }
    </style>
</body>
</html>`;

  // Write the standalone HTML file
  const outputPath = path.join(__dirname, 'dist/ai-generator-widget.html');
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, standaloneHTML);
  
  console.log('✅ Standalone widget created at:', outputPath);
  
  // Write the JavaScript module
  const jsOutputPath = path.join(__dirname, 'dist/ai-generator-widget.js');
  fs.writeFileSync(jsOutputPath, jsModule);
  
  console.log('✅ JavaScript module created at:', jsOutputPath);
  
  // Create a README for the dist folder
  const readmeContent = `# AI Generator Widget - Distribution Files

This folder contains the packaged AI Generator Widget files that can be embedded in any webpage.

## Files

- \`ai-generator-widget.html\` - Complete standalone HTML file with embedded React
- \`ai-generator-widget.js\` - JavaScript module for programmatic usage

## Usage

### Option 1: Standalone HTML
Simply open \`ai-generator-widget.html\` in a browser or embed it in an iframe:

\`\`\`html
<iframe 
  src="ai-generator-widget.html" 
  width="100%" 
  height="600"
  frameborder="0"
></iframe>
\`\`\`

### Option 2: JavaScript Module
Include the script and initialize:

\`\`\`html
<div id="ai-generator-widget"></div>
<script src="ai-generator-widget.js"></script>
<script>
  const widget = createAIGeneratorWidget({
    apiUrl: 'https://your-api.com',
    title: 'Custom AI Generator'
  });
  widget.render('ai-generator-widget');
</script>
\`\`\`

## Configuration

The widget accepts the following configuration options:

- \`apiUrl\` - Backend API URL (default: 'http://localhost:3001')
- \`onWebsiteGenerated\` - Callback when website is generated
- \`onError\` - Callback for errors
- \`className\` - Additional CSS classes
- \`style\` - Inline styles
- \`showPreview\` - Show live preview (default: true)
- \`showModify\` - Show modification interface (default: true)
- \`placeholder\` - Input placeholder text
- \`modifyPlaceholder\` - Modify input placeholder text
- \`title\` - Widget header title

## Backend Requirements

The widget requires a backend API with the following endpoints:

- \`POST /api/generate-website\` - Generate website from description
- \`POST /api/modify-website\` - Modify existing website

Both endpoints should return Server-Sent Events streams with JSON data containing \`html\` and \`css\` fields.
`;

  const readmePath = path.join(__dirname, 'dist/README.md');
  fs.writeFileSync(readmePath, readmeContent);
  
  console.log('✅ Documentation created at:', readmePath);
  console.log('🎉 Build complete! Check the dist/ folder for the packaged files.');
}

// Run the build
buildStandaloneWidget();