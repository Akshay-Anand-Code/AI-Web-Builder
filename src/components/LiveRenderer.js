import React, { useState, useCallback, useEffect } from 'react';
import { Sparkles, Edit3, Eye, Loader2, Code, ChevronRight } from 'lucide-react';
import StreamingLivePreview from './StreamingLivePreview';
import { generateWebsite, modifyWebsite } from '../services/openaiService';
import '../styles/LiveRenderer.css';
import { getParameters } from 'codesandbox/lib/api/define';

function openInCodeSandbox(html, css, js = '') {
  const parameters = getParameters({
    files: {
      "index.html": { content: html },
      "styles.css": { content: css },
      "index.js": { content: js || 'console.log("Ready to use!")' }
    }
  });

  const form = document.createElement('form');
  form.action = 'https://codesandbox.io/api/v1/sandboxes/define';
  form.method = 'POST';
  form.target = '_blank';

  const input = document.createElement('input');
  input.type = 'hidden';
  input.name = 'parameters';
  input.value = parameters;

  form.appendChild(input);
  document.body.appendChild(form);
  form.submit();
  document.body.removeChild(form);
}

function prepareHtmlForSandbox(html) {
  if (!html.includes('href="styles.css"')) {
    return html.replace('</head>', '<link rel="stylesheet" href="styles.css"></head>');
  }
  return html;
}

