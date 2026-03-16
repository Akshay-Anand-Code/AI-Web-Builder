# AI Generator Widget - Modularization Guide

This guide explains how to modularize the AI generation feature and embed it as a reusable component in any webpage.

## 🎯 Why Modularize?

The current AI generation feature is tightly coupled with the main application. By modularizing it, you can:

- **Embed anywhere**: Use the AI generator in any webpage or application
- **Reuse easily**: Share the component across multiple projects
- **Customize appearance**: Style it to match your brand
- **Reduce dependencies**: Self-contained component with minimal external requirements

## 🏗️ Architecture Overview

### Current Structure
```
src/
├── components/
│   ├── LiveRenderer.js          # Main AI generation interface
│   ├── StreamingLivePreview.js  # Live preview component
│   └── AIStepVisualizer.js      # Progress visualization
├── services/
│   └── openaiService.js         # API communication
└── styles/
    └── LiveRenderer.css         # Component styles
```

### Modular Structure
```
src/components/
├── AIGeneratorWidget.js         # 🆕 Self-contained widget
├── LiveRenderer.js              # Original (for main app)
└── ...

dist/                            # 🆕 Distribution files
├── ai-generator-widget.html     # Standalone HTML
├── ai-generator-widget.js       # JavaScript module
└── README.md                    # Usage documentation
```

## 🚀 How to Use the Modular Widget

### Option 1: React Component (Recommended)

```jsx
import AIGeneratorWidget from './components/AIGeneratorWidget';

function MyPage() {
  return (
    <div>
      <h1>My Website</h1>
      <AIGeneratorWidget 
        apiUrl="https://your-api.com"
        onWebsiteGenerated={(result) => {
          console.log('Generated:', result);
          // Handle the generated website
        }}
        onError={(error) => {
          console.error('Error:', error);
          // Handle errors
        }}
        title="Custom AI Generator"
        showPreview={true}
        showModify={true}
        placeholder="Describe your website..."
        modifyPlaceholder="Make changes..."
      />
    </div>
  );
}
```

### Option 2: HTML Script Tag

```html
<!DOCTYPE html>
<html>
<head>
    <title>My Page with AI Generator</title>
    <script crossorigin src="https://unpkg.com/react@18/umd/react.production.min.js"></script>
    <script crossorigin src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js"></script>
    <script src="https://unpkg.com/lucide-react@latest/dist/umd/lucide-react.js"></script>
</head>
<body>
    <h1>My Website</h1>
    
    <!-- Embed the widget -->
    <div id="ai-generator-widget"></div>
    
    <script>
        // Configuration
        const widgetConfig = {
            apiUrl: 'https://your-api.com',
            onWebsiteGenerated: (result) => {
                console.log('Website generated:', result);
                // Custom handling
            },
            onError: (error) => {
                console.error('Error:', error);
                // Error handling
            },
            title: 'AI Website Generator',
            showPreview: true,
            showModify: true
        };
        
        // Render the widget
        const root = ReactDOM.createRoot(document.getElementById('ai-generator-widget'));
        root.render(React.createElement(AIGeneratorWidget, widgetConfig));
    </script>
</body>
</html>
```

### Option 3: Iframe Embed

```html
<!-- Embed as iframe -->
<iframe 
  src="https://your-domain.com/ai-generator-widget.html" 
  width="100%" 
  height="600"
  frameborder="0"
  allow="clipboard-write"
></iframe>
```

## ⚙️ Configuration Options

The `AIGeneratorWidget` component accepts the following props:

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `apiUrl` | string | `'http://localhost:3001'` | Backend API URL |
| `onWebsiteGenerated` | function | `null` | Callback when website is generated |
| `onError` | function | `null` | Callback for errors |
| `className` | string | `''` | Additional CSS classes |
| `style` | object | `{}` | Inline styles |
| `title` | string | `'AI Website Generator'` | Widget header title |
| `showPreview` | boolean | `true` | Show live preview iframe |
| `showModify` | boolean | `true` | Show modification interface |
| `placeholder` | string | `'A modern portfolio website...'` | Input placeholder |
| `modifyPlaceholder` | string | `'Add a testimonials section...'` | Modify input placeholder |

## 🎨 Customization

### Styling
The widget includes its own CSS-in-JS styles, but you can override them:

```jsx
<AIGeneratorWidget 
  className="my-custom-widget"
  style={{
    borderRadius: '20px',
    boxShadow: '0 8px 32px rgba(0,0,0,0.2)'
  }}
/>
```

### Custom CSS
```css
.my-custom-widget {
  border: 2px solid #667eea;
}

.my-custom-widget .widget-header {
  background: linear-gradient(45deg, #667eea, #764ba2);
}
```

## 🔧 Backend Requirements

The widget requires a backend API with these endpoints:

### Generate Website
```http
POST /api/generate-website
Content-Type: application/json

{
  "description": "A modern portfolio website with dark theme..."
}

Response: Server-Sent Events stream
data: {"html": "<html>...", "css": "body { ... }"}
data: [DONE]
```

