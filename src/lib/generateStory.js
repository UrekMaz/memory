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

  const API_URL = import.meta.env.VITE_API_URL;

const res = await fetch(
  `${API_URL}/api/generate-story`,
  {
    method: "POST",
    body: formData,
  }
);

  if (!res.ok) {
    throw new Error(
      'Failed to generate story'
    )
  }

  return await res.json()
}