/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
          /* Realigned to the --brand hue ramp (221° light / 217° dark):
             500 = dark --brand (#3B82F6), 600 = light --brand (#2563EB).
             Previously a 210° sky-blue ramp rendered differently from bg-brand. */
          50: 'hsl(214, 100%, 97%)',
          100: 'hsl(214, 95%, 93%)',
          200: 'hsl(213, 94%, 86%)',
          300: 'hsl(212, 96%, 78%)',
          400: 'hsl(213, 94%, 68%)',
          500: 'hsl(217, 91%, 60%)',
          600: 'hsl(221, 83%, 53%)',
          700: 'hsl(224, 76%, 44%)',
          800: 'hsl(226, 71%, 36%)',
          900: 'hsl(228, 70%, 27%)',
          950: 'hsl(230, 70%, 15%)',
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
          400: 'hsl(268, 80%, 62%)',
          500: 'hsl(268, 76%, 52%)',
          600: 'hsl(269, 72%, 44%)',
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
          400: 'hsl(160, 64%, 48%)',
          500: 'hsl(160, 60%, 38%)',
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        success: {
          DEFAULT: "var(--success)",
          bg: "var(--success-bg)",
          text: "var(--success-text)",
          border: "var(--success-border)",
        },
        warning: {
          DEFAULT: "var(--warning)",
          bg: "var(--warning-bg)",
          text: "var(--warning-text)",
          border: "var(--warning-border)",
        },
        danger: {
          DEFAULT: "var(--danger)",
          bg: "var(--danger-bg)",
          text: "var(--danger-text)",
          border: "var(--danger-border)",
        },
        error: {
          DEFAULT: "var(--error)",
          bg: "var(--error-bg)",
          text: "var(--error-text)",
          border: "var(--error-border)",
        },
        info: {
          DEFAULT: "var(--info)",
          bg: "var(--info-bg)",
          text: "var(--info-text)",
          border: "var(--info-border)",
        },
        refund: {
          DEFAULT: "var(--refund)",
          bg: "var(--refund-bg)",
          text: "var(--refund-text)",
          border: "var(--refund-border)",
        },
        slot: {
          /* Meal-slot identity family — Day / Night / Both / Off.
             bg/text/border pairs are theme-tinted; DEFAULT is the solid accent. */
          day:   { DEFAULT: "var(--slot-day)",   bg: "var(--slot-day-bg)",   text: "var(--slot-day-text)",   border: "var(--slot-day-border)" },
          night: { DEFAULT: "var(--slot-night)", bg: "var(--slot-night-bg)", text: "var(--slot-night-text)", border: "var(--slot-night-border)" },
          both:  { DEFAULT: "var(--slot-both)",  bg: "var(--slot-both-bg)",  text: "var(--slot-both-text)",  border: "var(--slot-both-border)" },
          off:   { DEFAULT: "var(--slot-off)",   bg: "var(--slot-off-bg)",   text: "var(--slot-off-text)",   border: "var(--slot-off-border)" },
        },
        profit: {
          DEFAULT: "var(--profit)",
          bg: "var(--profit-bg)",
          text: "var(--profit-text)",
        },
        loss: {
          DEFAULT: "var(--loss)",
          bg: "var(--loss-bg)",
          text: "var(--loss-text)",
        },
        neutral: {
          DEFAULT: "var(--neutral)",
          bg: "var(--neutral-bg)",
          text: "var(--neutral-text)",
        },
        overlay: "var(--bg-overlay)",
        'bg-base': "var(--bg-base)",
        'bg-surface': "var(--bg-surface)",
        'bg-raised': "var(--bg-raised)",
        'text-primary': "var(--text-primary)",
        'text-muted': "var(--text-muted)",
        tint: {
          DEFAULT: "var(--tint-bg)",
          text: "var(--tint-text)",
        },
        brand: {
          DEFAULT: "var(--brand)",
          hover: "var(--brand-hover)",
          active: "var(--brand-active)",
        },
        'btn-label': {
          primary: 'var(--btn-primary-label)',
          secondary: 'var(--btn-secondary-label)',
          ghost: 'var(--btn-ghost-label)',
          destructive: 'var(--btn-destructive-label)',
          warning: 'var(--btn-warning-label)',
          success: 'var(--btn-success-label)',
          icon: 'var(--btn-icon-label)',
          loading: 'var(--btn-loading-label)',
          premium: 'var(--btn-premium-label)',
          inverse: 'var(--btn-inverse-label)',
          glass: 'var(--btn-glass-label)',
          neutral: 'var(--btn-neutral-label)',
          elevated: 'var(--btn-elevated-label)',
          'brand-subtle': 'var(--btn-brand-subtle-label)',
        },
        'btn-border': {
          primary: 'var(--btn-primary-border)',
          secondary: 'var(--btn-secondary-border)',
          ghost: 'transparent',
          destructive: 'var(--btn-destructive-border)',
          warning: 'var(--btn-warning-border)',
          success: 'var(--btn-success-border)',
          icon: 'var(--btn-icon-border)',
          loading: 'var(--btn-loading-border)',
          premium: 'var(--btn-premium-border)',
          inverse: 'var(--btn-inverse-border)',
          glass: 'var(--btn-glass-border)',
          neutral: 'var(--btn-neutral-border)',
          elevated: 'var(--btn-elevated-border)',
          'brand-subtle': 'var(--btn-brand-subtle-border)',
        },
      },
      backgroundImage: {
        'gradient-primary': 'linear-gradient(135deg, var(--btn-primary-from), var(--btn-primary-to))',
        'gradient-secondary': 'linear-gradient(135deg, var(--btn-secondary-from), var(--btn-secondary-to))',
        'gradient-destructive': 'linear-gradient(135deg, var(--btn-destructive-from), var(--btn-destructive-to))',
        'gradient-warning': 'linear-gradient(135deg, var(--btn-warning-from), var(--btn-warning-to))',
        'gradient-success': 'linear-gradient(135deg, var(--btn-success-from), var(--btn-success-to))',
        'gradient-icon': 'linear-gradient(135deg, var(--btn-icon-from), var(--btn-icon-to))',
        'gradient-loading': 'linear-gradient(135deg, var(--btn-loading-from), var(--btn-loading-to))',
        'gradient-premium': 'linear-gradient(135deg, var(--btn-premium-from), var(--btn-premium-via), var(--btn-premium-to))',
        'gradient-inverse': 'linear-gradient(135deg, var(--btn-inverse-from), var(--btn-inverse-to))',
        'gradient-glass': 'linear-gradient(135deg, var(--btn-glass-from), var(--btn-glass-to))',
        'gradient-neutral': 'linear-gradient(135deg, var(--btn-neutral-from), var(--btn-neutral-to))',
        'gradient-link': 'linear-gradient(135deg, var(--btn-link-from), var(--btn-link-to))',
        'gradient-elevated': 'linear-gradient(135deg, var(--btn-elevated-from), var(--btn-elevated-to))',
        'gradient-brand-subtle': 'linear-gradient(135deg, var(--btn-brand-subtle-from), var(--btn-brand-subtle-to))',
        'gradient-ghost-border': 'linear-gradient(135deg, var(--btn-ghost-border-from), var(--btn-ghost-border-to))',
      },
      boxShadow: {
        'xs': 'var(--shadow-xs)',
        'sm': 'var(--shadow-sm)',
        'DEFAULT': 'var(--shadow-sm)',
        'md': 'var(--shadow-md)',
        'lg': 'var(--shadow-lg)',
        'xl': 'var(--shadow-xl)',
        'elevation-1': 'var(--elevation-1)',
        'elevation-2': 'var(--elevation-2)',
        'elevation-3': 'var(--elevation-3)',
        'elevation-4': 'var(--elevation-4)',
      },
      borderRadius: {
        lg: "var(--radius-lg)",
        xl: "var(--radius-xl)",
        '2xl': "var(--radius-2xl)",
        md: "var(--radius-md)",
        sm: "var(--radius-sm)",
        xs: "var(--radius-xs)",
        full: "var(--radius-full)",
        'btn-sm': 'var(--btn-radius-sm)',
        'btn-md': 'var(--btn-radius-md)',
        'btn-lg': 'var(--btn-radius-lg)',
        'btn-xl': 'var(--btn-radius-xl)',
      },
      fontFamily: {
        sans: ['Inter', 'SF Pro Display', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      fontSize: {
        caption: ['0.75rem', { lineHeight: '1rem' }],
        label: ['0.8125rem', { lineHeight: '1.25rem' }],
        body: ['clamp(0.875rem, 0.5vw + 0.75rem, 1rem)', { lineHeight: '1.5' }],
        'body-lg': ['1.0625rem', { lineHeight: '1.625rem' }],
        h4: ['1.125rem', { lineHeight: '1.5rem' }],
        h3: ['clamp(1rem, 1.5vw + 0.5rem, 1.375rem)', { lineHeight: '1.3', fontWeight: '600' }],
        h2: ['clamp(1.125rem, 2vw + 0.625rem, 1.875rem)', { lineHeight: '1.3', letterSpacing: '-0.015em', fontWeight: '600' }],
        h1: ['clamp(1.375rem, 2.5vw + 0.875rem, 2.5rem)', { lineHeight: '1.25', letterSpacing: '-0.02em', fontWeight: '700' }],
        display: ['clamp(1.75rem, 3vw + 1.125rem, 3.25rem)', { lineHeight: '1.2', letterSpacing: '-0.02em', fontWeight: '700' }],
      },

      zIndex: {
        base: '0',
        raised: '10',
        dropdown: '100',
        sticky: '200',
        overlay: '300',
        modal: '400',
        toast: '500',
        tooltip: '600',
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "200% 0" },
          "100%": { backgroundPosition: "-200% 0" },
        },
        "toast-progress": {
          "from": { transform: "scaleX(1)" },
          "to": { transform: "scaleX(0)" },
        },
        "fade-in": {
          "from": { opacity: "0" },
          "to": { opacity: "1" },
        },
        "fade-in-up": {
          "from": { opacity: "0", transform: "translateY(8px)" },
          "to": { opacity: "1", transform: "translateY(0)" },
        },
        "modal-in": {
          "from": { opacity: "0", transform: "scale(0.96) translateY(8px)" },
          "to": { opacity: "1", transform: "scale(1) translateY(0)" },
        },
        "toast-in": {
          "from": { opacity: "0", transform: "translateX(100%) scale(0.95)" },
          "to": { opacity: "1", transform: "translateX(0) scale(1)" },
        },
      },
      animation: {
        shimmer: "shimmer 1.4s ease infinite",
        "toast-progress": "toast-progress linear forwards",
        "fade-in": "fade-in 0.18s ease-out both",
        "fade-in-up": "fade-in-up 0.25s ease-out both",
        "modal-in": "modal-in 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)",
        "toast-in": "toast-in 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)",
      },
    },
  },
  plugins: [
    function({ addUtilities }) {
      const filledVariants = [
        'primary', 'secondary', 'destructive', 'warning', 'success',
        'premium', 'inverse', 'neutral', 'brand-subtle', 'icon',
      ];

      const btnBase = {};
      const btnHover = {};
      const btnActive = {};
      const darkOverrides = {};

      filledVariants.forEach(v => {
        const cls = `.btn-${v}`;
        btnBase[cls] = {
          position: 'relative',
          isolation: 'isolate',
          backgroundImage: `linear-gradient(to bottom, var(--btn-${v}-from), var(--btn-${v}-to))`,
          color: `var(--btn-${v}-label)`,
          border: `1px solid var(--btn-${v}-border, transparent)`,
          boxShadow: 'var(--btn-shadow)',
        };
        btnBase[cls]['&::before'] = {
          content: '""',
          position: 'absolute',
          inset: '0',
          borderRadius: 'inherit',
          pointerEvents: 'none',
          zIndex: '1',
          boxShadow: 'var(--btn-top-highlight-light)',
        };
        btnHover[`${cls}:hover`] = {
          backgroundImage: `var(--btn-${v}-hover-bg, linear-gradient(to bottom, var(--btn-${v}-from), var(--btn-${v}-to)))`,
          borderColor: `var(--btn-${v}-hover-border, var(--btn-${v}-border, transparent))`,
          boxShadow: 'var(--btn-shadow-hover)',
        };
        btnHover[`${cls}:hover::before`] = {
          boxShadow: 'none',
        };
        btnActive[`${cls}:active`] = {
          backgroundImage: `var(--btn-${v}-hover-bg, linear-gradient(to bottom, var(--btn-${v}-to), var(--btn-${v}-to)))`,
          boxShadow: 'var(--btn-shadow-active)',
          opacity: '0.96',
        };

        /* Dark mode overrides */
        const darkCls = `.dark ${cls}`;
        darkOverrides[darkCls] = {
          backgroundImage: `linear-gradient(to bottom, var(--btn-${v}-from), var(--btn-${v}-to))`,
          borderColor: `var(--btn-${v}-border, transparent)`,
          color: `var(--btn-${v}-label)`,
          boxShadow: 'var(--btn-shadow-dark)',
        };
        darkOverrides[`${darkCls}::before`] = {
          boxShadow: 'var(--btn-top-highlight-dark)',
        };
        darkOverrides[`${darkCls}:hover`] = {
          backgroundImage: `var(--btn-${v}-hover-bg, linear-gradient(to bottom, var(--btn-${v}-from), var(--btn-${v}-to)))`,
          borderColor: `var(--btn-${v}-hover-border, var(--btn-${v}-border, transparent))`,
          boxShadow: 'var(--btn-shadow-dark-hover)',
        };
        darkOverrides[`${darkCls}:hover::before`] = {
          boxShadow: 'none',
        };
        darkOverrides[`${darkCls}:active`] = {
          backgroundImage: `var(--btn-${v}-hover-bg, linear-gradient(to bottom, var(--btn-${v}-to), var(--btn-${v}-to)))`,
          boxShadow: 'var(--btn-shadow-dark-active)',
        };
      });

      /* Elevated variant — prominent fintech elevation with zero disabled halo */
      btnBase['.btn-elevated'] = {
        position: 'relative',
        isolation: 'isolate',
        backgroundImage: 'linear-gradient(to bottom, var(--btn-elevated-from), var(--btn-elevated-to))',
        color: 'var(--btn-elevated-label)',
        border: '1px solid var(--btn-elevated-border, transparent)',
        boxShadow: 'var(--btn-elevated-shadow)',
      };
      btnBase['.btn-elevated']['&::before'] = {
        content: '""',
        position: 'absolute',
        inset: '0',
        borderRadius: 'inherit',
        pointerEvents: 'none',
        zIndex: '1',
        boxShadow: 'var(--btn-top-highlight-light)',
      };
      btnBase['.btn-elevated:disabled'] = {
        boxShadow: 'none !important',
        transform: 'none !important',
      };
      btnHover['.btn-elevated:hover'] = {
        backgroundImage: 'var(--btn-elevated-hover-bg, linear-gradient(to bottom, var(--btn-elevated-from), var(--btn-elevated-to)))',
        borderColor: 'var(--btn-elevated-hover-border, var(--btn-elevated-border, transparent))',
        boxShadow: 'var(--btn-elevated-shadow-hover)',
      };
      btnHover['.btn-elevated:hover::before'] = { boxShadow: 'none' };
      btnActive['.btn-elevated:active'] = {
        boxShadow: 'var(--btn-shadow-active)',
        opacity: '0.96',
      };
      darkOverrides['.dark .btn-elevated'] = {
        backgroundImage: 'linear-gradient(to bottom, var(--btn-elevated-from), var(--btn-elevated-to))',
        borderColor: 'var(--btn-elevated-border, transparent)',
        color: 'var(--btn-elevated-label)',
        boxShadow: 'var(--btn-elevated-shadow-dark)',
      };
      darkOverrides['.dark .btn-elevated:disabled'] = {
        boxShadow: 'none !important',
        transform: 'none !important',
      };
      darkOverrides['.dark .btn-elevated::before'] = { boxShadow: 'var(--btn-top-highlight-dark)' };
      darkOverrides['.dark .btn-elevated:hover'] = {
        backgroundImage: 'var(--btn-elevated-hover-bg, linear-gradient(to bottom, var(--btn-elevated-from), var(--btn-elevated-to)))',
        borderColor: 'var(--btn-elevated-hover-border, var(--btn-elevated-border, transparent))',
        boxShadow: 'var(--btn-elevated-shadow-dark-hover)',
      };
      darkOverrides['.dark .btn-elevated:hover::before'] = { boxShadow: 'none' };
      darkOverrides['.dark .btn-elevated:active'] = {
        boxShadow: 'var(--btn-shadow-dark-active)',
      };

      /* Loading variant */
      btnBase['.btn-loading'] = {
        position: 'relative',
        isolation: 'isolate',
        overflow: 'hidden',
        backgroundImage: 'linear-gradient(to bottom, var(--btn-loading-from), var(--btn-loading-to))',
        color: 'var(--btn-loading-label)',
        border: '1px solid var(--btn-loading-border, transparent)',
        boxShadow: 'var(--btn-shadow)',
        pointerEvents: 'none',
      };
      btnBase['.btn-loading']['&::before'] = {
        content: '""',
        position: 'absolute',
        inset: '0',
        borderRadius: 'inherit',
        pointerEvents: 'none',
        zIndex: '1',
        boxShadow: 'var(--btn-top-highlight-light)',
      };
      darkOverrides['.dark .btn-loading'] = {
        backgroundImage: 'linear-gradient(to bottom, var(--btn-loading-from), var(--btn-loading-to))',
        borderColor: 'var(--btn-loading-border, transparent)',
        color: 'var(--btn-loading-label)',
        boxShadow: 'var(--btn-shadow-dark)',
      };
      darkOverrides['.dark .btn-loading::before'] = {
        boxShadow: 'var(--btn-top-highlight-dark)',
      };

      /* Ghost — transparent, zero layout shift with 1px transparent border */
      btnBase['.btn-ghost'] = {
        background: 'none',
        color: 'var(--btn-ghost-label)',
        border: '1px solid transparent',
        boxShadow: 'none',
      };
      btnBase['.btn-ghost']['&::before'] = { display: 'none' };
      btnHover['.btn-ghost:hover'] = {
        background: 'var(--btn-ghost-hover-fill)',
        color: 'var(--btn-ghost-hover-label, var(--btn-ghost-label))',
        boxShadow: 'none',
      };
      btnActive['.btn-ghost:active'] = {
        background: 'var(--btn-ghost-active-fill)',
        boxShadow: 'none',
      };

      /* Outline — transparent with crisp fintech perimeter */
      btnBase['.btn-outline'] = {
        background: 'none',
        color: 'var(--btn-outline-label)',
        border: '1px solid var(--btn-outline-border)',
        boxShadow: 'none',
      };
      btnBase['.btn-outline']['&::before'] = { display: 'none' };
      btnHover['.btn-outline:hover'] = {
        background: 'var(--btn-outline-hover-bg)',
        borderColor: 'var(--btn-outline-hover-border)',
        color: 'var(--btn-outline-hover-label, var(--btn-outline-label))',
        boxShadow: 'none',
      };
      btnActive['.btn-outline:active'] = {
        opacity: '0.92',
        boxShadow: 'none',
      };

      /* Glass — authentic backdrop-filter frosted glassmorphism */
      btnBase['.btn-glass'] = {
        position: 'relative',
        isolation: 'isolate',
        overflow: 'hidden',
        backgroundImage: 'linear-gradient(to bottom, var(--btn-glass-from), var(--btn-glass-to))',
        color: 'var(--btn-glass-label)',
        border: '1px solid var(--btn-glass-border)',
        boxShadow: 'var(--btn-shadow)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
      };
      btnBase['.btn-glass']['&::before'] = {
        content: '""',
        position: 'absolute',
        inset: '0',
        borderRadius: 'inherit',
        pointerEvents: 'none',
        zIndex: '1',
        boxShadow: 'var(--btn-top-highlight-light)',
      };
      btnHover['.btn-glass:hover'] = {
        backgroundImage: 'var(--btn-glass-hover-bg)',
        borderColor: 'var(--btn-glass-hover-border)',
        boxShadow: 'var(--btn-shadow-hover)',
      };
      btnHover['.btn-glass:hover::before'] = { boxShadow: 'none' };
      btnActive['.btn-glass:active'] = {
        boxShadow: 'var(--btn-shadow-active)',
        opacity: '0.94',
      };
      darkOverrides['.dark .btn-glass'] = {
        backgroundImage: 'linear-gradient(to bottom, var(--btn-glass-from), var(--btn-glass-to))',
        borderColor: 'var(--btn-glass-border)',
        color: 'var(--btn-glass-label)',
        boxShadow: 'var(--btn-shadow-dark)',
      };
      darkOverrides['.dark .btn-glass::before'] = {
        boxShadow: 'var(--btn-top-highlight-dark)',
      };
      darkOverrides['.dark .btn-glass:hover'] = {
        backgroundImage: 'var(--btn-glass-hover-bg)',
        borderColor: 'var(--btn-glass-hover-border)',
        boxShadow: 'var(--btn-shadow-dark-hover)',
      };
      darkOverrides['.dark .btn-glass:hover::before'] = { boxShadow: 'none' };

      /* Link — accessible hyperlink button */
      btnBase['.btn-link'] = {
        background: 'none',
        color: 'var(--btn-link-label)',
        border: 'none',
        boxShadow: 'none',
      };
      btnBase['.btn-link']['&::before'] = { display: 'none' };
      btnHover['.btn-link:hover'] = {
        color: 'var(--btn-link-hover-label, var(--btn-link-label))',
        textDecoration: 'underline',
        textUnderlineOffset: '3px',
        boxShadow: 'none',
      };
      btnActive['.btn-link:active'] = {
        opacity: '0.85',
        boxShadow: 'none',
      };

      addUtilities({
        ...btnBase,
      }, ['responsive']);

      addUtilities({
        ...btnHover,
      }, ['responsive', 'hover']);

      addUtilities({
        ...btnActive,
      }, ['responsive', 'active']);

      addUtilities(darkOverrides, ['responsive']);
    },
  ],
}
