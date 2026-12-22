module.exports = {
    testEnvironment: 'jsdom',
    roots: ['<rootDir>/test'],
    transform: {
        /* Babel options stay here: a babel.config.js would also be picked up by the production
           rollup build, which transpiles with its own presets. */
        '^.+\\.ts$': [
            'babel-jest',
            {
                configFile: false,
                babelrc: false,
                presets: [
                    ['@babel/preset-env', { targets: { node: 'current' } }],
                    '@babel/preset-typescript',
                ],
            },
        ],
    },
    // Same aliases as rollup.config.mjs
    moduleNameMapper: {
        '^(components|stores|types)(/.*)?$': '<rootDir>/src/$1$2',
    },
};
