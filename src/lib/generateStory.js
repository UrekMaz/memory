export async function generateStory({
  audioBlob,
  relation,
  mood,
  occasion,
  photoCount,
}) {
  const formData = new FormData()

  formData.append(
    'audio',
    audioBlob,
    'memory.webm'
  )

  formData.append('relation', relation)
  formData.append('mood', mood)
  formData.append('occasion', occasion)
  formData.append('photoCount', photoCount)

  const res = await fetch(
    'http://localhost:5000/api/generate-story',
    {
      method: 'POST',
      body: formData,
    }
  )

  if (!res.ok) {
    throw new Error(
      'Failed to generate story'
    )
  }

  return await res.json()
}