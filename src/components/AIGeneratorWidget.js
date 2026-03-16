import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Code, Sparkles, Edit3, Eye, Loader2, ChevronRight, Terminal, X } from 'lucide-react';

// Self-contained AI Generator Widget
const AIGeneratorWidget = ({ 
  apiUrl = 'http://localhost:3001', 
  onWebsiteGenerated = null,
  onError = null,
  className = '',
  style = {},
  showPreview = true,
  showModify = true,
  placeholder = "A modern portfolio website with a dark theme, animated hero section, project showcase grid, and contact form...",
  modifyPlaceholder = "Add a testimonials section with carousel, change the color scheme to blue...",
  title = "AI Website Generator"
}) => {
  const [userInput, setUserInput] = useState('');
  const [modifyInput, setModifyInput] = useState('');
  const [htmlCode, setHtmlCode] = useState('');
  const [cssCode, setCssCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState(null);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [isExpanded, setIsExpanded] = useState(false);
  const iframeRef = useRef(null);

  // Simulated progress calculator
  useEffect(() => {
    let progressInterval;
    
    if (isStreaming) {
      setGenerationProgress(0);
      
      progressInterval = setInterval(() => {
        setGenerationProgress(prevProgress => {
          if (prevProgress >= 90) {
            return Math.min(prevProgress + 0.2, 99.9);
          } else if (prevProgress >= 75) {
            return prevProgress + 0.5;
          } else if (prevProgress >= 50) {
            return prevProgress + 0.8;
          } else if (prevProgress >= 25) {
            return prevProgress + 1.0;
          } else {
            return prevProgress + 1.5;
          }
        });
      }, 100);
    } else {
      if (generationProgress > 0 && generationProgress < 100) {
        setGenerationProgress(100);
      }
    }
    
    return () => {
      if (progressInterval) clearInterval(progressInterval);
    };
  }, [isStreaming, generationProgress]);

  // Handle streaming response
  const handleStreamingResponse = async (response, onUpdate) => {
    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      
      const chunk = decoder.decode(value);
      const lines = chunk.split('\n');
      
      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6);
          if (data === '[DONE]') {
            return;
          }
          try {
            const parsedData = JSON.parse(data);
            onUpdate(parsedData);
          } catch (error) {
            console.error('Error parsing JSON:', error);
          }
        }
      }
    }
  };

  // Generate website
  const generateWebsite = async (description, onUpdate) => {
    try {
      const response = await fetch(`${apiUrl}/api/generate-website`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ description }),
      });

      if (!response.ok) {
        throw new Error('Network response was not ok');
      }

      await handleStreamingResponse(response, onUpdate);
    } catch (error) {
      console.error('Error calling backend API:', error);
      throw new Error('Failed to generate website: ' + error.message);
    }
  };

  // Modify website
  const modifyWebsite = async (modificationDescription, currentHtml, currentCss, onUpdate) => {
    try {
      const response = await fetch(`${apiUrl}/api/modify-website`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ modificationDescription, currentHtml, currentCss }),
      });

      if (!response.ok) {
        throw new Error('Network response was not ok');
      }

      await handleStreamingResponse(response, onUpdate);
    } catch (error) {
      console.error('Error calling backend API:', error);
      throw new Error('Failed to modify website: ' + error.message);
    }
  };

  const handleGenerateWebsite = useCallback(async () => {
    if (!userInput.trim()) {
      setError('Please enter a website description');
      return;
    }
    setIsLoading(true);
    setError(null);
    setHtmlCode('');
    setCssCode('');
    setIsStreaming(true);

    try {
      await generateWebsite(userInput, ({ html, css }) => {
        setHtmlCode(html);
        setCssCode(css);
      });
      
      if (onWebsiteGenerated) {
        onWebsiteGenerated({ html: htmlCode, css: cssCode });
      }
    } catch (err) {
      setError('Failed to generate website: ' + err.message);
      if (onError) {
        onError(err);
      }
      console.error('Error generating website:', err);
    } finally {
      setIsLoading(false);
      setTimeout(() => {
        setIsStreaming(false);
      }, 1000);
    }
  }, [userInput, onWebsiteGenerated, onError]);

  const handleModifyWebsite = useCallback(async () => {
    if (!modifyInput.trim()) {
      setError('Please enter a modification description');
      return;
    }
    if (!htmlCode || !cssCode) {
      setError('Please generate a website first');
      return;
    }
    setIsLoading(true);
    setError(null);
    setIsStreaming(true);

    try {
      await modifyWebsite(modifyInput, htmlCode, cssCode, ({ html, css }) => {
        setHtmlCode(html);
        setCssCode(css);
      });
      
      if (onWebsiteGenerated) {
        onWebsiteGenerated({ html: htmlCode, css: cssCode });
      }
    } catch (err) {
      setError('Failed to modify website: ' + err.message);
      if (onError) {
        onError(err);
      }
      console.error('Error modifying website:', err);
    } finally {
      setIsLoading(false);
      setTimeout(() => {
        setIsStreaming(false);
      }, 1000);
    }
  }, [modifyInput, htmlCode, cssCode, onWebsiteGenerated, onError]);

  // Update iframe content
  useEffect(() => {
    const iframe = iframeRef.current;
    if (iframe && showPreview) {
      const doc = iframe.contentDocument;
      
      const bodyContent = htmlCode || `
        <div style="
          display: flex;
          align-items: center;
          justify-content: center;
          height: 100vh;
          text-align: center;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        ">
          <div>
            <div style="font-size: 48px; margin-bottom: 16px;">🚀</div>
            <h2 style="margin: 0 0 8px 0; font-weight: 600;">Your website will appear here</h2>
            <p style="margin: 0; opacity: 0.8;">Start by describing your vision</p>
          </div>
        </div>
      `;
      
      if (!isStreaming || !doc.body.innerHTML.includes(htmlCode)) {
        doc.body.innerHTML = bodyContent;
      }
      
      let style = doc.getElementById('dynamic-style');
      if (!style) {
        style = doc.createElement('style');
        style.id = 'dynamic-style';
        doc.head.appendChild(style);
      }
      
      const defaultCSS = htmlCode ? `
        body {
          background-color: #ffffff;
          color: #333333;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
          margin: 0;
          padding: 20px;
          box-sizing: border-box;
          overflow: auto;
          height: 100%;
        }
      ` : `
        body {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          margin: 0;
          padding: 0;
          box-sizing: border-box;
          overflow: auto;
          height: 100%;
        }
      `;
      
      if (!isStreaming || style.textContent !== (defaultCSS + (cssCode || ''))) {
        const cssContent = defaultCSS + (cssCode || '');
        style.textContent = cssContent;
      }
    }
  }, [htmlCode, cssCode, isStreaming, showPreview]);

  useEffect(() => {
    const iframe = iframeRef.current;
    if (iframe && showPreview) {
      const doc = iframe.contentDocument;
      doc.open();
      doc.write('<html><head><style id="dynamic-style"></style></head><body></body></html>');
      doc.close();
    }
  }, [showPreview]);

  return (
    <div className={`ai-generator-widget ${className}`} style={style}>
      <style jsx>{`
        .ai-generator-widget {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
          background: #ffffff;
          border-radius: 12px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
          overflow: hidden;
          max-width: 100%;
          margin: 0 auto;
        }

        .widget-header {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 16px 20px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .widget-title {
          font-size: 18px;
          font-weight: 600;
          margin: 0;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .expand-button {
          background: rgba(255, 255, 255, 0.2);
          border: none;
          color: white;
          padding: 8px;
          border-radius: 6px;
          cursor: pointer;
          transition: background 0.2s;
        }

        .expand-button:hover {
          background: rgba(255, 255, 255, 0.3);
        }

        .widget-content {
          padding: 20px;
        }

        .input-section {
          margin-bottom: 20px;
        }

        .section-header {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 8px;
        }

        .section-title {
          font-size: 16px;
          font-weight: 600;
          color: #333;
          margin: 0;
        }

        .section-description {
          color: #666;
          font-size: 14px;
          margin: 0 0 12px 0;
        }

        .input-group {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .widget-textarea {
          width: 100%;
          min-height: 80px;
          padding: 12px;
          border: 2px solid #e1e5e9;
          border-radius: 8px;
          font-size: 14px;
          font-family: inherit;
          resize: vertical;
          transition: border-color 0.2s;
        }

        .widget-textarea:focus {
          outline: none;
          border-color: #667eea;
        }

        .widget-textarea:disabled {
          background: #f8f9fa;
          cursor: not-allowed;
        }

        .generate-button, .modify-button {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border: none;
          padding: 12px 20px;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          transition: transform 0.2s, box-shadow 0.2s;
        }

        .generate-button:hover, .modify-button:hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
        }

        .generate-button:disabled, .modify-button:disabled {
          background: #ccc;
          cursor: not-allowed;
          transform: none;
          box-shadow: none;
        }

        .modify-button {
          background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
        }

        .modify-button:hover {
          box-shadow: 0 4px 12px rgba(240, 147, 251, 0.4);
        }

        .error-message {
          background: #fee;
          color: #c33;
          padding: 12px;
          border-radius: 8px;
          border: 1px solid #fcc;
          font-size: 14px;
          margin-top: 12px;
        }

        .preview-section {
          margin-top: 20px;
          border-top: 1px solid #e1e5e9;
          padding-top: 20px;
        }

        .preview-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 12px;
        }

        .preview-title {
          font-size: 16px;
          font-weight: 600;
          color: #333;
          margin: 0;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .preview-status {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
          color: #666;
        }

        .status-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
        }

        .status-dot.streaming {
          background: #667eea;
          animation: pulse 1.5s infinite;
        }

        .status-dot.complete {
          background: #28a745;
        }

        .status-dot.waiting {
          background: #6c757d;
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }

        .preview-window {
          border: 2px solid #e1e5e9;
          border-radius: 8px;
          overflow: hidden;
          height: 400px;
          position: relative;
        }

        .preview-iframe {
          width: 100%;
          height: 100%;
          border: none;
        }

        .generating-overlay {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(102, 126, 234, 0.1);
          pointer-events: none;
        }

        .codesandbox-button {
          background: #24292e;
          color: white;
          border: none;
          padding: 10px 16px;
          border-radius: 6px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          margin-top: 12px;
          transition: background 0.2s;
        }

        .codesandbox-button:hover {
          background: #1a1e22;
        }

        .collapsed-content {
          display: none;
        }

        .expanded-content {
          display: block;
        }

        @media (max-width: 768px) {
          .widget-content {
            padding: 16px;
          }
          
          .preview-window {
            height: 300px;
          }
        }
      `}</style>

      <div className="widget-header">
        <h3 className="widget-title">
          <Sparkles size={20} />
          {title}
        </h3>
        <button 
          className="expand-button"
          onClick={() => setIsExpanded(!isExpanded)}
        >
          {isExpanded ? <X size={16} /> : <ChevronRight size={16} />}
        </button>
      </div>

      <div className={`widget-content ${isExpanded ? 'expanded-content' : 'collapsed-content'}`}>
        {/* Generate Section */}
        <div className="input-section">
          <div className="section-header">
            <Sparkles size={16} color="#667eea" />
            <h4 className="section-title">Website Description</h4>
          </div>
          <p className="section-description">
            Describe your dream website and watch AI bring it to life
          </p>
          <div className="input-group">
            <textarea
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              placeholder={placeholder}
              className="widget-textarea"
              disabled={isStreaming}
            />
            <button 
              onClick={handleGenerateWebsite} 
              disabled={isLoading || isStreaming}
              className="generate-button"
            >
              {isLoading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Terminal size={16} />
                  Generate Website
                </>
              )}
            </button>
          </div>
        </div>

        {/* Modify Section */}
        {showModify && (
          <div className="input-section">
            <div className="section-header">
              <Edit3 size={16} color="#f093fb" />
              <h4 className="section-title">Modify Website</h4>
            </div>
            <p className="section-description">
              Fine-tune your website with specific changes
            </p>
            <div className="input-group">
              <textarea
                value={modifyInput}
                onChange={(e) => setModifyInput(e.target.value)}
                placeholder={modifyPlaceholder}
                className="widget-textarea"
                disabled={isStreaming || !htmlCode}
              />
              <button 
                onClick={handleModifyWebsite} 
                disabled={isLoading || isStreaming || !htmlCode}
                className="modify-button"
              >
                {isLoading ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Updating...
                  </>
                ) : (
                  <>
                    <Edit3 size={16} />
                    Apply Changes
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Error Display */}
        {error && (
          <div className="error-message">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '16px' }}>⚠️</span>
              {error}
            </div>
          </div>
        )}

        {/* Preview Section */}
        {showPreview && (
          <div className="preview-section">
            <div className="preview-header">
              <h4 className="preview-title">
                <Eye size={16} />
                Live Preview
              </h4>
              <div className="preview-status">
                {isStreaming ? (
                  <>
                    <div className="status-dot streaming"></div>
                    <span>Generating ({Math.round(generationProgress)}%)</span>
                  </>
                ) : htmlCode ? (
                  <>
                    <div className="status-dot complete"></div>
                    <span>Ready</span>
                  </>
                ) : (
                  <>
                    <div className="status-dot waiting"></div>
                    <span>Waiting</span>
                  </>
                )}
              </div>
            </div>

            <div className="preview-window">
              <iframe 
                ref={iframeRef} 
                title="AI Generated Website Preview"
                className="preview-iframe"
              />
              {isStreaming && (
                <div className="generating-overlay"></div>
              )}
            </div>

            {htmlCode && !isStreaming && (
              <button 
                onClick={() => {
                  const newWindow = window.open('', '_blank');
                  newWindow.document.write(htmlCode.replace('</head>', `<link rel="stylesheet" href="data:text/css;base64,${btoa(cssCode)}"></head>`));
                  newWindow.document.close();
                }}
                className="codesandbox-button"
              >
                <Code size={16} />
                Open in New Tab
                <ChevronRight size={14} />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AIGeneratorWidget;





