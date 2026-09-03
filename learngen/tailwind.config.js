import defaultTheme from 'tailwindcss/defaultTheme';
import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
    content: [
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/views/**/*.blade.php',
        './resources/js/**/*.jsx',
    ],

    theme: {
        extend: {
            fontFamily: {
<<<<<<< HEAD
                sans: ['Figtree', ...defaultTheme.fontFamily.sans],
=======
                sans: ['Poppins', 'Figtree', ...defaultTheme.fontFamily.sans],
                display: ['Poppins', ...defaultTheme.fontFamily.sans],
            },
            colors: {
                brand: {
                    deep:    'rgb(var(--brand-deep) / <alpha-value>)',
                    deeper:  'rgb(var(--brand-deeper) / <alpha-value>)',
                    mid:     'rgb(var(--brand-mid) / <alpha-value>)',
                    accent:  'rgb(var(--brand-accent) / <alpha-value>)',
                    light:   'rgb(var(--brand-light) / <alpha-value>)',
                    pale:    'rgb(var(--brand-pale) / <alpha-value>)',
                    card:    'rgb(var(--brand-card) / <alpha-value>)',
                    overlay: 'rgb(var(--brand-overlay) / <alpha-value>)',
                    surface: 'rgb(var(--brand-surface) / <alpha-value>)',
                    hover:   'rgb(var(--brand-hover) / <alpha-value>)',
                },
            },
            animation: {
                'fade-up':      'fade-up 0.7s ease forwards',
                'fade-in':      'fade-in 0.5s ease forwards',
                'scale-in':     'scale-in 0.25s cubic-bezier(0.34,1.56,0.64,1) forwards',
                'slide-left':   'slide-in-left 0.3s ease forwards',
                'pulse-glow':   'pulse-glow 2s ease-in-out infinite',
                'float':        'float 4s ease-in-out infinite',
                'shimmer':      'shimmer 1.6s linear infinite',
            },
            keyframes: {
                'fade-up': {
                    from: { opacity: '0', transform: 'translateY(24px)' },
                    to:   { opacity: '1', transform: 'translateY(0)' },
                },
                'fade-in': {
                    from: { opacity: '0' },
                    to:   { opacity: '1' },
                },
                'scale-in': {
                    from: { opacity: '0', transform: 'scale(0.92)' },
                    to:   { opacity: '1', transform: 'scale(1)' },
                },
                'slide-in-left': {
                    from: { transform: 'translateX(-100%)' },
                    to:   { transform: 'translateX(0)' },
                },
                'pulse-glow': {
                    '0%, 100%': { opacity: '0.7', boxShadow: '0 0 8px 2px rgba(155,111,212,0.3)' },
                    '50%':      { opacity: '1',   boxShadow: '0 0 18px 6px rgba(155,111,212,0.55)' },
                },
                'float': {
                    '0%, 100%': { transform: 'translateY(0px)' },
                    '50%':      { transform: 'translateY(-10px)' },
                },
                'shimmer': {
                    from: { backgroundPosition: '-200% 0' },
                    to:   { backgroundPosition: '200% 0' },
                },
            },
            backgroundImage: {
                'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
>>>>>>> learngen-1/feat/updated-session
            },
        },
    },

    plugins: [forms],
};

