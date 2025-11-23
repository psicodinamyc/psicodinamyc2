# Copilot Instructions for Psi.Co.Di.Na.M.& C.

## Project Overview
This is a professional psychiatrist website for Dr. Mauricio Villamandos, featuring an Electronic Psychiatric Medical Records (HCPE) system and psychological assessment scales. The site combines a public-facing portfolio with a clinical tool demonstration platform.

## Architecture & Structure

### Core Components
- **Main Website** (`index.html`, `public/cv.html`, `public/inspiration.html`, `public/terms.html`) - Professional portfolio and practice information
- **HCPE System** (`public/hcpe_*.html`) - Electronic psychiatric medical records demonstration
- **Assessment Scales** (`escalas/` directory) - Psychological evaluation tools (HAM-D, MMSE, PANSS, BPRS-18, Barrero-S, DAST-10, WHOQOL-BREEF, etc.)
- **Assets System** (`assets/` with `css/`, `js/`, `media/` subdirectories) - Organized resource management

### Technology Stack
- **Frontend**: Vanilla HTML5, CSS3, JavaScript ES6+
- **Styling**: Bootstrap 5.3.2 + custom glassmorphism design system
- **Icons**: Bootstrap Icons + Font Awesome 6.5.1
- **Fonts**: Poppins (primary), Playfair Display, Inter, Space Grotesk
- **Features**: Dark/light theme system, voice dictation, responsive design

## Key Patterns & Conventions

### File Organization
```
/
├── index.html (main entry point)
├── assets/
│   ├── css/
│   │   ├── common-lite.css (global styles & CSS variables)
│   │   ├── glassmorphism-lite.css (UI design system)
│   │   └── hcpe.css (clinical forms styling)
│   ├── js/
│   │   ├── theme.js (universal theme management)
│   │   ├── navigation.js (universal navigation & animations)
│   │   └── init.js (initialization scripts)
│   └── media/images/ (theme-aware backgrounds)
├── escalas/ (assessment tools)
└── hcpe_demo/ (clinical demo system)
```

### CSS Architecture
- **CSS Custom Properties**: Extensive use of CSS variables in `:root` for theming
- **Theme System**: `[data-theme="light"]` attribute switching with dual image backgrounds
- **Design System**: Glassmorphism aesthetic with `glass-card` components
- **Typography Scale**: Systematic font sizing with `--text-*` variables
- **Gradient System**: Consistent gradient patterns (`--primary-gradient`, `--buddhist-gradient`)

### JavaScript Patterns
- **Class-based Architecture**: `ThemeManager`, `NavigationManager` as singleton classes
- **Theme Management**: Auto-detection of base paths, localStorage persistence
- **Voice Features**: Speech recognition and synthesis for clinical forms
- **Event Handling**: Defensive programming with element existence checks

## Development Guidelines

### Adding New Pages
1. Copy header structure from `index.html` (includes theme toggle, navigation, branding)
2. Include standard meta tags and Open Graph data
3. Link to core stylesheets: `glassmorphism-lite.css`, `common-lite.css`
4. Add theme-aware background with `.background-image` class
5. Include footer structure for consistency

### Working with Forms (HCPE System)
- Use `.form-section` containers for logical groupings
- Implement `.voice-controls` for clinical text areas
- Follow `.form-grid` layout for responsive field arrangement
- Include accessibility attributes (`role`, `aria-label`)
- Add print-friendly styling with `.no-print` class

### Theme System Integration
- Background images must exist in both light and dark variants
- Use CSS custom properties for theme-aware colors
- Test theme switching functionality on all pages
- Implement `getBasePath()` for subfolder compatibility

### Assessment Scales Pattern
- Each scale in `escalas/` follows similar HTML structure
- Use relative paths `../../` for assets when in subfolders
- Implement scoring calculations with JavaScript
- Include professional headers and medical disclaimers

## Clinical Context
This system handles sensitive medical information in a demonstration environment. When working on clinical components:

- Maintain professional medical terminology and accuracy
- Follow psychiatric assessment best practices (DSM-5, ICD-10 references)
- Ensure forms support complete clinical workflows
- Preserve the bilingual nature (Spanish primary, some English terms)
- Respect the professional branding of Dr. Mauricio Villamandos

## Key Files to Reference
- `assets/css/common-lite.css` - CSS variables and global styles
- `assets/js/theme.js` - Theme system implementation
- `public/hcpe_demo.html` - Complete clinical form example
- `escalas/ham_d_demo.html` - Assessment scale pattern
- `index.html` - Main site structure and branding

## Development Environment
- No build system required - direct browser development
- Assets served from relative paths
- Theme images: `dark_mode.jpg` and `light_mode.jpg` in `assets/media/images/`
- Cross-browser compatibility focus (modern browsers)