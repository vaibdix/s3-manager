import {
  AlertCircle, Download, ExternalLink, File,
  FileText, Loader2, Maximize, RefreshCw,
  RotateCw, ZoomIn, ZoomOut
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import QuickPinchZoom, { make3dTransformValue } from 'react-quick-pinch-zoom';

import { shikiService } from '../../services/ShikiService';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';

// ----- Utility -----
const getFileCategory = (fileName = '') => {
  const ext = fileName.split('.').pop()?.toLowerCase();
  const categories = {
    image: ['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp', 'bmp', 'ico', 'tiff'],
    video: ['mp4', 'avi', 'mkv', 'mov', 'wmv', 'flv', 'webm', 'm4v', '3gp'],
    audio: ['mp3', 'wav', 'flac', 'aac', 'ogg', 'wma', 'm4a', 'opus'],
    pdf: ['pdf'],
    document: ['doc', 'docx', 'txt', 'rtf', 'odt', 'pages', 'md'],
    spreadsheet: ['xls', 'xlsx', 'csv', 'ods', 'numbers'],
    presentation: ['ppt', 'pptx', 'odp', 'key'],
    code: [
      'js', 'jsx', 'ts', 'tsx', 'html', 'css', 'py', 'java',
      'cpp', 'c', 'php', 'rb', 'go', 'rs', 'swift', 'json',
      'xml', 'yml', 'yaml'
    ],
    archive: ['zip', 'rar', '7z', 'tar', 'gz', 'bz2', 'xz']
  };
  for (const [category, extensions] of Object.entries(categories)) {
    if (extensions.includes(ext)) return category;
  }
  return 'other';
};

// ----- Image Preview -----
const ImagePreview = ({ url, fileName }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [transform, setTransform] = useState({ x: 0, y: 0, scale: 1 });
  const [rotation, setRotation] = useState(0);
  const imageRef = useRef(null);

  const handleUpdate = useCallback(
    ({ x, y, scale }) => {
      const img = imageRef.current;
      if (img) {
        const value = make3dTransformValue({ x, y, scale });
        img.style.setProperty("transform", `${value} rotate(${rotation}deg)`);
        setTransform({ x, y, scale });
      }
    },
    [rotation]
  );

  const applyTransform = useCallback((x, y, scale, rot = rotation) => {
    const img = imageRef.current;
    if (img) {
      const value = make3dTransformValue({ x, y, scale });
      img.style.setProperty("transform", `${value} rotate(${rot}deg)`);
    }
  }, [rotation]);

  const zoomIn = useCallback(() => {
    const newScale = Math.min(transform.scale * 1.5, 5);
    applyTransform(transform.x, transform.y, newScale);
    setTransform((prev) => ({ ...prev, scale: newScale }));
  }, [transform, applyTransform]);

  const zoomOut = useCallback(() => {
    const newScale = Math.max(transform.scale / 1.5, 0.5);
    applyTransform(transform.x, transform.y, newScale);
    setTransform((prev) => ({ ...prev, scale: newScale }));
  }, [transform, applyTransform]);

  const resetZoom = useCallback(() => {
    applyTransform(0, 0, 1, 0);
    setTransform({ x: 0, y: 0, scale: 1 });
    setRotation(0);
  }, [applyTransform]);

  const fitToScreen = useCallback(() => {
    applyTransform(0, 0, 1);
    setTransform({ x: 0, y: 0, scale: 1 });
  }, [applyTransform]);

  const rotate = useCallback(() => {
    const newRotation = (rotation + 90) % 360;
    applyTransform(transform.x, transform.y, transform.scale, newRotation);
    setRotation(newRotation);
  }, [transform, rotation, applyTransform]);

  return (
    <div className="flex flex-col w-full h-full">
      {/* Toolbar */}
      <div className="flex items-center justify-between p-4 bg-background/95 backdrop-blur-sm border-b">
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm" onClick={zoomOut} disabled={transform.scale <= 0.5}>
            <ZoomOut className="w-4 h-4" />
          </Button>
          <Badge variant="outline" className="min-w-[70px] font-mono text-center">
            {Math.round(transform.scale * 100)}%
          </Badge>
          <Button variant="outline" size="sm" onClick={zoomIn} disabled={transform.scale >= 5}>
            <ZoomIn className="w-4 h-4" />
          </Button>
          <div className="w-px h-6 bg-border mx-2" />
          <Button variant="outline" size="sm" onClick={rotate}>
            <RotateCw className="w-4 h-4" />
          </Button>
          <div className="w-px h-6 bg-border mx-2" />
          <Button variant="outline" size="sm" onClick={fitToScreen}>
            <Maximize className="w-4 h-4 mr-1" />
            Fit
          </Button>
          <Button variant="outline" size="sm" onClick={resetZoom}>
            <RefreshCw className="w-4 h-4 mr-1" />
            Reset
          </Button>
        </div>
        <div className="text-sm text-muted-foreground">Pinch to zoom • Drag to pan</div>
      </div>

      {/* Image Area */}
      <div className="flex-1 relative overflow-hidden">
        {loading && !error && (
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin mb-2" />
            <span>Loading image...</span>
          </div>
        )}
        {error && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground">
            <AlertCircle className="w-12 h-12 mb-2" />
            <span>Failed to load image</span>
          </div>
        )}
        {!error && (
          <QuickPinchZoom
            onUpdate={handleUpdate}
            minZoom={0.5}
            maxZoom={5}
            centerContained
            doubleTapZoomOutOnMaxScale
            wheelScaleFactor={1500}
            style={{ display: loading ? 'none' : 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <img
              ref={imageRef}
              src={url}
              alt={fileName}
              draggable={false}
              onLoad={() => setLoading(false)}
              onError={() => { setLoading(false); setError(true); }}
              style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', userSelect: 'none' }}
            />
          </QuickPinchZoom>
        )}
      </div>
    </div>
  );
};

const CodePreview = ({ url, fileName }) => {
  const [content, setContent] = useState('');
  const [highlightedCode, setHighlightedCode] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [theme] = useState('github-dark');
  const [copied, setCopied] = useState(false);
  const [wordWrap, setWordWrap] = useState(false);
  const [language, setLanguage] = useState('');
  const [monochrome] = useState(false); // NEW: toggle mono color

  const gutterRef = useRef(null);
  const codeRef = useRef(null);

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const response = await fetch(url);
        if (!response.ok) throw new Error('Failed to fetch file');
        const text = await response.text();
        setContent(text);
        setLanguage(shikiService.getLanguageFromFileName(fileName));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchContent();
  }, [url, fileName]);

  useEffect(() => {
    if (!content) return;
    const doHighlight = async () => {
      try {
        setLoading(true);
        setError(null);
        let result;
        try {
          result = await shikiService.highlightCodeShorthand(content, fileName, theme);
        } catch {
          result = await shikiService.highlightCode(content, fileName, theme);
        }
        if (result?.success && result.html) {
          setHighlightedCode(result.html);
        } else {
          const escaped = content
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
          setHighlightedCode(`<pre class="shiki"><code>${escaped}</code></pre>`);
        }
      } catch (err) {
        console.error('Code highlighting failed:', err);
        const escaped = content
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#39;');
        setHighlightedCode(`<pre class="shiki"><code>${escaped}</code></pre>`);
        setError('Syntax highlighting unavailable');
      } finally {
        setLoading(false);
      }
    };
    doHighlight();
  }, [content, fileName, theme]);

  const onCodeScroll = useCallback((e) => {
    if (gutterRef.current) gutterRef.current.scrollTop = e.currentTarget.scrollTop;
  }, []);

  const copyToClipboard = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  }, [content]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex items-center space-x-2">
          <Loader2 className="w-6 h-6 animate-spin" />
          <span>Loading code...</span>
        </div>
      </div>
    );
  }

  if (error && !highlightedCode) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center space-y-2 text-muted-foreground">
          <AlertCircle className="w-12 h-12" />
          <span>Failed to load file: {error}</span>
        </div>
      </div>
    );
  }

  const lineCount = content.split('\n').length;
  const charCount = content.length;

  return (
    <div className="flex flex-col w-full h-full">
      <div className="flex items-center justify-between p-4 border-b bg-muted/20">
        <div className="flex items-center space-x-3">
          <Badge variant="outline" className="font-mono">{language.toUpperCase()}</Badge>
          <span className="text-sm text-muted-foreground">
            {lineCount.toLocaleString()} lines • {charCount.toLocaleString()} chars
          </span>
          {error && <Badge variant="destructive" className="text-xs">⚠️ Fallback mode</Badge>}
        </div>

        <div className="flex items-center space-x-2">
          {/* Word wrap toggle */}
          <Button variant="outline" size="sm" onClick={() => setWordWrap((p) => !p)}>
            {wordWrap ? 'Disable Wrap' : 'Enable Wrap'}
          </Button>

          <Button variant="outline" size="sm" onClick={copyToClipboard} className={copied ? 'text-green-600' : ''}>
            {copied ? '✓ Copied!' : '📋 Copy'}
          </Button>
        </div>
      </div>

      {/* CODE AREA with gutter + optional monochrome + wrap support */}
      <div className="flex-1 min-h-0">
        <style>{`
  .code-shell {
    display: grid;
    grid-template-columns: auto 1fr;
    height: 100%;
    width: 100%;
    background: #1e1e1e;
    color: #d4d4d4;
    font-family: ui-monospace, SFMono-Regular, "SF Mono", Monaco, Consolas, monospace;
    font-size: 12px;                 /* smaller code font */
  }

  .code-shell .gutter {
    user-select: none;
    text-align: right;
    padding: 0.25rem 0.5rem 0.5rem 0.5rem; /* match code top padding */
    border-right: 1px solid var(--border, rgba(255,255,255,0.08));
    line-height: 1.4;                 /* line height == code lines */
    font-variant-numeric: tabular-nums;
    overflow: hidden;                  /* scrolling is mirrored from code pane */
    width: 2.5rem;                     /* narrower gutter for small font */
    font-size: 11px;                   /* slightly smaller than code font */
    color: #9aa0a6;                    /* optional softer number color */
  }

  .code-shell .gutter div {
    height: 1.4em;                     /* exact match to code line height */
  }

  .code-shell .code {
    overflow: auto;
    min-width: 0;
  }

  .code-shell .code pre,
  .code-shell .code .shiki,
  .code-shell .code code {
    margin: 0 !important;
    padding: 0.25rem 0.5rem !important; /* match gutter top padding */
    line-height: 1.4 !important;        /* keep in sync with gutter */
    font-size: 12px !important;         /* enforce smaller code font */
    tab-size: 2;
    -moz-tab-size: 2;
  }

  .code-shell .code .shiki {
    min-width: 0 !important;
    overflow: visible;
    /* ensure base colors apply when not monochrome */
    background: var(--shiki-color-background, #1e1e1e) !important;
    color: var(--shiki-color-text, inherit) !important;
  }

  /* Word wrap ON */
  .code-shell[data-wrap="true"] .code pre,
  .code-shell[data-wrap="true"] .code .shiki,
  .code-shell[data-wrap="true"] .code code {
    white-space: pre-wrap !important;
    overflow-wrap: anywhere !important;
    word-break: break-word !important;
  }

  /* Word wrap OFF */
  .code-shell[data-wrap="false"] .code pre,
  .code-shell[data-wrap="false"] .code .shiki,
  .code-shell[data-wrap="false"] .code code {
    white-space: pre !important;
  }

  /* Monochrome override only when .mono present */
  .code-shell.mono .shiki,
  .code-shell.mono .shiki code,
  .code-shell.mono .shiki span {
    color: #d4d4d4 !important;
    background: transparent !important;
  }
`}</style>


        <div className={`code-shell ${monochrome ? 'mono' : ''}`} data-wrap={wordWrap ? 'true' : 'false'}>
          {/* Gutter with line numbers */}
          <div className="gutter" ref={gutterRef}>
            {Array.from({ length: lineCount }).map((_, i) => (
              <div key={i}>{i + 1}</div>
            ))}
          </div>

          {/* Code pane */}
          <div className="code" ref={codeRef} onScroll={onCodeScroll}>
            <div dangerouslySetInnerHTML={{ __html: highlightedCode }} />
          </div>
        </div>
      </div>
    </div>
  );
};


