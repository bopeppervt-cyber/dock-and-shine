function parseCookies(header) {
  if (!header) return {}
  return Object.fromEntries(
    header.split(';').map(c => {
      const [k, ...v] = c.trim().split('=')
      return [k.trim(), decodeURIComponent(v.join('='))]
    })
  )
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end()

  const cookies = parseCookies(req.headers.cookie)
  const refreshToken = cookies.ds_refresh_token

  if (!refreshToken) {
    return res.status(401).json({ error: 'No refresh token' })
  }

  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: process.env.GOOGLE_CLIENT_ID,
        client_secret: process.env.GOOGLE_CLIENT_SECRET,
        refresh_token: refreshToken,
        grant_type: 'refresh_token',
      }),
    })

    const tokens = await tokenRes.json()

    if (tokens.error) {
      return res.status(401).json({ error: tokens.error_description || tokens.error })
    }

    const expiry = Date.now() + tokens.expires_in * 1000
    const secure = process.env.VERCEL_ENV ? '; Secure' : ''

    res.setHeader('Set-Cookie', [
      `ds_access_token=${tokens.access_token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=31536000${secure}`,
      `ds_token_expiry=${expiry}; Path=/; SameSite=Lax; Max-Age=31536000${secure}`,
    ])

    res.json({ success: true, expiresAt: expiry })
  } catch (err) {
    console.error('Token refresh error:', err)
    res.status(500).json({ error: 'Failed to refresh token' })
  }
}
