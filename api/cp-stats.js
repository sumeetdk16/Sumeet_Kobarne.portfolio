// Vercel serverless function: live competitive-programming stats (LeetCode + CodeChef).
// Each source is optional — whatever loads is returned; the page keeps its built-in numbers otherwise.
const LC_USER = 'sumeetdk';
const CC_USER = 'sumeetdk';

async function leetcode() {
  const query = `query($u:String!){matchedUser(username:$u){submitStatsGlobal{acSubmissionNum{difficulty count}} userCalendar{streak totalActiveDays}}}`;
  const r = await fetch('https://leetcode.com/graphql', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Referer: 'https://leetcode.com' },
    body: JSON.stringify({ query, variables: { u: LC_USER } }),
  });
  if (!r.ok) throw new Error('leetcode ' + r.status);
  const u = (await r.json()).data.matchedUser;
  const by = Object.fromEntries(u.submitStatsGlobal.acSubmissionNum.map((x) => [x.difficulty.toLowerCase(), x.count]));
  return { solved: by.all, easy: by.easy, medium: by.medium, hard: by.hard, activeDays: u.userCalendar.totalActiveDays, maxStreak: u.userCalendar.streak };
}

async function codechef() {
  const r = await fetch(`https://www.codechef.com/users/${CC_USER}`, { headers: { 'User-Agent': 'Mozilla/5.0 (portfolio stats)' } });
  if (!r.ok) throw new Error('codechef ' + r.status);
  const html = await r.text();
  const num = (re) => { const m = html.match(re); return m ? Number(m[1]) : null; };
  const starBlock = (html.match(/class="rating-star">([\s\S]*?)<\/div>/) || [])[1] || '';
  const out = {
    rating: num(/class="rating-number">\s*(\d+)/),
    highest: num(/Highest Rating (\d+)/),
    stars: (starBlock.match(/&#9733;/g) || []).length || null,
    contests: num(/Contests \((\d+)\)/),
    solved: num(/Total Problems Solved:\s*(\d+)/),
  };
  if (!out.rating) throw new Error('codechef parse');
  return out;
}

module.exports = async (req, res) => {
  const [lc, cc] = await Promise.allSettled([leetcode(), codechef()]);
  const body = { leetcode: lc.status === 'fulfilled' ? lc.value : null, codechef: cc.status === 'fulfilled' ? cc.value : null };
  if (!body.leetcode && !body.codechef) return res.status(502).json({ error: 'stats unavailable' });
  res.setHeader('Cache-Control', 's-maxage=21600, stale-while-revalidate=86400');
  res.status(200).json(body);
};
