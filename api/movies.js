const allowedCategories = new Set([
  'top_rated',
  'popular',
  'upcoming',
  'now_playing',
]);

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const url = new URL(req.url, 'http://localhost');
  const category = url.searchParams.get('category') || 'now_playing';

  if (!allowedCategories.has(category)) {
    return res.status(400).json({ error: 'Invalid movie category' });
  }

  const token = process.env.TMDB_READ_ACCESS_TOKEN;
  if (!token) {
    console.error('TMDB_READ_ACCESS_TOKEN is not configured');
    return res.status(500).json({ error: 'Movie service is not configured' });
  }

  try {
    const response = await fetch(
      `https://api.themoviedb.org/3/movie/${category}?language=en-US&page=1`,
      {
        headers: {
          accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!response.ok) {
      console.error(`TMDB request failed with status ${response.status}`);
      return res.status(502).json({ error: 'Unable to load movies' });
    }

    const data = await response.json();
    if (!Array.isArray(data.results)) {
      console.error('TMDB response did not include movie results');
      return res.status(502).json({ error: 'Unable to load movies' });
    }

    return res.status(200).json({ results: data.results });
  } catch (error) {
    console.error('TMDB request failed:', error);
    return res.status(502).json({ error: 'Unable to load movies' });
  }
}
