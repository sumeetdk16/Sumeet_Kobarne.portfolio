// Vercel serverless function: last-year GitHub contribution calendar for the portfolio.
// Primary source is GitHub's own contributions fragment (parsed server-side, so no CORS issue);
// falls back to the jogruber API. Normalized to { total, contributions: [{ date, count, level }] }.
const USER = 'sumeetdk16';

async function fromGitHub() {
  const r = await fetch(`https://github.com/users/${USER}/contributions`, {
    headers: { 'User-Agent': 'portfolio-activity', Accept: 'text/html' },
  });
  if (!r.ok) throw new Error('github ' + r.status);
  const html = await r.text();

  // <td ... data-date="YYYY-MM-DD" id="contribution-day-component-x-y" data-level="n" ...>
  const days = new Map();
  for (const m of html.matchAll(/<td\b[^>]*ContributionCalendar-day[^>]*>/g)) {
    const tag = m[0];
    const date = (tag.match(/data-date="([^"]+)"/) || [])[1];
    const id = (tag.match(/\bid="([^"]+)"/) || [])[1];
    const level = Number((tag.match(/data-level="(\d)"/) || [])[1] || 0);
    if (date && id) days.set(id, { date, count: 0, level });
  }
  // <tool-tip for="contribution-day-component-x-y">3 contributions on …</tool-tip>
  for (const m of html.matchAll(/<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>\s*([\d,]+) contributions? on/g)) {
    const d = days.get(m[1]);
    if (d) d.count = Number(m[2].replace(/,/g, ''));
  }
  const contributions = [...days.values()].sort((a, b) => (a.date < b.date ? -1 : 1));
  if (contributions.length < 300) throw new Error('github parse failed');
  return { total: contributions.reduce((a, c) => a + c.count, 0), contributions };
}

async function fromJogruber() {
  const r = await fetch(`https://github-contributions-api.jogruber.de/v4/${USER}?y=last`);
  if (!r.ok) throw new Error('jogruber ' + r.status);
  const d = await r.json();
  if (!Array.isArray(d.contributions) || !d.contributions.length) throw new Error('jogruber empty');
  return { total: d.total ? Object.values(d.total)[0] : null, contributions: d.contributions };
}

module.exports = async (req, res) => {
  for (const src of [fromGitHub, fromJogruber]) {
    try {
      const data = await src();
      res.setHeader('Cache-Control', 's-maxage=21600, stale-while-revalidate=86400');
      return res.status(200).json(data);
    } catch (e) { /* try next source */ }
  }
  res.status(502).json({ error: 'GitHub activity unavailable' });
};
