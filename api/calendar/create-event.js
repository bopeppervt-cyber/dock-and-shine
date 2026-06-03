function parseCookies(header) {
  if (!header) return {}
  return Object.fromEntries(
    header.split(';').map(c => {
      const [k, ...v] = c.trim().split('=')
      return [k.trim(), decodeURIComponent(v.join('='))]
    })
  )
}

async function getAccessToken(cookies, res) {
  const { ds_access_token: access, ds_refresh_token: refresh, ds_token_expiry: expiry } = cookies

  if (!access) return null

  // Still valid (with 60s buffer)
  if (parseInt(expiry || '0') > Date.now() + 60_000) return access

  // Try refresh
  if (!refresh) return null

  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      refresh_token: refresh,
      grant_type: 'refresh_token',
    }),
  })
  const tokens = await tokenRes.json()
  if (tokens.error) return null

  const newExpiry = Date.now() + tokens.expires_in * 1000
  const secure = process.env.VERCEL_ENV ? '; Secure' : ''
  res.setHeader('Set-Cookie', [
    `ds_access_token=${tokens.access_token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=31536000${secure}`,
    `ds_token_expiry=${newExpiry}; Path=/; SameSite=Lax; Max-Age=31536000${secure}`,
  ])
  return tokens.access_token
}

function calcEndTime(date, time, durationMins) {
  const [h, m] = time.split(':').map(Number)
  const totalMins = h * 60 + m + durationMins
  const endH = String(Math.floor(totalMins / 60) % 24).padStart(2, '0')
  const endM = String(totalMins % 60).padStart(2, '0')
  // Handle midnight rollover
  if (Math.floor(totalMins / 60) >= 24) {
    const d = new Date(date + 'T12:00:00Z')
    d.setUTCDate(d.getUTCDate() + 1)
    return { date: d.toISOString().split('T')[0], time: `${endH}:${endM}` }
  }
  return { date, time: `${endH}:${endM}` }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end()

  const cookies = parseCookies(req.headers.cookie)
  const accessToken = await getAccessToken(cookies, res)

  if (!accessToken) {
    return res.status(401).json({ error: 'Not authenticated', needsAuth: true })
  }

  const { title, date, time, duration = 120, location = '', description = '' } = req.body || {}

  if (!title || !date || !time) {
    return res.status(400).json({ error: 'title, date, and time are required' })
  }

  const tz = process.env.GOOGLE_CALENDAR_TIMEZONE || 'America/New_York'
  const end = calcEndTime(date, time, parseInt(duration))

  const event = {
    summary: title,
    location,
    description,
    start: { dateTime: `${date}T${time}:00`, timeZone: tz },
    end:   { dateTime: `${end.date}T${end.time}:00`, timeZone: tz },
    colorId: '1',
  }

  try {
    const calRes = await fetch(
      'https://www.googleapis.com/calendar/v3/calendars/primary/events',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(event),
      }
    )

    const data = await calRes.json()

    if (!calRes.ok) {
      console.error('Calendar API error:', data)
      return res.status(calRes.status).json({ error: data.error?.message || 'Calendar API error' })
    }

    res.json({ success: true, eventId: data.id, eventLink: data.htmlLink })
  } catch (err) {
    console.error('create-event error:', err)
    res.status(500).json({ error: 'Failed to create calendar event' })
  }
}
