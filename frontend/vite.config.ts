import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
	plugins: [react(), tailwindcss()],
	server: {
		proxy: {
			'/_allauth': 'http://localhost:8000',
			'/api': 'http://localhost:8000',
			'/media': 'http://localhost:8000',
		},
	},
})
