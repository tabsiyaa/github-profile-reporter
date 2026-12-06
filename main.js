class GitHubUserNotFoundError extends Error {
 constructor(username) { super(`GitHub user not found: ${username}`); this.name = 'GitHubUserNotFoundError'; }
}
class GitHubReporter {
 constructor(username) { this.username = username; }
 async getReport() {
  const base = `https://api.github.com/users/${encodeURIComponent(this.username)}`;
  const options = {headers:{'User-Agent':'BeXpert-GitHub-Profile-Reporter','Accept':'application/vnd.github+json'}};
  const [profileResponse, reposResponse] = await Promise.all([
   fetch(base, options), fetch(`${base}/repos?per_page=10&sort=updated`, options)
  ]);
  for (const response of [profileResponse,reposResponse]) {
   if (!response.ok) {
    if ((response.status === 403 || response.status === 429) && response.headers.get('x-ratelimit-remaining') === '0') throw new Error('GitHub rate limit reached. Try again later.');
    if (response.status === 429 || (response.status === 403 && response.headers.get('retry-after'))) throw new Error('GitHub rate limit reached. Try again later.');
    if (response.status === 404) throw new GitHubUserNotFoundError(this.username);
    throw new Error(`GitHub request failed (HTTP ${response.status}).`);
   }
  }
  const profile = await profileResponse.json();
  const rawRepos = await reposResponse.json();
  const repositories = rawRepos.map(repo => ({name:repo.name, language:repo.language || 'No language listed', stars:repo.stargazers_count}));
  const totalStars = repositories.reduce((sum,repo) => sum + repo.stars,0);
  const mostStarred = repositories.reduce((best,repo) => !best || repo.stars > best.stars ? repo : best,null);
  return {login:profile.login,name:profile.name || profile.login,bio:profile.bio || 'No bio provided',followers:profile.followers,publicRepos:profile.public_repos,repositories,shown:repositories.length,totalStars,mostStarred:mostStarred?.name || 'None'};
 }
 formatReport(report) {
  let text = `=== GITHUB PROFILE REPORTER ===\nUsername: ${report.login}\nName: ${report.name}\nBio: ${report.bio}\nFollowers: ${report.followers}\nPublic repositories on GitHub: ${report.publicRepos}\nRepositories shown: ${report.shown}\n\nRECENTLY UPDATED REPOSITORIES\n`;
  report.repositories.forEach((repo,index) => { text += `${index+1}. ${repo.name} | ${repo.language} | ${repo.stars} stars\n`; });
  return text + `\nTotal stars in shown repositories: ${report.totalStars}\nMost starred shown repository: ${report.mostStarred}`;
 }
}
async function run() {
 const reporters = [new GitHubReporter('octocat'),new GitHubReporter('torvalds')];
 for (const reporter of reporters) {
  console.log(`\nStarting report for ${reporter.username}...`);
  try { const report = await reporter.getReport(); console.log(reporter.formatReport(report)); }
  catch (error) {
   if (error instanceof GitHubUserNotFoundError) console.log(error.message);
   else if (error instanceof TypeError) console.log('Could not reach GitHub. Check your connection.');
   else console.log(error.message || 'Unexpected report error.');
  } finally { console.log('Report attempt finished.'); }
 }
}
run();
