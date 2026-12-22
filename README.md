# Public Transit

Public Transit is an easy to bootstrap public transit app for finding bus / train routes in any city.

It is built using:

* Wikipedia - List of bus / train routes (See [Example](http://en.wikipedia.org/wiki/List_of_MTC_Chennai_bus_routes))
* [APIfy](http://apify.heroku.com/about) - A backend service for scraping HTML pages and converting it to JSON API
* Twitter Bootstrap
* HTML + Javascript

## How to Add Bus/Train routes for my City

1. Find List of bus routes in your city using Wikipedia or any site
2. Use [APIfy](http://apify.heroku.com/resources/new) to Create Bus/Train Routes API with following attributes:
  * route: Route code
  * start: Starting Stop/Station in Route
  * end: Ending Stop/Station in Route
  * via: Comma separated list of Intermediate Stops/Stations
3. Fork this Repo and change City name and Routes API JSON URL
4. Deploy in Heroku to use Transit App from your Mobile / Tablet / Laptop

## Running it locally

You need the Ruby in `.ruby-version` (4.0) and Node.js 22.18 or newer (24 recommended).

```sh
bundle install
npm install        # also builds the browser assets into public/
bundle exec rackup # http://localhost:9292
```

The browser code is TypeScript in `src/`, and the styles are SCSS in `styles/`.
`npm run build` bundles them, with jQuery, Underscore and Bootstrap's CSS, into
`public/javascripts` and `public/stylesheets`. Those built files aren't committed,
so run the build before starting the app (and add the Node.js buildpack ahead of
the Ruby one when deploying to Heroku).

## Data sources and mock data

The app loads Chennai's routes from the APIfy API at
`http://apify.heroku.com/api/chennai_bus_routes.json`, which no longer responds
(APIfy was hosted on Heroku's free tier, which ended in November 2022). APIfy
scraped Wikipedia's "List of MTC Chennai bus routes", a page title that no
longer exists; the same table now lives at
[List of bus routes in Chennai](https://en.wikipedia.org/wiki/List_of_bus_routes_in_Chennai).

To run the app without the live API, use the mock routes in `mock/`:

```sh
MOCK_ROUTES=1 bundle exec rackup          # or open http://localhost:9292/?mock=1
ROUTES_URL=https://example.org/routes.json bundle exec rackup   # any other source
```

`npm run check-sources` reports which live sources still answer. When the
routes can't be loaded, the page now says so instead of staying empty.

## Tests

```sh
npm run typecheck  # TypeScript type check
npm test           # route-finding tests
bundle exec rake test
```
