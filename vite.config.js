import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

// Static GitHub Pages project site (labalal.github.io/bulker-website/).
// Relative base so assets resolve under the /bulker-website/ sub-path
// and in local previews. Routing is hash-based: no server rewrites needed.
export default defineConfig({
  base: './',
  plugins: [svelte()],
});
