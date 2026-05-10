# Aris Care Website

A modern domiciliary care website built with HTML, CSS, and JavaScript, using Vite as the development server and build tool.

## Prerequisites

- Node.js (version 16 or higher)
- npm or yarn package manager

Check if you have Node.js installed:
```bash
node --version
npm --version
```

If not installed, download from: https://nodejs.org/

## Installation

1. Navigate to the project folder:
```bash
cd /path/to/aris-care-website
```

2. Install dependencies:
```bash
npm install
```

## Running the Development Server

Start the backend API and Vite development server:

```bash
npm run api
```

In a second terminal:

```bash
npm run dev
```

This will:
- Start a local development server (usually at http://localhost:3000)
- Proxy `/api/*` requests to the backend API on http://localhost:3001
- Automatically open the website in your browser
- Enable hot module replacement (changes update instantly)

## Staffing Form Backend Setup

The "Work for Us" staffing form uploads a CV and sends applicant details to your staffing inbox through the backend API.

1. Copy environment template:
```bash
cp .env.example .env
```

2. Set real SMTP and inbox values in `.env`:
- `SMTP_HOST`
- `SMTP_PORT`
- `SMTP_SECURE`
- `SMTP_USER`
- `SMTP_PASS`
- `STAFFING_EMAIL`
- `STAFFING_FROM`

## Building for Production

Create an optimized production build:

```bash
npm run build
```

This will:
- Create a `dist` folder with optimized files
- Minify HTML, CSS, and JavaScript
- Optimize images and assets
- Generate production-ready code

## Preview Production Build

After building, preview the production version:

```bash
npm run preview
```

## Project Structure

```
aris-care-website/
├── index.html              # Main HTML file
├── styles.css              # All CSS styles
├── Main.js                 # Frontend JavaScript functionality
├── server.js               # Backend API for staffing applications
├── .env.example            # Backend environment template
├── images/
│   └── care-worker-hero.png  # Hero background image
├── package.json            # Project dependencies
├── vite.config.js          # Vite configuration
├── .gitignore             # Git ignore rules
└── README.md              # This file
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run api` - Start backend API server for staffing applications
- `npm run build` - Build for production
- `npm run preview` - Preview production build locally
- `npm run start` - Start backend server (serves `dist` in production)

## Customization

### Change Company Details

Edit `index.html`:
- Phone number: Search for "+44 7000 000000"
- Email: Search for "hello@ariscare.example"
- Company name: Search for "Aris Care"

### Change Colors & Styling

Edit `styles.css`:
- Main colors are defined in CSS variables under `:root`
- Background gradient
- Accent colors
- Typography

### Add/Replace Images

1. Add images to the `images/` folder
2. Update image paths in `index.html`
3. Supported formats: .jpg, .jpeg, .png, .webp, .svg

### Modify JavaScript

Edit `Main.js`:
- Service tab switching
- Form validation
- Modal functionality
- Smooth scrolling
- Staffing form submission

## Deployment

### Deploy to Netlify

1. Build the project:
```bash
npm run build
```

2. Drag and drop the `dist` folder to [Netlify Drop](https://app.netlify.com/drop)

Or use Netlify CLI:
```bash
npm install -g netlify-cli
netlify deploy --prod --dir=dist
```

### Deploy to Vercel

```bash
npm install -g vercel
vercel --prod
```

### Deploy to GitHub Pages

1. Build the project:
```bash
npm run build
```

2. Push the `dist` folder to your repository's `gh-pages` branch

## Troubleshooting

### Port Already in Use

If port 3000 is already in use, Vite will automatically try the next available port (3001, 3002, etc.)

Or specify a different port in `vite.config.js`:
```javascript
server: {
  port: 3001
}
```

### Images Not Loading

- Make sure images are in the `images/` folder
- Check that file names match exactly (case-sensitive)
- Verify image paths in `index.html`

### CSS Not Updating

- Hard refresh the browser: `Ctrl+Shift+R` (Windows/Linux) or `Cmd+Shift+R` (Mac)
- Clear browser cache
- Restart the dev server

### Build Errors

- Delete `node_modules` and `dist` folders
- Run `npm install` again
- Run `npm run build` again

## Browser Support

- Chrome/Edge: ✅ Latest 2 versions
- Firefox: ✅ Latest 2 versions  
- Safari: ✅ Latest 2 versions
- Mobile browsers: ✅ iOS Safari, Chrome Android

## Features

- 📱 Fully responsive design
- 🎨 Modern gradient background
- 🖼️ Hero image with overlay text
- 📋 Service tabs
- 📝 Contact form with validation
- 💬 Callback request modal
- ⬇️ Brochure download
- 🔄 Smooth scrolling
- ♿ ARIA labels for accessibility
- 🎯 Dropdown navigation menu

## Performance

- Optimized images
- Minified CSS and JavaScript
- Lazy loading ready
- Fast build times with Vite

## Tech Stack

- **HTML5** - Semantic markup
- **CSS3** - Modern styling with custom properties
- **Vanilla JavaScript** - No framework dependencies
- **Vite** - Build tool and dev server

## Support

For issues or questions:
1. Check this README
2. Review browser console for errors (F12)
3. Verify all dependencies are installed
4. Contact your web developer

## License

© 2026 Aris Care. All rights reserved.
