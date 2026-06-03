export default function handler(req, res) {
  const clientId = process.env.GOOGLE_CLIENT_ID
  const redirectUri = process.env.GOOGLE_REDIRECT_URI

  if (!clientId || !redirectUri) {
    return res.status(500).json({ error: 'Missing GOOGLE_CLIENT_ID or GOOGLE_REDIRECT_URI env vars' })
  }

  const scope = 'https://www.googleapis.com/auth/calendar.events'
  const state = Buffer.from(JSON.stringify({ redirect: req.query.redirect || '/' })).toString('base64')

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope,
    access_type: 'offline',
    prompt: 'consent',
    state,
  })

  res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`)
}
