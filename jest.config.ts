module.exports = {
    preset: 'ts-jest',
    testEnvironment: 'node',
    roots: ['./src/'],
    transform: {
        '^.+\\.tsx?$': 'ts-jest'
    },
    // src imports carry .js extensions so the ESM build is valid Node ESM;
    // jest's resolver needs them mapped back onto the .ts sources.
    moduleNameMapper: {
        '^(\\.{1,2}/.*)\\.js$': '$1'
    },
    testRegex: '(/__tests__/.*|(\\.|/)(test|spec))\\.tsx?$',
    moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json', 'node'],
};