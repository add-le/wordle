import { createHash } from "node:crypto";
import { cp, mkdtemp, readdir, readFile, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const SOURCE = join(import.meta.dirname, "..", "src");
const PLACEHOLDER = 'const CACHE_VERSION = "dev";';

/** Hash of every file in `dir` (paths and contents), so any change gives a new version. */
async function hashFiles(dir: string): Promise<string> {
  const hash = createHash("sha256");
  const paths = (await readdir(dir, { recursive: true })).sort();
  for (const path of paths) {
    const file = join(dir, path);
    if ((await stat(file)).isFile()) {
      hash.update(path.split("\\").join("/") + "\0");
      hash.update(await readFile(file));
      hash.update("\0");
    }
  }
  return hash.digest("hex").slice(0, 12);
}

/**
 * Copies `src` to a temporary folder and writes the content hash into the
 * service worker's cache version. Returns the folder to publish.
 */
export async function stage(): Promise<{ dir: string; version: string }> {
  const version = await hashFiles(SOURCE);
  const dir = await mkdtemp(join(tmpdir(), "wordle-"));
  await cp(SOURCE, dir, { recursive: true });

  const swPath = join(dir, "sw.js");
  const sw = await readFile(swPath, "utf8");
  if (!sw.includes(PLACEHOLDER)) {
    throw new Error(`src/sw.js must contain: ${PLACEHOLDER}`);
  }
  await writeFile(
    swPath,
    sw.replace(PLACEHOLDER, `const CACHE_VERSION = "${version}";`)
  );

  return { dir, version };
}
