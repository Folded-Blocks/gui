import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	build: {
		assetsInlineLimit(filePath) {
			if (filePath.includes('lucide-static')) return false;
			if (filePath.includes('/src/lib/assets/')) return false;
		}
	},
	plugins: [
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},

			paths: { base: process.env.BASE_PATH ?? '' },
			adapter: adapter()
		})
	]
});
