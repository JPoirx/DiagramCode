// Editor application - Main script
// Extracted from editor.html to comply with Chrome Extension CSP

(function() {
  'use strict';

  // Application state
  let currentTemplate = '';
  let renderTimeout = null;
  let isInitialized = false;

  // Resize state
  let isResizing = false;
  let startX = 0;
  let startWidth = 0;

  // Zoom state
  let panzoomInstance = null;
  let previewPaneElement = null;

  // DOM elements (will be initialized after DOM loads)
  let codeInput, diagramOutput, diagramType, lastModifiedSpan;
  let autoRefreshCheckbox, refreshBtn, saveBtn, exportPdfBtn;
  let resizeHandle, editorPane, previewPane, mainContainer;
  let zoomInBtn, zoomOutBtn, zoomResetBtn;
  let templatesBtn, templatesModal, templatesModalClose, templatesGrid;
  let themeToggleBtn, syntaxSelector;

  // Initialize editor
  function init() {
    // Get DOM elements
    codeInput = document.getElementById('code-input');
    diagramOutput = document.getElementById('diagram-output');
    diagramType = document.getElementById('diagram-type');
    lastModifiedSpan = document.getElementById('last-modified');
    autoRefreshCheckbox = document.getElementById('auto-refresh');
    refreshBtn = document.getElementById('refresh-btn');
    saveBtn = document.getElementById('save-btn');
    exportPdfBtn = document.getElementById('export-pdf-btn');
    resizeHandle = document.getElementById('resize-handle');
    editorPane = document.getElementById('editor-pane');
    previewPane = document.getElementById('preview-pane');
    mainContainer = document.getElementById('main-container');
    zoomInBtn = document.getElementById('zoom-in-btn');
    zoomOutBtn = document.getElementById('zoom-out-btn');
    zoomResetBtn = document.getElementById('zoom-reset-btn');
    themeToggleBtn = document.getElementById('theme-toggle-btn');
    syntaxSelector = document.getElementById('syntax-selector');

    // Store preview pane for zoom
    previewPaneElement = previewPane;

    // Load theme preference
    loadThemePreference();

    // Check for template code in URL parameter
    const urlParams = new URLSearchParams(window.location.search);
    const templateParam = urlParams.get('template');
    
    // Always load diagram-data to get template type
    const dataScript = document.getElementById('diagram-data');
    const data = JSON.parse(dataScript.textContent);
    currentTemplate = data.template;
    
    if (templateParam) {
      try {
        const templateCode = decodeURIComponent(atob(templateParam));
        codeInput.value = templateCode;
      } catch (e) {
        console.error('Error loading template:' , e);
      }
    } else {
      // Load code from embedded diagram-data
      codeInput.value = data.code;
      
      if (data.lastModified) {
        const date = new Date(data.lastModified);
        lastModifiedSpan.textContent = `Last modified: ${date.toLocaleDateString()} ${date.toLocaleTimeString()}`;
      }
    }

    // Initialize libraries
    initializeLibraries();

    setupEventListeners();
  }

  // Initialize all libraries
  function initializeLibraries() {
    // Initialize Mermaid if available
    if (typeof mermaid !== 'undefined') {
      mermaid.initialize({
        startOnLoad: false,
        theme: 'default',
        securityLevel: 'loose',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif'
      });
    }

    // PlantUML encoder loads automatically if included

    isInitialized = true;
    renderDiagram();
  }

  // Setup event listeners
  function setupEventListeners() {
    // Auto-refresh typing
    codeInput.addEventListener('input', () => {
      if (autoRefreshCheckbox.checked && isInitialized) {
        clearTimeout(renderTimeout);
        renderTimeout = setTimeout(() => {
          renderDiagram();
        }, 500);
      }
    });

    // Manual refresh button
    refreshBtn.addEventListener('click', () => {
      if (isInitialized) {
        renderDiagram();
      }
    });

    // Save button
    saveBtn.addEventListener('click', saveFile);

    // Export button
    exportPdfBtn.addEventListener('click', exportPDF);

    // Zoom buttons
    zoomInBtn.addEventListener('click', () => {
      if (panzoomInstance) {
        panzoomInstance.zoomIn();
        updateZoomDisplay();
      }
    });

    zoomOutBtn.addEventListener('click', () => {
      if (panzoomInstance) {
        panzoomInstance.zoomOut();
        updateZoomDisplay();
      }
    });

    zoomResetBtn.addEventListener('click', () => {
      if (panzoomInstance) {
        resetZoom();
      }
    });



    // Theme toggle
    themeToggleBtn.addEventListener('click', toggleTheme);

    // Syntax selector change (only exists in main editor.html)
    if (syntaxSelector) {
      syntaxSelector.addEventListener('change', () => {
        currentTemplate = syntaxSelector.value;
      });
    }

    // Resize handle
    setupResizeHandlers();

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      // Ctrl/Cmd + S for save
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        saveFile();
      }
      // Ctrl/Cmd + R for refresh
      if ((e.ctrlKey || e.metaKey) && e.key === 'r') {
        e.preventDefault();
        if (isInitialized) {
          renderDiagram();
        }
      }
    });
  }

  // Render diagram
  function renderDiagram() {
    const code = codeInput.value.trim();

    if (!code) {
      diagramOutput.innerHTML = '<span class="loading">Enter diagram code to see preview...</span>';
      return;
    }

    diagramOutput.innerHTML = '<span class="loading">Rendering...</span>';

    try {
      if (currentTemplate === 'mermaid') {
        renderMermaid(code);
      } else {
        renderPlantUML(code);
      }
    } catch (err) {
      showError('Render failed: ' + err.message);
    }
  }

  // Render Mermaid diagram
  function renderMermaid(code) {
    const uniqueId = 'diagram-' + Date.now();
    mermaid.render(uniqueId, code)
      .then(({ svg }) => {
        diagramOutput.innerHTML = svg;
        // Initialize zoom after diagram is rendered
        setTimeout(() => initializeZoom(), 100);
      })
      .catch(err => {
        showError('Mermaid syntax error: ' + err.message);
      });
  }

  // Render PlantUML diagram
  function renderPlantUML(code) {
    // Check if plantumlEncoder is loaded
    if (typeof plantumlEncoder === 'undefined') {
      diagramOutput.innerHTML = '<span class="loading">Loading PlantUML encoder...</span>';
      // Retry after a short delay to allow script to load
      setTimeout(() => renderDiagram(), 100);
      return;
    }

    try {
      const encoded = plantumlEncoder.encode(code);
      const url = `https://www.plantuml.com/plantuml/svg/${encoded}`;

      const img = document.createElement('img');
      img.style.maxWidth = '100%';
      img.style.height = 'auto';
      img.onload = () => {
        diagramOutput.innerHTML = '';
        diagramOutput.appendChild(img);
        // Initialize zoom after diagram is rendered
        setTimeout(() => initializeZoom(), 100);
      };
      img.onerror = () => {
        showError('Failed to render PlantUML diagram. Check syntax or network connection.');
      };
      img.src = url;
    } catch (err) {
      showError('PlantUML encoding error: ' + err.message);
    }
  }

  // Show error message
  function showError(message) {
    diagramOutput.innerHTML = `<div class="error"><strong>Error</strong>${message}</div>`;
  }

  // Show success message
  function showSuccess(message) {
    const successDiv = document.createElement('div');
    successDiv.className = 'success-message';
    successDiv.textContent = message;
    document.body.appendChild(successDiv);

    setTimeout(() => {
      successDiv.remove();
    }, 3000);
  }

  // Save file
  function saveFile() {
    const code = codeInput.value;

    // Create updated diagram data
    const diagramData = {
      template: currentTemplate,
      code: code,
      lastModified: new Date().toISOString()
    };

    // Clone the document to avoid affecting the current page
    const docClone = document.documentElement.cloneNode(true);

    // Update the diagram-data script in the clone
    const dataScript = docClone.querySelector('#diagram-data');
    if (dataScript) {
      dataScript.textContent = '\n  ' + JSON.stringify(diagramData, null, 2) + '\n  ';
    }

    // Also update the textarea value in the clone to preserve current code
    const codeInputClone = docClone.querySelector('#code-input');
    if (codeInputClone) {
      codeInputClone.textContent = code;
    }

    // Serialize the cloned document
    const fullHtml = '<!DOCTYPE html>\n' + docClone.outerHTML;

    // Create blob and download
    const blob = new Blob([fullHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `diagram-${Date.now()}.html`;
    a.click();
    URL.revokeObjectURL(url);

    showSuccess('Diagram saved successfully!');
  }

  // Export as PDF
  function exportPDF() {
    // Check for SVG (Mermaid) or IMG (PlantUML)
    const svg = diagramOutput.querySelector('svg');
    const img = diagramOutput.querySelector('img');

    if (!svg && !img) {
      alert('Please render a diagram first before exporting.');
      return;
    }

    // jsPDF should be loaded from bundled script
    if (typeof jspdf !== 'undefined') {
      if (svg) {
        generatePDFFromSVG(svg);
      } else if (img) {
        generatePDFFromImage(img);
      }
    } else {
      alert('PDF library not loaded. Please refresh the page.');
    }
  }

  // Generate PDF from SVG (Mermaid)
  function generatePDFFromSVG(svg) {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const svgData = new XMLSerializer().serializeToString(svg);
    const img = new Image();

    img.onload = () => {
      // Get SVG dimensions
      const svgWidth = svg.viewBox.baseVal.width || svg.width.baseVal.value || img.width;
      const svgHeight = svg.viewBox.baseVal.height || svg.height.baseVal.value || img.height;

      // Scale for higher resolution
      const scale = 2;
      canvas.width = svgWidth * scale;
      canvas.height = svgHeight * scale;

      // Clear and prepare canvas
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw with scaling for quality
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      // Convert to high-quality PNG
      const imgData = canvas.toDataURL('image/png', 1.0);

      // Create PDF with correct dimensions
      const pdf = new jspdf.jsPDF({
        orientation: svgWidth > svgHeight ? 'landscape' : 'portrait',
        unit: 'px',
        format: [svgWidth, svgHeight]
      });

      // Add image filling the entire page
      pdf.addImage(imgData, 'PNG', 0, 0, svgWidth, svgHeight);
      pdf.save('diagram.pdf');
      showSuccess('PDF exported successfully!');
    };

    img.onerror = () => {
      alert('Failed to export PDF. Please try again.');
    };

    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
  }

  // Generate PDF from Image (PlantUML)
  function generatePDFFromImage(img) {
    // PlantUML images come from external server, need to reload with CORS
    const imgSrc = img.src;
    const corsImg = new Image();
    corsImg.crossOrigin = 'anonymous';

    corsImg.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      // Use natural dimensions for higher resolution
      const imgWidth = corsImg.naturalWidth || corsImg.width;
      const imgHeight = corsImg.naturalHeight || corsImg.height;

      // Scale for higher resolution
      const scale = 2;
      canvas.width = imgWidth * scale;
      canvas.height = imgHeight * scale;

      // Clear and prepare canvas
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw with scaling for quality
      ctx.drawImage(corsImg, 0, 0, canvas.width, canvas.height);

      // Convert to high-quality PNG
      const imgData = canvas.toDataURL('image/png', 1.0);

      // Create PDF with correct dimensions
      const pdf = new jspdf.jsPDF({
        orientation: imgWidth > imgHeight ? 'landscape' : 'portrait',
        unit: 'px',
        format: [imgWidth, imgHeight]
      });

      // Add image filling the entire page
      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
      pdf.save('diagram.pdf');
      showSuccess('PDF exported successfully!');
    };

    corsImg.onerror = () => {
      alert('Failed to export PDF. PlantUML server may not support CORS. Try PNG export instead.');
    };

    // Reload image with CORS enabled
    corsImg.src = imgSrc;
  }

  // Setup resize handlers
  function setupResizeHandlers() {
    resizeHandle.addEventListener('mousedown', (e) => {
      isResizing = true;
      startX = e.clientX;
      startWidth = editorPane.offsetWidth;
      resizeHandle.classList.add('dragging');
      document.body.classList.add('resizing');
    });

    document.addEventListener('mousemove', (e) => {
      if (!isResizing) return;

      const deltaX = e.clientX - startX;
      const newWidth = startWidth + deltaX;
      const containerWidth = mainContainer.offsetWidth;
      const percentage = (newWidth / containerWidth) * 100;

      // Limit resize between 20% and 80%
      if (percentage >= 20 && percentage <= 80) {
        editorPane.style.width = percentage + '%';
        previewPane.style.width = (100 - percentage - 0.4) + '%';
      }
    });

    document.addEventListener('mouseup', () => {
      if (isResizing) {
        isResizing = false;
        resizeHandle.classList.remove('dragging');
        document.body.classList.remove('resizing');
      }
    });
  }

  // Initialize zoom and pan functionality
  function initializeZoom() {
    // Destroy existing instance if any
    if (panzoomInstance) {
      panzoomInstance.destroy();
    }

    // Initialize Panzoom on the diagram output container
    if (typeof Panzoom !== 'undefined' && diagramOutput) {
      panzoomInstance = Panzoom(diagramOutput, {
        maxScale: 10,
        minScale: 0.1,
        step: 0.3,
        cursor: 'move',
        canvas: true,  // Use parent element as canvas for better boundary detection
        panOnlyWhenZoomed: true  // Only allow panning when zoomed beyond initial scale
      });

      // Enable mouse wheel zoom on preview pane
      if (previewPaneElement) {
        previewPaneElement.addEventListener('wheel', panzoomInstance.zoomWithWheel);
      }

      // Listen for zoom changes to update display
      diagramOutput.addEventListener('panzoomchange', updateZoomDisplay);

      // Fit diagram to container after initialization
      resetZoom();
    }
  }

  // Reset zoom to fit diagram in container
  function resetZoom() {
    if (!panzoomInstance || !diagramOutput) return;

    // Get the actual diagram element (SVG or IMG)
    const diagram = diagramOutput.querySelector('svg') || diagramOutput.querySelector('img');
    if (!diagram) return;

    // Get container and diagram dimensions
    const containerRect = previewPaneElement.getBoundingClientRect();
    const diagramRect = diagram.getBoundingClientRect();

    // Calculate scale to fit diagram in container with padding
    const padding = 80; // 40px padding on each side
    const scaleX = (containerRect.width - padding) / diagramRect.width;
    const scaleY = (containerRect.height - padding) / diagramRect.height;
    const scale = Math.min(scaleX, scaleY, 1); // Don't zoom in beyond 100%

    // Reset pan and apply calculated scale
    panzoomInstance.zoom(scale, { animate: false });
    panzoomInstance.pan(0, 0, { animate: false });

    updateZoomDisplay();
  }

  // Update zoom percentage display
  function updateZoomDisplay() {
    if (!panzoomInstance || !zoomResetBtn) return;
    const scale = panzoomInstance.getScale();
    const percentage = Math.round(scale * 100);
    zoomResetBtn.textContent = percentage + '%';
  }


  // Theme functionality
  function toggleTheme() {
    const isDark = document.body.classList.toggle('dark-mode');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');

    // Update theme toggle button
    if (themeToggleBtn) {
      themeToggleBtn.textContent = isDark ? '☀️' : '🌙';
      themeToggleBtn.title = isDark ? 'Switch to light mode' : 'Switch to dark mode';
    }
  }

  function loadThemePreference() {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;

    const isDark = savedTheme === 'dark' || (!savedTheme && prefersDark);

    if (isDark) {
      document.body.classList.add('dark-mode');
      if (themeToggleBtn) {
        themeToggleBtn.textContent = '☀️';
        themeToggleBtn.title = 'Switch to light mode';
      }
    }
  }

  // Start the application
  window.addEventListener('DOMContentLoaded', init);
})();
