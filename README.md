# Premium Digital Business Card Generator

A state-of-the-art Single Page Web Application (SPA) designed to build, customize, and export high-end, responsive digital business cards. Featuring a visual system inspired by premium SaaS brands like Stripe, Linear, Notion, Framer, and Canva.

## Key Features

1. **Stunning SaaS Landing Page**: Designed with interactive floating mockups, fluid gradient spheres, testimonials, and FAQ structures.
2. **20 Premium Templates**: Tailored for various styles and professions, including Luxury Gold, Minimal, Corporate, Cyberpunk, Developer console, Glassmorphism, and neon schemes.
3. **Advanced Visual Customization**: Custom color pickers, linear gradients, rounded corners, card orientation (horizontal/vertical), letter spacing, card padding, and transparency.
4. **Live 3D Preview Engine**: Dynamic front/back flip transitions and real-time cursor physics simulation with glare and shadow reflection layers.
5. **Interactive Media Uploads**: Support for profile photo, company logo, and digital signature uploads with drag-and-drop support, scaling, and interactive reposition coordinates.
6. **Smart QR Codes**: Customizable foreground/background colors, rounded modules, and centered profile photos. Can redirect to personal websites, portfolios, LinkedIn, direct WhatsApp, or raw vCard contacts.
7. **Premium AI Utilities**:
   - **AI Bio Generator**: Suggestions customized to user roles and company names.
   - **Dominant Color Extractor**: JS color analyzer that scans logo uploads to extract brand accent colors.
   - **WCAG Contrast Checker**: Real-time relative luminance analyzer checking contrast ratio compliance.
   - **Print Quality Indicator**: Estimator score indicating DPI resolution outputs.
8. **Export and Portability**: High-resolution print exports for PNG, JPEG, SVG, and vector-aligned PDF, alongside offline vCard (.vcf) profile files. Includes a celebratory confetti trigger upon export.
9. **Local Registry Persistence**: Local storage autosaving, draft recovery, duplicate profile nodes, and import/export configurations as a JSON backup.

---

## Keyboard Shortcuts

The application includes built-in keyboard hotkeys to improve desktop workflow efficiency:

| Key Binding | Action |
|-------------|--------|
| `Ctrl` + `E` | Switch between Home Landing Page and App Editor |
| `Ctrl` + `Z` | Undo the last style or details customization |
| `Ctrl` + `Y` | Redo the last undone customization |
| `Ctrl` + `S` | Save current card draft in session |
| `Space` | Flip the live card preview (Front <-> Back view) |
| `Esc` | Close open dialog boxes, croppers, and fullscreens |

---

## Third-Party Libraries

* **Lucide Icons**: Modern and lightweight UI iconography.
* **html2canvas**: High-fidelity DOM to canvas rendering for image exports.
* **jsPDF**: Vector-aligned print PDF generation.
* **QRious**: Lightweight, fast canvas-based QR code generator.
* **Canvas Confetti**: Celebratory animation effects.
