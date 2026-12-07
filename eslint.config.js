
export default [
    {
        files: ['**/*.js'],

        ignores: [
            'node_modules/**',
            'public/**',
            'coverage/**',
            'database/*.sqlite'
        ],

        languageOptions: {
            ecmaVersion: 'latest',
            sourceType: 'module',
            globals: {
                console: 'readonly',
                process: 'readonly',
                Buffer: 'readonly',
                fetch: 'readonly',
                URL: 'readonly',
                setTimeout: 'readonly',
                clearTimeout: 'readonly'
            }
        },

        rules: {
            'no-unused-vars': ['warn', { args: 'none' }],
            'no-undef': 'error',
            'no-constant-condition': 'error',
            'eqeqeq': 'error',
            'curly': 'error',
            'no-var': 'error',
            'prefer-const': 'error'
        }
    }
];
