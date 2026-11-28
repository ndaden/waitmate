import esbuild from 'esbuild';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

if (typeof globalThis.localStorage === 'undefined') {
  const store = new Map();
  globalThis.localStorage = {
    getItem: (key) => (store.has(String(key)) ? store.get(String(key)) : null),
    setItem: (key, value) => {
      store.set(String(key), String(value));
    },
    removeItem: (key) => {
      store.delete(String(key));
    },
    clear: () => {
      store.clear();
    },
    key: (index) => Array.from(store.keys())[index] ?? null,
    get length() {
      return store.size;
    },
  };
}

const EXTERNAL_PKGS = /^(react|react-dom|lucide-react)(\/.*)?$/;

export async function loadTsxModule(relativePath) {
  const absEntry = path.resolve(process.cwd(), relativePath);
  const stubTauriPlugin = {
    name: 'stub-tauri',
    setup(build) {
      build.onResolve({ filter: /^@tauri-apps\// }, (args) => ({
        path: args.path,
        namespace: 'tauri-stub',
      }));
      build.onLoad({ filter: /.*/, namespace: 'tauri-stub' }, () => ({
        contents:
          'export const invoke = async () => null; export const listen = async () => () => {}; export const openUrl = async () => {}; export default {};',
        loader: 'js',
      }));
      build.onResolve({ filter: /\.css$/ }, (args) => ({
        path: args.path,
        namespace: 'css-stub',
      }));
      build.onLoad({ filter: /.*/, namespace: 'css-stub' }, () => ({
        contents: 'export default {};',
        loader: 'js',
      }));
      build.onResolve({ filter: EXTERNAL_PKGS }, (args) => ({
        path: import.meta.resolve(args.path),
        external: true,
      }));
    },
  };

  const result = await esbuild.build({
    entryPoints: [absEntry],
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'node',
    jsx: 'automatic',
    plugins: [stubTauriPlugin],
  });

  const code = result.outputFiles[0].text;
  const dataUrl = `data:text/javascript;base64,${Buffer.from(code).toString('base64')}`;
  return import(dataUrl);
}

export function projectPath(rel) {
  return pathToFileURL(path.resolve(process.cwd(), rel));
}
