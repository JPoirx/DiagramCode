// Popup script for Diagram Creator Chrome Extension

// Views
const mainView = document.getElementById('main-view');
const templatesView = document.getElementById('templates-view');

// Handle template selection UI (main view)
document.querySelectorAll('.template-option').forEach(option => {
  option.addEventListener('click', () => {
    const radio = option.querySelector('input[type="radio"]');
    radio.checked = true;

    // Update visual selection state
    document.querySelectorAll('.template-option').forEach(o =>
      o.classList.remove('selected')
    );
    option.classList.add('selected');
  });
});

// Handle Create New button (blank diagrams)
document.getElementById('create-btn').addEventListener('click', () => {
  const selected = document.querySelector('input[name="template"]:checked');

  if (!selected) {
    alert('Please select a diagram type');
    return;
  }

  const template = selected.value;

  // Open the appropriate template file
  chrome.tabs.create({
    url: chrome.runtime.getURL(`templates/${template}-template.html`)
  });

  // Close popup
  window.close();
});

// Handle Browse Templates button
document.getElementById('browse-templates-btn').addEventListener('click', () => {
  showTemplatesView();
});

// Handle Back button
document.getElementById('back-btn').addEventListener('click', () => {
  showMainView();
});

// View switching
function showMainView() {
  mainView.classList.add('active');
  templatesView.classList.remove('active');
}

function showTemplatesView() {
  mainView.classList.remove('active');
  templatesView.classList.add('active');
  loadTemplates();
}

// Load and display templates
function loadTemplates() {
  const grid = document.getElementById('templates-grid');
  grid.innerHTML = '';

  // Combine Mermaid and PlantUML templates
  const allTemplates = [];

  // Add Mermaid templates
  Object.keys(DIAGRAM_TEMPLATES.mermaid).forEach(key => {
    allTemplates.push({
      type: 'mermaid',
      key: key,
      ...DIAGRAM_TEMPLATES.mermaid[key]
    });
  });

  // Add PlantUML templates
  Object.keys(DIAGRAM_TEMPLATES.plantuml).forEach(key => {
    allTemplates.push({
      type: 'plantuml',
      key: key,
      ...DIAGRAM_TEMPLATES.plantuml[key]
    });
  });

  // Create template cards
  allTemplates.forEach(template => {
    const card = document.createElement('div');
    card.className = 'template-card';
    card.innerHTML = `
      <span class="badge ${template.type}">${template.type.toUpperCase()}</span>
      <h3>${template.name}</h3>
      <p>${template.description}</p>
    `;

    card.addEventListener('click', () => {
      openTemplateDocument(template.type, template.code);
    });

    grid.appendChild(card);
  });
}

// Open a new document with template code
function openTemplateDocument(type, code) {
  // Encode the template code in base64 to avoid URL encoding issues
  const encodedCode = btoa(encodeURIComponent(code));

  // Create a new tab with the template code as URL parameter
  chrome.tabs.create({
    url: chrome.runtime.getURL(`templates/${type}-template.html?template=${encodedCode}`)
  });

  // Close popup
  window.close();
}

// Auto-select first option on load for better UX
window.addEventListener('DOMContentLoaded', () => {
  const firstOption = document.querySelector('.template-option');
  if (firstOption) {
    firstOption.click();
  }
});
