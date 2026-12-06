# GitHub Profile Reporter

## About the Project
A console application that fetches public GitHub profiles and up to ten recently updated repositories per developer. It uses GET `/users/USERNAME` and `/users/USERNAME/repos?per_page=10&sort=updated` on `https://api.github.com`.

## Features
- Reports on two public users in order.
- Lists repositories, languages and stars, and summarizes stars among fetched repositories only.
- Handles missing fields, empty repository lists, missing users, rate limits and network failures.

## Technologies Used
JavaScript, Node.js 22 or later, GitHub REST API and built-in fetch. No external packages or tokens.

## Week 2 Concepts Demonstrated
`fetch()` returns a pending promise while a request is in progress. It becomes fulfilled when an HTTP response arrives, even for a 404, or rejected if the request cannot complete. The starting message is printed before waiting for the response. Await suspends the async function without a blocking loop, allowing the runtime to handle other work.

`getReport()` uses async/await and Promise.all to start independent requests together. Promise.all preserves input order in its result array regardless of completion order. Both HTTP responses are checked with response.ok before parsing their bodies. Errors are thrown and handled by try/catch/finally in run(). The custom GitHubUserNotFoundError identifies a missing user. Finally prints the completion message on success or failure.

The GitHubReporter constructor stores a username on each instance. Instances have class methods; ordinary API response data and report objects do not have those methods. Array callbacks in map, reduce and forEach run synchronously during array processing, unlike asynchronous callbacks scheduled to run later.

Alternative promise-chain example (illustrative only, not an extra request in main.js):

```js
const reporter = new GitHubReporter('octocat');
reporter.getReport()
  .then(report => console.log(reporter.formatReport(report)))
  .catch(error => console.log(error instanceof TypeError
    ? 'Could not reach GitHub. Check your connection.' : error.message))
  .finally(() => console.log('Report attempt finished.'));
```

## Questions
1. **Why parallel?** Neither endpoint needs the result of the other.
2. **Why await response.json()?** Reading and parsing the response body is a separate asynchronous operation returning a promise.
3. **404 versus rejected fetch?** A 404 is a completed HTTP request with an unsuccessful status. A rate limit is an HTTP rejection of further requests (such as 403 or 429 with zero remaining quota). A network failure usually rejects the fetch promise without an HTTP response.
4. **What is this.username?** The username stored on the particular reporter instance whose method is called.
5. **Which callbacks?** map transforms repositories, reduce computes totals and the highest-star repository, and forEach formats repository lines. These callbacks run synchronously when their array methods execute.

## How to Run
1. Install Node.js 22 or later and connect to the internet.
2. Clone or download the repository and open its folder in a terminal.
3. Run `node main.js`.
4. To change usernames, edit the two `new GitHubReporter(...)` calls in run().

## Sample Output
The following is an illustrative output format, not a recorded live run. Actual repository names and counts change.

```text
Starting report for octocat...
=== GITHUB PROFILE REPORTER ===
Username: octocat
...
RECENTLY UPDATED REPOSITORIES
...
Report attempt finished.
```

Expected missing-user output when a nonexistent username is used:

```text
GitHub user not found: made-up-user-123456
Report attempt finished.
```

## Author
Tabsiya Mesfin

## Project Context
BeXpert — Week 2 Asynchronous JavaScript Fundamentals.
