import type { APIRoute } from 'astro'

export const POST: APIRoute = async ({ request }) => {
  const origin = request.headers.get('origin')
  const expected = new URL(import.meta.env.PUBLIC_SITE_URL || 'http://127.0.0.1:4321').origin

  if (origin !== expected)
    return Response.json({ message: 'Недопустимый источник запроса' }, { status: 403 })
  const key = import.meta.env.FRONTEND_API_KEY

  if (!key)
    return Response.json({ message: 'Сервис отправки не настроен' }, { status: 503 })
  try {
    const response = await fetch(new URL('/api/v1/leads', import.meta.env.BACKEND_URL || 'http://127.0.0.1:8000'), {
      method: 'POST',
      headers: { 'X-Frontend-Key': key, 'Accept': 'application/json' },
      body: await request.formData(),
      signal: AbortSignal.timeout(15000),
    })

    return new Response(await response.text(), {
      status: response.status,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
    })
  }
  catch { return Response.json({ message: 'Сервис временно недоступен. Повторите отправку позже.' }, { status: 503 }) }
}
