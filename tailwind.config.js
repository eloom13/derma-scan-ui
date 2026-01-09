/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    extend: {
      colors: {
        // Medical/Health Color Palette
        'medical-primary': '#0D9488',     // Teal-600 - Trust & Health
        'medical-dark': '#134E4A',        // Teal-900 - Deep medical
        'medical-light': '#99F6E4',       // Teal-200 - Light accent
        'medical-surface': '#F0FDFA',     // Teal-50 - Background
        
        // Alert colors for diagnosis severity
        'severity-benign': '#22C55E',     // Green-500 - Safe
        'severity-precancer': '#F59E0B',  // Amber-500 - Warning
        'severity-malignant': '#EF4444',  // Red-500 - Danger
        
        // Neutral tones
        'slate-dark': '#1E293B',          // Slate-800 - Text
        'slate-medium': '#64748B',        // Slate-500 - Secondary text
      },
      fontFamily: {
        'display': ['Outfit', 'system-ui', 'sans-serif'],
        'body': ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'medical': '0 4px 20px -2px rgba(13, 148, 136, 0.15)',
        'card': '0 2px 12px -2px rgba(0, 0, 0, 0.08)',
      }
    },
  },
  plugins: [],
}
