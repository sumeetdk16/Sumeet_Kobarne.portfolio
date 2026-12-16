// Vercel serverless function: last-year GitHub contribution calendar for the portfolio.
// Tries two public sources and normalizes to { total, contributions: [{ date, count, level }] }.
const USER = 'sumeetdk16';

async function fromJogruber() {
  const r = await fetch(`https://github-contributions-api.jogruber.de/v4/${USER}?y=last`);
  if (!r.ok) throw new Error('jogruber ' + r.status);
  const d = await r.json();
  if (!Array.isArray(d.contributions) || !d.contributions.length) throw new Error('jogruber empty');
  return { total: d.total ? Object.values(d.total)[0] : null, contributions: d.contributions };
}

async function fromVercelApp() {
  const r = await fetch(`https://github-contributions.vercel.app/api/v1/${USER}`);
  if (!r.ok) throw new Error('vercel-app ' + r.status);
  const d = await r.json();
  const today = new Date();
  const end = today.toISOString().slice(0, 10);
  const startDate = new Date(today);
  startDate.setDate(startDate.getDate() - 364);
  const start = startDate.toISOString().slice(0, 10);
  const contributions = (d.contributions || [])
    .filter((c) => c.date >= start && c.date <= end)
    .map((c) => ({ date: c.date, count: c.count, level: Number(c.intensity) || 0 }))
    .sort((a, b) => (a.date < b.date ? -1 : 1));
  if (!contributions.length) throw new Error('vercel-app empty');
  return { total: contributions.reduce((a, c) => a + c.count, 0), contributions };
}

module.exports = async (req, res) => {
  for (const src of [fromJogruber, fromVercelApp]) {
    try {
      const data = await src();
      res.setHeader('Cache-Control', 's-maxage=21600, stale-while-revalidate=86400');
      return res.status(200).json(data);
    } catch (e) { /* try next source */ }
  }
  res.status(502).json({ error: 'GitHub activity unavailable' });
};
