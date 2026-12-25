import { defineConfig } from "vite";

// relative paths, so the built site works at any address:
// a domain of its own, or a folder such as github.io/the-designing-mark/
export default defineConfig({ base: "./" });
