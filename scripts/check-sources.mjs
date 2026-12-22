// Checks whether the live data sources behind the app still answer.
// Run with `npm run check-sources`. Exits 1 when the routes API is broken,
// so the app should be run against the mock data (MOCK_ROUTES=1).
// A network error can also mean your own network blocks the host, so check
// a BROKEN line from a normal connection before acting on it.
const TIMEOUT_MS = 15000;

const sources = [
  {
    name: "APIfy routes API (what the app loads)",
    url: "http://apify.heroku.com/api/chennai_bus_routes.json",
    required: true,
    check: (body) => {
      const data = JSON.parse(body);
      const routes = typeof data === "string" ? JSON.parse(data) : data;
      const ok = Array.isArray(routes) && routes.length > 0 && ["route", "start", "end", "via"].every((k) => k in routes[0]);
      return ok ? `${routes.length} routes` : "unexpected response shape";
    },
  },
  {
    name: "Wikipedia page APIfy scraped (old title)",
    url: "https://en.wikipedia.org/wiki/List_of_MTC_Chennai_bus_routes",
    check: (body) => (body.includes("Origin") ? "route table found" : "no route table"),
  },
  {
    name: "Wikipedia page today",
    url: "https://en.wikipedia.org/wiki/List_of_bus_routes_in_Chennai",
    check: (body) => (body.includes("Origin") && body.includes("Via") ? "route table found" : "no route table"),
  },
];

let broken = false;
for (const source of sources) {
  let status;
  try {
    const response = await fetch(source.url, { signal: AbortSignal.timeout(TIMEOUT_MS), redirect: "follow" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const detail = source.check(await response.text());
    status = detail.startsWith("unexpected") || detail.startsWith("no ") ? `BROKEN (${detail})` : `OK (${detail})`;
  } catch (error) {
    const code = error.cause?.code;
    status = `BROKEN (${typeof code === "string" ? code : error.message})`;
  }
  if (status.startsWith("BROKEN") && source.required) broken = true;
  console.log(`${status.padEnd(40)} ${source.name}: ${source.url}`);
}

if (broken) {
  console.log("\nThe routes API is unavailable. Run the app against the mock data: MOCK_ROUTES=1 bundle exec rackup");
  process.exit(1);
}
