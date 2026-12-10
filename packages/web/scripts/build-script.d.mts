/** The script-tag build's bytes: what `dist/script.js` holds. */
export function buildScript(): Promise<Uint8Array>;

/** What an app's bundler makes of the package for `init` and `track`, minified. */
export function buildAppBundle(): Promise<Uint8Array>;
