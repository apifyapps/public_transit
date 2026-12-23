# public_transit

A bus/train route finder that can be set up for any city: it loads a city's
routes (route, start, end, via) from an APIfy API that scraped a Wikipedia list
of routes, and finds routes between stops in the browser. Set up for Chennai.
Sinatra on Ruby 4.0 with TypeScript in the browser. One of the APIfy apps
(github.com/apifyapps). The APIfy API (apify.heroku.com) is offline, so use the
mock routes when running or testing.

## Commands

```sh
bundle install && npm install      # npm install also builds public/
npm run build                      # src/ and styles/ -> public/javascripts, public/stylesheets
MOCK_ROUTES=1 bundle exec rackup   # http://localhost:9292 on mock routes (or ?mock=1)
ROUTES_URL=<url> bundle exec rackup   # any other routes source
npm run typecheck && npm test      # type check and route-finding tests
bundle exec rake test
npm run check-sources              # do the live sources still answer?
```

## Layout

- `app.rb`, `config.ru`: the Sinatra app
- `src/graph.ts`: route finding (tested in `src/graph.test.ts`); `src/app.ts`: page wiring
- `styles/`: SCSS; `scripts/build.mjs`: bundles TypeScript, SCSS, jQuery, Underscore and Bootstrap CSS
- `mock/chennai_bus_routes.json`: mock routes in APIfy's shape (see `mock/README.md`)
- `views/`: Haml templates; `test/`: Ruby tests

## Conventions

- `public/javascripts/` and `public/stylesheets/` are build output; never commit them.
- Keep mock data in the same shape as the APIfy API so the app works against either.

<!-- agentic-engineering:skills:start (managed by apify-commons/agentic-engineering-setup.sh) -->
## Agent skills

Skills live in `.agents/skills`, and `.claude/skills` is a symlink to it.
`.agents/skills.yaml` lists them: the pstack skills (start with `poteto-mode`,
which picks the right workflow for a task), the `pdlc-*` product development
skills, and `ponytail-review` for reviewing a change before a PR.

The skills come from git repos pinned as submodules in `.agents/skills-repos`,
which `git clone --recurse-submodules` leaves out. After cloning, and after editing `.agents/skills.yaml`, run
`.agents/install-skills.sh`. Don't edit files under `.agents/skills-repos`:
change a source's `ref` in `.agents/skills.yaml` instead. A skill made for this
repo alone goes in `.agents/skills/<name>/SKILL.md` as a normal folder.
Skills that need per-repo settings (the `pdlc-*` skills) keep them under
`config:` in `.agents/skills.yaml`, which is committed.
<!-- agentic-engineering:skills:end -->