### Modify Website
```http
POST /api/modify-website
Content-Type: application/json

{
  "modificationDescription": "Add a contact form",
  "currentHtml": "<html>...",
  "currentCss": "body { ... }"
}

Response: Server-Sent Events stream
data: {"html": "<html>...", "css": "body { ... }"}
data: [DONE]
```

## 📦 Building the Widget

### 1. Create the Modular Component
The `AIGeneratorWidget.js` component is already created with:
- Self-contained styling
- All necessary dependencies
- Clean API for configuration
- Error handling
- Progress tracking

### 2. Build Distribution Files
Run the build script to create embeddable files:

```bash
node build-widget.js
```

This creates:
- `dist/ai-generator-widget.html` - Standalone HTML file
- `dist/ai-generator-widget.js` - JavaScript module
- `dist/README.md` - Usage documentation

### 3. Deploy
Upload the files to your CDN or hosting service:

```bash
# Example deployment
rsync -av dist/ user@server:/var/www/ai-widget/
```

## 🔄 Event Handling

### Website Generated Event
```jsx
<AIGeneratorWidget 
  onWebsiteGenerated={(result) => {
    console.log('HTML:', result.html);
    console.log('CSS:', result.css);
    
    // Save to database
    saveWebsite(result);
    
    // Show success message
    showNotification('Website generated successfully!');
  }}
/>
```

### Error Handling
```jsx
<AIGeneratorWidget 
  onError={(error) => {
    console.error('Generation failed:', error);
    
    // Show error message
    showError('Failed to generate website. Please try again.');
    
    // Log to analytics
    analytics.track('ai_generation_error', { error: error.message });
  }}
/>
```

## 🎯 Use Cases

### 1. Landing Page Integration
```jsx
function LandingPage() {
  return (
    <div>
      <HeroSection />
      <FeaturesSection />
      
      {/* AI Generator as a feature demo */}
      <section className="demo-section">
        <h2>Try Our AI Generator</h2>
        <AIGeneratorWidget 
          title="Build Your Website"
          onWebsiteGenerated={(result) => {
            // Track conversion
            analytics.track('demo_website_generated');
          }}
        />
      </section>
      
      <PricingSection />
    </div>
  );
}
```

### 2. Dashboard Widget
```jsx
function Dashboard() {
  return (
    <div className="dashboard">
      <Sidebar />
      <MainContent>
        <h1>My Dashboard</h1>
        
        {/* AI Generator as a dashboard widget */}
        <div className="widget-grid">
          <AIGeneratorWidget 
            title="Quick Website Builder"
            showModify={false}  // Simplified for dashboard
            onWebsiteGenerated={(result) => {
              // Save to user's projects
              saveUserProject(result);
            }}
          />
        </div>
      </MainContent>
    </div>
  );
}
```

### 3. Blog Post Integration
```html
<article>
  <h1>How to Build Websites with AI</h1>
  <p>Here's a live demo of our AI website generator:</p>
  
  <!-- Embedded widget -->
  <div id="demo-widget"></div>
  
  <script>
    // Initialize widget for blog demo
    const widget = new AIGeneratorWidget({
      apiUrl: 'https://api.example.com',
      title: 'Try It Yourself',
      onWebsiteGenerated: (result) => {
        // Track blog engagement
        analytics.track('blog_demo_used');
      }
    });
    widget.render('demo-widget');
  </script>
</article>
```

## 🚀 Advanced Features

### Custom Styling
```jsx
const customStyles = {
  '--primary-color': '#667eea',
  '--secondary-color': '#764ba2',
  '--border-radius': '16px',
  '--shadow': '0 8px 32px rgba(0,0,0,0.15)'
};

<AIGeneratorWidget 
  style={customStyles}
  className="custom-theme"
/>
```

### API Integration
```jsx
<AIGeneratorWidget 
  apiUrl={process.env.REACT_APP_AI_API_URL}
  onWebsiteGenerated={async (result) => {
    // Save to your backend
    await fetch('/api/save-website', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        html: result.html,
        css: result.css,
        userId: getCurrentUserId()
      })
    });
  }}
/>
```

## 🔍 Troubleshooting

### Common Issues

1. **CORS Errors**
   ```javascript
   // Ensure your API server has CORS enabled
   app.use(cors({
     origin: ['http://localhost:3000', 'https://yourdomain.com']
   }));
   ```

2. **React Not Found**
   ```html
   <!-- Make sure React is loaded before the widget -->
   <script src="https://unpkg.com/react@18/umd/react.production.min.js"></script>
   <script src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js"></script>
   ```

3. **Styling Conflicts**
   ```css
   /* Reset styles for the widget container */
   .ai-generator-widget * {
     box-sizing: border-box;
   }
   ```

## 📈 Performance Considerations

- **Lazy Loading**: Load the widget only when needed
- **CDN**: Serve the widget files from a CDN
- **Caching**: Cache the widget files for better performance
- **Bundle Size**: The widget is self-contained and optimized

## 🎉 Conclusion

The modular AI Generator Widget provides a clean, reusable way to add AI-powered website generation to any webpage. It's self-contained, customizable, and easy to integrate.

For more examples and advanced usage, check the `dist/README.md` file generated by the build script.





