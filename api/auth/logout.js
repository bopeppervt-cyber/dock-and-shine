export default function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end()

  const secure = process.env.VERCEL_ENV ? '; Secure' : ''
  res.setHeader('Set-Cookie', [
    `ds_access_token=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`,
    `ds_refresh_token=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`,
    `ds_token_expiry=; Path=/; SameSite=Lax; Max-Age=0${secure}`,
  ])
  res.json({ success: true })
}
