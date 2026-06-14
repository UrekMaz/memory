import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import storyRouter from './routes/story.js'

dotenv.config()

console.log(
  'GROQ KEY:',
  process.env.GROQ_API_KEY
    ? 'FOUND'
    : 'MISSING'
)

const app = express()

app.use(cors())

app.use('/api', storyRouter)

const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})