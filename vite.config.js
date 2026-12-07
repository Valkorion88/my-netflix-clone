import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import moviesHandler from './api/movies.js'

function localMoviesApi() {
  return {
    name: 'local-movies-api',
    configureServer(server) {
      const { TMDB_READ_ACCESS_TOKEN: token } = loadEnv(server.config.mode, process.cwd(), '')
      if (token) {
        process.env.TMDB_READ_ACCESS_TOKEN = token
      }

      server.middlewares.use('/api/movies', async (req, res, next) => {
        const apiResponse = {
          statusCode: 200,
          status(code) {
            this.statusCode = code
            return this
          },
          json(body) {
            res.statusCode = this.statusCode
            res.setHeader('Content-Type', 'application/json; charset=utf-8')
            res.end(JSON.stringify(body))
            return this
          },
        }

        try {
          await moviesHandler(req, apiResponse)
        } catch (error) {
          next(error)
        }
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), localMoviesApi()],
})