const LiveRenderer = ({ onNavigateHome }) => {
  const [userInput, setUserInput]     = useState('');
  const [modifyInput, setModifyInput] = useState('');
  const [htmlCode, setHtmlCode]       = useState('');
  const [cssCode, setCssCode]         = useState('');
  const [jsCode, setJsCode]           = useState('');
  const [isLoading, setIsLoading]     = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError]             = useState(null);
  const [progress, setProgress]       = useState(0);

  useEffect(() => {
    let timer;
    if (isStreaming) {
      setProgress(0);
      timer = setInterval(() => {
        setProgress(p => {
          if (p >= 90) return Math.min(p + 0.2, 99.9);
          if (p >= 75) return p + 0.5;
          if (p >= 50) return p + 0.8;
          if (p >= 25) return p + 1.0;
          return p + 1.5;
        });
      }, 100);
    } else {
      setProgress(p => (p > 0 && p < 100 ? 100 : p));
    }
    return () => clearInterval(timer);
  }, [isStreaming]);

  const handleGenerateWebsite = useCallback(async () => {
    if (!userInput.trim()) { setError('Please enter a website description'); return; }
    setIsLoading(true);
    setError(null);
    setHtmlCode(''); setCssCode(''); setJsCode('');
    setIsStreaming(true);
    try {
      await generateWebsite(userInput, ({ html, css, js }) => {
        setHtmlCode(html); setCssCode(css); setJsCode(js || '');
      });
    } catch (err) {
      setError('Failed to generate website: ' + err.message);
    } finally {
      setIsLoading(false);
      setTimeout(() => setIsStreaming(false), 800);
    }
  }, [userInput]);

  const handleModifyWebsite = useCallback(async () => {
    if (!modifyInput.trim()) { setError('Please enter a modification description'); return; }
    if (!htmlCode || !cssCode)  { setError('Please generate a website first'); return; }
    setIsLoading(true);
    setError(null);
    setIsStreaming(true);
    try {
      await modifyWebsite(modifyInput, htmlCode, cssCode, jsCode, ({ html, css, js }) => {
        setHtmlCode(html); setCssCode(css); setJsCode(js || '');
      });
    } catch (err) {
      setError('Failed to modify website: ' + err.message);
    } finally {
      setIsLoading(false);
      setTimeout(() => setIsStreaming(false), 800);
    }
  }, [modifyInput, htmlCode, cssCode, jsCode]);

  return (
    <div className="builder-container">

      {/* ── Navigation ──────────────────────────────────────── */}
      <nav className="builder-nav">
        <div className="nav-content">
          <button onClick={onNavigateHome} className="logo-button">
            <img
              src="/logo.png"
              alt="Hermes"
              style={{ height: 32, width: 'auto', display: 'block', mixBlendMode: 'screen' }}
            />
          </button>

          {isStreaming && (
            <div className="streaming-indicator">
              <Loader2 size={11} className="animate-spin" />
              <span>Generating</span>
            </div>
          )}
        </div>
      </nav>

      {/* ── Main Layout ─────────────────────────────────────── */}
      <div className="builder-content">

        {/* ── Input Panel ─────────────────────────────────── */}
        <div className="input-panel">

          {/* Generate section */}
          <div className="input-section">
            <div className="section-header">
              <div className="header-icon"><Sparkles size={14} /></div>
              <h2>Website Description</h2>
            </div>
            <p className="section-description">
              Describe your site and watch it build in real time.
            </p>
            <div className="input-group">
              <textarea
                value={userInput}
                onChange={e => setUserInput(e.target.value)}
                placeholder="A modern SaaS landing page with dark theme, animated hero, feature grid, and pricing table…"
                className="builder-textarea"
                disabled={isStreaming}
              />
              <button
                onClick={handleGenerateWebsite}
                disabled={isLoading || isStreaming}
                className="generate-button"
              >
                {isLoading ? (
                  <><Loader2 size={14} className="animate-spin" /> Generating…</>
                ) : (
                  <><Sparkles size={14} /> Generate</>
                )}
              </button>
            </div>
          </div>

          {/* Modify section */}
          <div className="input-section">
            <div className="section-header">
              <div className="header-icon"><Edit3 size={14} /></div>
              <h2>Modify Website</h2>
            </div>
            <p className="section-description">
              Apply targeted changes to your existing site.
            </p>
            <div className="input-group">
              <textarea
                value={modifyInput}
                onChange={e => setModifyInput(e.target.value)}
                placeholder="Add a testimonials carousel, change the primary colour to indigo…"
                className="builder-textarea"
                disabled={isStreaming || !htmlCode}
              />
              <button
                onClick={handleModifyWebsite}
                disabled={isLoading || isStreaming || !htmlCode}
                className="modify-button"
              >
                {isLoading ? (
                  <><Loader2 size={14} className="animate-spin" /> Updating…</>
                ) : (
                  <><Edit3 size={14} /> Apply Changes</>
                )}
              </button>
            </div>
          </div>

          {error && (
            <div className="error-message">
              <span className="error-icon">!</span>
              {error}
            </div>
          )}
        </div>

        {/* ── Preview Panel ────────────────────────────────── */}
        <div className="preview-panel">

          {/* Header row */}
          <div className="preview-header">
            <div className="header-icon preview-icon"><Eye size={14} /></div>
            <h2>Live Preview</h2>
            <div className="preview-status">
              {isStreaming ? (
                <><div className="status-dot streaming" /><span>Generating ({Math.round(progress)}%)</span></>
              ) : htmlCode ? (
                <><div className="status-dot complete" /><span>Ready</span></>
              ) : (
                <><div className="status-dot waiting" /><span>Waiting</span></>
              )}
            </div>
          </div>

          {/* Browser chrome bar */}
          <div className="preview-chrome">
            <div className="chrome-dots">
              <div className="chrome-dot red" />
              <div className="chrome-dot yellow" />
              <div className="chrome-dot green" />
            </div>
            <div className="chrome-address">
              {htmlCode ? 'preview.hermes.local' : 'about:blank'}
            </div>
          </div>

          {/* Preview window */}
          <div className={`preview-window${htmlCode ? '' : ' empty'}`}>
            {htmlCode && (
              <StreamingLivePreview
                htmlCode={htmlCode}
                cssCode={cssCode}
                jsCode={jsCode}
                isGenerating={isStreaming}
              />
            )}
          </div>

          {htmlCode && !isStreaming && (
            <button
              onClick={() => openInCodeSandbox(prepareHtmlForSandbox(htmlCode), cssCode, jsCode)}
              className="codesandbox-button"
            >
              <Code size={13} />
              Open in CodeSandbox
              <ChevronRight size={13} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default LiveRenderer;
