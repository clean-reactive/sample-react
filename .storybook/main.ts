import { resolve } from "node:path";
import type { StorybookConfig } from "@storybook/react-vite";
import { mergeConfig } from "vite";
import { isolatePlugin } from "./isolate/plugin.ts";

// Scoped runs: STORIES=path/to/A.stories.tsx,path/to/B.stories.tsx npm run storybook
const stories = process.env.STORIES
  ? process.env.STORIES.split(",").map((path) => resolve(path.trim()))
  : ["../src/**/*.stories.@(ts|tsx)"];

const config: StorybookConfig = {
  stories,
  framework: "@storybook/react-vite",
  viteFinal: (viteConfig) => mergeConfig(viteConfig, { plugins: [isolatePlugin()] }),
};

export default config;
