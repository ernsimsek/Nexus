import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolve as resolvePath } from 'node:path';

export async function resolve(specifier, context, nextResolve) {
  if (specifier.startsWith('@/')) {
    const path = resolvePath(fileURLToPath(new URL('../src/', import.meta.url)), specifier.slice(2));
    return { url: pathToFileURL(`${path}.js`).href, shortCircuit: true };
  }
  return nextResolve(specifier, context);
}
