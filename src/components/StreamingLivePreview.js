import React, { useEffect, useRef } from 'react';
import AIStepVisualizer from './AIStepVisualizer';
import '../styles/AIStepVisualizer.css';

/**
 * Assemble a complete HTML document from the three fields returned by the backend.
 *
 * The html field already contains a full document (DOCTYPE + <head> + <body>).
 * We inject the css field into <head> and the js field before </body> so that:
 *   - All CSS rules (including background-image) from the css field are present
 *   - External <link> / <style> tags that live inside the html field's <head> are kept
 *   - Scripts run after the DOM is ready
 */
function buildSrcDoc(html, css, js) {
  if (!html) {
    return `<!DOCTYPE html><html><head><style>
      html, body {
        margin: 0; padding: 0; height: 100%;
        background: transparent;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      }
      .placeholder {
        display: flex; align-items: center; justify-content: center;
        height: 100vh; text-align: center;
      }
    </style></head><body>
      <div class="placeholder">
        <div>
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none"
               xmlns="http://www.w3.org/2000/svg"
               style="margin: 0 auto 16px; opacity: 0.3;">
            <path d="M12 2L2 7L12 12L22 7L12 2Z"
                  stroke="rgba(255,255,255,0.2)" stroke-width="2"
                  stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M2 17L12 22L22 17"
                  stroke="rgba(255,255,255,0.2)" stroke-width="2"
                  stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M2 12L12 17L22 12"
                  stroke="rgba(255,255,255,0.2)" stroke-width="2"
                  stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <h2 style="color:rgba(255,255,255,0.3);font-weight:400;font-size:18px;margin:0;">
            Your website will appear here
          </h2>
          <p style="color:rgba(255,255,255,0.15);font-size:14px;margin-top:8px;">
            Start by describing your vision
          </p>
        </div>
      </div>
    </body></html>`;
  }

  let doc = html;

  // Inject the css field into <head> (before </head>)
  if (css) {
    const cssTag = `<style id="injected-css">\n${css}\n</style>`;
    if (doc.includes('</head>')) {
      doc = doc.replace('</head>', `${cssTag}\n</head>`);
    } else {
      // Fallback: prepend a <head> with the style
      doc = `<head>${cssTag}</head>\n` + doc;
    }
  }

  // Inject the js field before </body> (only when provided)
  if (js) {
    const jsTag = `<script id="injected-js">\n${js}\n</script>`;
    if (doc.includes('</body>')) {
      doc = doc.replace('</body>', `${jsTag}\n</body>`);
    } else {
      doc = doc + jsTag;
    }
  }

  return doc;
}

const StreamingLivePreview = ({ htmlCode, cssCode, jsCode, isGenerating, generationProgress = 0 }) => {
  const iframeRef = useRef(null);
  const debounceTimer = useRef(null);

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;

    const apply = () => {
      iframe.srcdoc = buildSrcDoc(htmlCode, cssCode, isGenerating ? '' : jsCode);
    };

    if (isGenerating) {
      // Debounce updates during streaming to avoid constant reloads
      clearTimeout(debounceTimer.current);
      debounceTimer.current = setTimeout(apply, 300);
    } else {
      // Apply immediately when generation is complete (includes JS)
      clearTimeout(debounceTimer.current);
      apply();
    }

    return () => clearTimeout(debounceTimer.current);
  }, [htmlCode, cssCode, jsCode, isGenerating]);

  return (
    <div className={`streaming-live-preview ${isGenerating ? 'generating' : ''}`}>
      <div className="preview-container">
        <iframe
          ref={iframeRef}
          title="Streaming Live Preview"
          className=""
        />
        {isGenerating && (
          <div className="generating-overlay" style={{ opacity: 0.1 }}></div>
        )}
      </div>
      {isGenerating && (
        <AIStepVisualizer isActive={isGenerating} progress={generationProgress} />
      )}
    </div>
  );
};

export default StreamingLivePreview;
