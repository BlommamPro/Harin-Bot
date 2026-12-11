const BASE_URL = 'https://discolisting.com/api/v1';

export async function postBotStats(serverCount, options = {}) {
  const apiKey = process.env.DISCOLISTING_API_KEY;
  if (!apiKey) {
    console.warn('[DiscoListing] Falta DISCOLISTING_API_KEY en .env');
    return null;
  }

  try {
    const res = await fetch(`${BASE_URL}/stats`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ serverCount, ...options }),
    });

    if (!res.ok) {
      const body = await res.text();
      throw new Error(`POST /stats → ${res.status}: ${body}`);
    }

    return await res.json();
  } catch (error) {
    console.error('[DiscoListing] Error publicando stats:', error.message);
    return null;
  }
}