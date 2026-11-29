// Colors are CSS variables: src/index.css sets the home page's, and each explainer's CSS sets its own.
// A bare var() can't take Tailwind's /opacity modifier, so mix it with transparent.
const token = (name) => `color-mix(in srgb, var(--${name}) calc(<alpha-value> * 100%), transparent)`

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  future: { hoverOnlyWhenSupported: true },
  theme: {
    extend: {
      colors: {
        bg: token('bg'),
        surface: token('surface'),
        ink: token('ink'),
        body: token('body'),
        muted: token('muted'),
        hair: token('border'),
        chip: token('chip'),
        accent: token('accent'),
        'on-accent': token('on-accent'),
      },
      // These keys must never match a key in `colors`: both emit text-<key> and the color wins silently.
      fontSize: {
        entry: ['1.125rem', { lineHeight: '1.3', letterSpacing: '-0.02em', fontWeight: '700' }],
        lede: ['1.0625rem', { lineHeight: '1.65' }],
        copy: ['1rem', { lineHeight: '1.65' }],
        label: ['0.8125rem', { lineHeight: '1.4', letterSpacing: '0.02em', fontWeight: '700' }],
        micro: ['0.8125rem', { lineHeight: '1.35' }],
      },
      borderRadius: { card: '10px' },
      fontFamily: {
        sans: ['"Geist Variable"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
