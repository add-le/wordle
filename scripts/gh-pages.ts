import chalk from "chalk";
import ghpages from "gh-pages";
import { rm } from "node:fs/promises";
import { version } from "../package.json";
import { stage } from "./stage.ts";

const EXIT_SUCCESS = 0;
const EXIT_FAILURE = 1;

const staged = await stage();
let exitCode = EXIT_SUCCESS;

try {
  await ghpages.publish(staged.dir, {
    message: `Deployed to GitHub Pages [${version}]`,
    nojekyll: true,
    dotfiles: true,
  });
  console.log(
    ` ${chalk.green("✓")} Successfully deployed to GitHub Pages (cache ${staged.version})`
  );
} catch (error) {
  console.error(` ${chalk.red("✗")} Error deploying to GitHub Pages:`, error);
  exitCode = EXIT_FAILURE;
} finally {
  await rm(staged.dir, { recursive: true, force: true });
}

process.exit(exitCode);
