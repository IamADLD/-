import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';

export default [
    {
        ignores: ['node_modules/**', 'vendor/**', 'public/build/**', 'storage/**'],
    },
    {
        files: ['resources/js/**/*.{js,jsx}'],
        languageOptions: {
            ecmaVersion: 'latest',
            sourceType: 'module',
            parserOptions: { ecmaFeatures: { jsx: true } },
            globals: {
                window: 'readonly',
                document: 'readonly',
                navigator: 'readonly',
                localStorage: 'readonly',
                fetch: 'readonly',
                FormData: 'readonly',
                setTimeout: 'readonly',
                Notification: 'readonly',
                Audio: 'readonly',
                URLSearchParams: 'readonly',
                Blob: 'readonly',
                console: 'readonly',
            },
        },
        plugins: {
            'react-hooks': reactHooks,
        },
        rules: {
            ...js.configs.recommended.rules,
            ...reactHooks.configs.recommended.rules,
            'no-unused-vars': 'off',
            'no-console': 'off',
        },
    },
];
