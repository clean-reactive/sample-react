import { readFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { Plugin } from "vite";

const SUFFIX = "?isolated";
const runtime = join(dirname(fileURLToPath(import.meta.url)), "runtime.ts");
const isolateFile = /\/([\w-]+)\.isolate\.tsx$/;
// Value imports from relative modules: `import { a, b as c } from "./x"` / `import D from "./x"`.
const relativeImport = /^import\s+(?!type\s)([\w$]+|\{[^}]*\})\s+from\s+(["'])(\.[^"']+)\2;?/gm;

const cleanId = (id: string) => id.split("?")[0];

/**
 * Rewrites a module so that each imported binding is replaced by a stand-in
 * (`isolated(name, real)`), resolved per render from the nearest <Isolate>.
 */
const isolate = (code: string) => {
  const standIns: string[] = [];
  const rewritten = code.replace(
    relativeImport,
    (_, clause: string, quote: string, source: string) => {
      const alias = (local: string) => {
        standIns.push(`const ${local} = __isolated(${JSON.stringify(local)}, __real_${local});`);
        return `__real_${local}`;
      };
      const specifiers = clause.startsWith("{")
        ? `{ ${clause
            .slice(1, -1)
            .split(",")
            .map((part) => part.trim())
            .filter(Boolean)
            .map((part) => {
              if (part.startsWith("type ")) return part;
              const [imported, local = imported] = part.split(/\s+as\s+/);
              return `${imported} as ${alias(local)}`;
            })
            .join(", ")} }`
        : alias(clause);
      return `import ${specifiers} from ${quote}${source}${quote};`;
    },
  );
  return [
    `import { isolated as __isolated } from ${JSON.stringify(runtime)};`,
    rewritten,
    ...standIns,
  ].join("\n");
};

/**
 * Storybook-only Vite plugin. Inside `X.isolate.tsx`, an import that resolves to
 * a component module named `X.tsx` (e.g. `../X` from a `stories/` folder)
 * resolves to an isolated copy of it, whose imported
 * hooks and components are taken from the nearest <Isolate mocks>. The real
 * module and all its other importers are unchanged.
 */
export const isolatePlugin = (): Plugin => ({
  name: "storybook:isolate",
  enforce: "pre",
  async resolveId(source, importer, options) {
    if (!importer || source.endsWith(SUFFIX)) return null;
    const match = cleanId(importer).match(isolateFile);
    if (!match) return null;
    const resolved = await this.resolve(source, importer, { ...options, skipSelf: true });
    if (!resolved || resolved.external) return null;
    const target = cleanId(resolved.id);
    return basename(target) === `${match[1]}.tsx` ? target + SUFFIX : null;
  },
  load(id) {
    if (!id.endsWith(SUFFIX)) return null;
    const real = cleanId(id);
    this.addWatchFile(real);
    return isolate(readFileSync(real, "utf8"));
  },
});
