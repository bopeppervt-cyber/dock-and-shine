export default async function handler(req, res) {
  const { code, error } = req.query

  if (error) {
    return res.redirect(`/?calendar=error&reason=${encodeURIComponent(error)}`)
  }
  if (!code) {
    return res.status(400).json({ error: 'No authorization code received' })
  }

  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID,
        client_secret: process.env.GOOGLE_CLIENT_SECRET,
        redirect_uri: process.env.GOOGLE_REDIRECT_URI,
        grant_type: 'authorization_code',
      }),
    })

    const tokens = await tokenRes.json()

    if (tokens.error) {
      console.error('Token exchange error:', tokens)
      return res.redirect(`/?calendar=error&reason=${encodeURIComponent(tokens.error_description || tokens.error)}`)
    }

    const expiry = Date.now() + tokens.expires_in * 1000
    // Secure flag only on Vercel (HTTPS). Omit locally so cookies work over HTTP.
    const secure = process.env.VERCEL_ENV ? '; Secure' : ''
    const base = `Path=/; HttpOnly; SameSite=Lax; Max-Age=31536000${secure}`

    res.setHeader('Set-Cookie', [
      `ds_access_token=${tokens.access_token}; ${base}`,
      `ds_refresh_token=${tokens.refresh_token || ''}; ${base}`,
      `ds_token_expiry=${expiry}; Path=/; SameSite=Lax; Max-Age=31536000${secure}`,
    ])

    res.redirect('/?calendar=connected')
  } catch (err) {
    console.error('OAuth callback error:', err)
    res.redirect('/?calendar=error&reason=server_error')
  }
}
