// What scripts/pre-push.mjs runs: what CI does. The WordPress plugin's tests
// start a WordPress for each file, and take about four minutes.
const setup = [{ name: "packages build", run: "pnpm build:packages" }];

const lanes = [
    [
        { name: "script tests", run: 'node --test "scripts/*.test.mjs"' },
        {
            name: "package tests",
            run: 'pnpm -r --no-bail --filter "./packages/*" --if-present test',
        },
    ],
    [{ name: "plugin tests", run: 'pnpm -r --no-bail --filter "./plugins/*" --if-present test' }],
    [
        // Before the typecheck: Plasmo writes its type declarations as it builds.
        {
            name: "examples and template build",
            run: 'pnpm -r --filter "./examples/*" --filter "./templates/*" --if-present build',
        },
        { name: "typecheck", run: "pnpm typecheck" },
        { name: "manifests", run: "pnpm check" },
        { name: "lint", run: "pnpm lint" },
    ],
];

export default { setup, lanes };