const PDFPreview = ({ url, fileName }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  return (
    <div className="flex flex-col w-full h-full">
      <div className="flex items-center justify-between p-4 border-b bg-muted/20" style={{ flexShrink: 0 }}>
        <Badge variant="outline">PDF Document</Badge>
        <Button variant="outline" size="sm" onClick={() => window.open(url, '_blank')}>
          <ExternalLink className="w-4 h-4 mr-2" />
          Open in New Tab
        </Button>
      </div>

      <div className="flex-1 relative min-h-0">
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="flex items-center space-x-2">
              <Loader2 className="w-6 h-6 animate-spin" />
              <span>Loading PDF...</span>
            </div>
          </div>
        )}

        {error && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="flex flex-col items-center space-y-2 text-muted-foreground">
              <AlertCircle className="w-12 h-12" />
              <span>Failed to load PDF</span>
              <Button variant="outline" onClick={() => window.open(url, '_blank')}>
                Open in New Tab
              </Button>
            </div>
          </div>
        )}

        <iframe
          src={url}
          style={{ width: '100%', height: '100%', border: 'none' }}
          title={fileName}
          onLoad={() => setLoading(false)}
          onError={() => { setLoading(false); setError(true); }}
        />
      </div>
    </div>
  );
};

const TextPreview = ({ url }) => {
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [wordWrap, setWordWrap] = useState(true);

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const response = await fetch(url);
        if (!response.ok) throw new Error('Failed to fetch file');
        const text = await response.text();
        setContent(text);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchContent();
  }, [url]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex items-center space-x-2">
          <Loader2 className="w-6 h-6 animate-spin" />
          <span>Loading document...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center space-y-2 text-muted-foreground">
          <AlertCircle className="w-12 h-12" />
          <span>Failed to load document: {error}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col w-full h-full">
      <div className="flex items-center justify-between p-4 border-b bg-muted/20" style={{ flexShrink: 0 }}>
        <Badge variant="outline">Text Document</Badge>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setWordWrap((p) => !p)}>
            {wordWrap ? 'Disable Wrap' : 'Enable Wrap'}
          </Button>
          <span className="text-sm text-muted-foreground">
            {content.split('\n').length} lines, {content.length} characters
          </span>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-4 min-h-0">
        <pre className={`${wordWrap ? 'whitespace-pre-wrap' : 'whitespace-pre'} font-sans text-sm leading-relaxed`}>
          {content}
        </pre>
      </div>
    </div>
  );
};

