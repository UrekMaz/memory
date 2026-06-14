import express from 'express'
import multer from 'multer'
import fs from 'fs'
import Groq, { toFile } from 'groq-sdk'

const router = express.Router()

const storage = multer.diskStorage({
  destination: 'uploads/',
  filename: (req, file, cb) => {
    const ext = file.originalname.split('.').pop() || 'webm'
    cb(null, `${Date.now()}.${ext}`)
  },
})

const upload = multer({ storage })

router.post(
  '/generate-story',
  upload.single('audio'),
  async (req, res) => {
    try {
      console.log('GROQ KEY FOUND:', !!process.env.GROQ_API_KEY)

      const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })

      const { relation, mood, occasion, photoCount } = req.body

      console.log('Audio file:', req.file?.filename, req.file?.path)

      // toFile wraps the stream with a proper filename so Groq
      // detects the format correctly — this is the official fix
      const audioFile = await toFile(
        fs.createReadStream(req.file.path),
        req.file.filename  // e.g. "1718351980123.webm"
      )

      const transcript = await groq.audio.transcriptions.create({
        file: audioFile,
        model: 'whisper-large-v3',
      })

      console.log('Transcript:', transcript.text)

      const prompt = `
The user recorded a voice message about someone important.

Relationship: ${relation}
Mood: ${mood}
Occasion: ${occasion}

Transcript:
"${transcript.text}"

Generate exactly ${photoCount} emotional captions.

Requirements:
- One caption per photo
- Personal
- Emotional
- Written in first person
- 5-15 words each

Return ONLY JSON in this exact shape:
{
  "captions": []
}
`

      const completion = await groq.chat.completions.create({
        model: 'llama-3.3-70b-versatile',
        response_format: { type: 'json_object' },
        messages: [{ role: 'user', content: prompt }],
      })

      const result = JSON.parse(completion.choices[0].message.content)

      if (req.file && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path)
      }

      return res.json(result)
    } catch (err) {
      console.error(err)

      if (req.file && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path)
      }

      return res.status(500).json({ error: err.message })
    }
  }
)

export default router