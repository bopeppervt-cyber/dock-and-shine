function parseCookies(header) {
  if (!header) return {}
  return Object.fromEntries(
    header.split(';').map(c => {
      const [k, ...v] = c.trim().split('=')
      return [k.trim(), decodeURIComponent(v.join('='))]
    })
  )
}

export default function handler(req, res) {
  const cookies = parseCookies(req.headers.cookie)
  const hasAccess = !!cookies.ds_access_token
  const expiry = parseInt(cookies.ds_token_expiry || '0')
  const expired = expiry < Date.now()
  const hasRefresh = !!cookies.ds_refresh_token

  res.json({
    authenticated: hasAccess && (!expired || hasRefresh),
    expiresAt: expiry,
    needsRefresh: expired && hasRefresh,
  })
}
