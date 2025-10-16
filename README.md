# DiagramCode

> Diagram-as-code editor for Chrome. Create Mermaid & PlantUML diagrams that save as standalone HTML files. Offline support, infinitely portable.

![Chrome Extension](https://img.shields.io/badge/Chrome-Extension-blue?logo=googlechrome)
![Manifest V3](https://img.shields.io/badge/Manifest-V3-green)
![Offline](https://img.shields.io/badge/Offline-Capable-orange)
![License](https://img.shields.io/badge/License-MIT-blue)

## Features

### 🎨 Dual Diagram Syntax Support
- **Mermaid**: Flowcharts, sequence diagrams, class diagrams, state diagrams, ER diagrams, Gantt charts, git graphs, and more
- **PlantUML**: Sequence, use case, class, activity, component, and deployment diagrams

### 📝 Live Preview Editor
- Split-pane interface with code editor and live preview
- Auto-refresh as you type (500ms debounce)
- Manual refresh option (Ctrl+R)
- Syntax-highlighted editor with monospace font

### 💾 Self-Contained HTML Files
The unique feature of DiagramCode: **saved diagrams are complete, standalone HTML files** containing:
- Full editor UI and functionality
- All required JavaScript libraries (Mermaid, PlantUML encoder, jsPDF, Panzoom)
- Your diagram code embedded in the file
- Complete editing and export capabilities

**This means:**
- Share diagram files that work anywhere, no extension required
- Open and edit your diagrams on any computer with a browser
- No cloud dependency, no data loss
- True offline capability

### 🔧 Export Options
- **PDF**: High-quality PDF export with proper scaling
- **PNG**: Raster image export (coming soon)
- **SVG**: Vector graphics export (coming soon)

### 🎯 Additional Features
- **Pan & Zoom**: Interactive diagram navigation with mouse wheel zoom
- **Resizable Panes**: Adjust editor/preview split to your preference
- **Dark Mode**: System-aware theme with manual toggle
- **Template Library**: Quick-start templates for common diagram types
- **Keyboard Shortcuts**: Ctrl+S to save, Ctrl+R to refresh

## Installation

### From Source
1. Clone this repository
2. Open Chrome and navigate to `chrome://extensions`
3. Enable "Developer mode" (toggle in top-right)
4. Click "Load unpacked"
5. Select the `Container Files` directory

### From Chrome Web Store
*Coming soon*

## Usage

### Creating a New Diagram

1. Click the DiagramCode extension icon in Chrome toolbar
2. Choose diagram type (Mermaid or PlantUML) or browse templates
3. Start coding your diagram in the left pane
4. Watch the live preview in the right pane

### Saving Your Work

Click the **💾 Save** button (or press Ctrl+S) to download your diagram as a self-contained HTML file.

**Important**: The saved HTML file is not just a snapshot - it's a complete editor! You can:
- Open it directly in any browser
- Continue editing your diagram
- Export to PDF again
- Share it with others who can edit it

### Working with Templates

DiagramCode includes a template library with common diagram patterns:

**Mermaid Templates:**
- Flowchart
- Sequence Diagram
- Class Diagram
- State Diagram
- ER Diagram
- Gantt Chart
- Git Graph
- Pie Chart

**PlantUML Templates:**
- Sequence Diagram
- Use Case Diagram
- Class Diagram
- Activity Diagram
- Component Diagram
- Deployment Diagram

## Example Diagrams

### Mermaid Flowchart
```mermaid
graph TD
    A[Start] --> B{Decision}
    B -->|Yes| C[Process 1]
    B -->|No| D[Process 2]
    C --> E[End]
    D --> E
```

### PlantUML Sequence
```plantuml
@startuml
actor User
participant "Web App" as App
participant "API Server" as API
database "Database" as DB

User -> App: Request data
App -> API: GET /api/data
API -> DB: Query
DB --> API: Results
API --> App: JSON Response
App --> User: Display data
@enduml
```

## Architecture

DiagramCode uses a unique **self-contained HTML architecture**:

1. **Extension Popup** (`popup.html/js`) - Template selection interface
2. **Editor Application** (`editor.html/js`) - Main editing environment
3. **Template Files** (`templates/*.html`) - Blank starter files
4. **Bundled Libraries** - All dependencies included for offline use

When you save a diagram, the extension clones the entire document, embeds your diagram code in a JSON data block, and saves it as a complete HTML file. This file can then be opened and edited anywhere, maintaining full functionality without requiring the extension.

## Technology Stack

- **Chrome Extension**: Manifest V3
- **Diagram Rendering**:
  - [Mermaid](https://mermaid.js.org/) - Client-side diagram rendering
  - [PlantUML](https://plantuml.com/) - Server-side diagram rendering
- **Export**: [jsPDF](https://github.com/parallax/jsPDF) - PDF generation
- **UI**: [Panzoom](https://github.com/timmywil/panzoom) - Zoom and pan functionality
- **Styling**: Vanilla CSS with system font stack

## Browser Compatibility

- Chrome/Chromium 88+
- Edge 88+ (Chromium-based)
- Brave, Vivaldi, and other Chromium-based browsers

## Development

### Project Structure
```
Container Files/
├── manifest.json              # Extension manifest
├── popup.html / popup.js      # Extension popup UI
├── editor.html / editor.js    # Main editor application
├── templates.js               # Template library
├── templates/
│   ├── mermaid-template.html  # Blank Mermaid starter
│   └── plantuml-template.html # Blank PlantUML starter
├── mermaid.min.js            # Mermaid library
├── plantuml-encoder.min.js   # PlantUML encoder
├── jspdf.min.js              # PDF export library
└── panzoom.min.js            # Pan/zoom library
```

### Adding Templates

Edit `templates.js` and add your template to the appropriate section:

```javascript
DIAGRAM_TEMPLATES.mermaid.myTemplate = {
  name: 'My Template',
  description: 'Template description',
  code: `diagram code here`
}
```

### Modifying the Editor

Key files:
- `editor.js:185-250` - Rendering logic
- `editor.js:270-308` - Save functionality
- `editor.js:311-429` - Export functionality
- `editor.html` - UI structure and styling

## Privacy

DiagramCode operates **completely offline** and **stores no data**:
- No analytics or tracking
- No external API calls (except PlantUML rendering)
- No data collection or transmission
- All processing happens locally in your browser

## License

MIT License - see [LICENSE](LICENSE) file for details

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

### Development Guidelines
- Follow existing code style and patterns
- Test both extension popup and standalone HTML files
- Ensure offline capability remains intact
- Update documentation for new features

## Acknowledgments

- [Mermaid](https://mermaid.js.org/) - Fantastic diagram rendering library
- [PlantUML](https://plantuml.com/) - Powerful UML diagram tool
- [jsPDF](https://github.com/parallax/jsPDF) - PDF generation
- [Panzoom](https://github.com/timmywil/panzoom) - Smooth pan and zoom

## Support

- **Issues**: [GitHub Issues](https://github.com/yourusername/diagramcode/issues)
- **Discussions**: [GitHub Discussions](https://github.com/yourusername/diagramcode/discussions)

---

**Made with ❤️ for developers who love diagram-as-code**
