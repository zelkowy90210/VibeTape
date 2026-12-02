/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    // Zasada projektu: promień 6px wszędzie, bez przycisków-pigułek.
    borderRadius: {
      none: '0',
      DEFAULT: '6px',
      sm: '6px',
      md: '6px',
      lg: '6px',
      xl: '6px',
      '2xl': '6px',
      '3xl': '6px',
      full: '6px',
    },
    extend: {
      colors: {
        chassis: '#0B0C0E',
        panel: '#14171A',
        raised: '#1A1E23',
        line: '#22272E',
        data: '#D8DEE9',
        dim: '#5E6773',
        mute: '#8A94A3', // tekst pomocniczy o dobrym kontraście
        laser: '#00FFA3',
        signal: '#FFB347', // znacznik "twoje zdanie" na mapie nastroju
        alert: '#FF6B6B',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        sans: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
}