const UnsupportedPreview = ({ fileName, fileSize, onDownload }) => {
  const category = getFileCategory(fileName);
  const getIcon = () => {
    switch (category) {
      case 'archive': return <File className="w-16 h-16 text-orange-500" />;
      case 'spreadsheet': return <FileText className="w-16 h-16 text-green-500" />;
      case 'presentation': return <FileText className="w-16 h-16 text-blue-500" />;
      default: return <File className="w-16 h-16 text-gray-500" />;
    }
  };

  const formatSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="w-full h-full flex items-center justify-center">
      <div className="text-center space-y-4 p-8">
        {getIcon()}
        <div>
          <h3 className="text-lg font-medium mb-2">{fileName}</h3>
          <p className="text-muted-foreground mb-4">
            {formatSize(fileSize)} • {category} file
          </p>
          <p className="text-sm text-muted-foreground mb-6">
            Preview not available for this file type
          </p>
          <Button onClick={onDownload}>
            <Download className="w-4 h-4 mr-2" />
            Download File
          </Button>
        </div>
      </div>
    </div>
  );
};

const FilePreviewModal = ({ isOpen, onClose, file, s3Service }) => {
  const [previewUrl, setPreviewUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const generatePreviewUrl = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const url = await s3Service.getDownloadUrl(file.fullPath);
      setPreviewUrl(url);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [file, s3Service]);

  useEffect(() => {
    if (isOpen && file && s3Service) {
      generatePreviewUrl();
    }
  }, [isOpen, file, s3Service, generatePreviewUrl]);

  const handleDownload = useCallback(() => {
    if (previewUrl) {
      const a = document.createElement('a');
      a.href = previewUrl;
      a.download = file.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  }, [previewUrl, file]);

  const renderPreview = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center h-96">
          <div className="flex items-center space-x-2">
            <Loader2 className="w-8 h-8 animate-spin" />
            <span>Loading preview...</span>
          </div>
        </div>
      );
    }

    if (error) {
      return (
        <div className="flex items-center justify-center h-96">
          <div className="flex flex-col items-center space-y-2 text-muted-foreground">
            <AlertCircle className="w-12 h-12" />
            <span>Failed to load preview: {error}</span>
          </div>
        </div>
      );
    }

    const category = getFileCategory(file.name);
    switch (category) {
      case 'image':
        return <ImagePreview url={previewUrl} fileName={file.name} />;
      case 'code':
        return <CodePreview url={previewUrl} fileName={file.name} />;
      case 'pdf':
        return <PDFPreview url={previewUrl} fileName={file.name} />;
      case 'document':
        return <TextPreview url={previewUrl} fileName={file.name} />;
      default:
        return (
          <UnsupportedPreview
            fileName={file.name}
            fileSize={file.size}
            onDownload={handleDownload}
          />
        );
    }
  };

  if (!file) return null;

  const category = getFileCategory(file.name);
  const canPreview = ['image', 'code', 'pdf', 'document'].includes(category);

  return (
    <>
      {/* Modal-level CSS tweaks if needed */}
      <style>{`
        [data-radix-dialog-content] {
          overflow: hidden !important;
        }
      `}</style>

      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent
          className="flex flex-col p-0"
          style={{
            width: '70vw',     // 70% of viewport width
            height: '90vh',    // 90% of viewport height
            maxWidth: '70vw',
            maxHeight: '90vh',
            overflow: 'hidden'
          }}
        >
          <DialogHeader className="p-6 pb-4 border-b" style={{ flexShrink: 0 }}>
            <div className="flex items-center justify-between">
              <div className="min-w-0">
                <DialogTitle className="text-lg font-semibold truncate">
                  {file.name}
                </DialogTitle>
                <div className="flex items-center space-x-2 mt-1">
                  <Badge variant="outline">{category}</Badge>
                  <span className="text-sm text-muted-foreground">
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </span>
                  {canPreview && <Badge variant="secondary">Preview Available</Badge>}
                </div>
              </div>

              <Button variant="outline" size="sm" onClick={handleDownload}>
                <Download className="w-4 h-4 mr-2" />
                Download
              </Button>
            </div>
          </DialogHeader>

          {/* Body */}
          <div style={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
            {renderPreview()}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default FilePreviewModal;
