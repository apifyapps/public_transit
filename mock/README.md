# Mock routes

`chennai_bus_routes.json` stands in for the APIfy routes API
(`http://apify.heroku.com/api/chennai_bus_routes.json`), which no longer
responds. It has the same shape as that API's records: `route`, `start`, `end`
and `via` (a comma separated list of stops).

The app serves it at `/mock/chennai_bus_routes.json`, over JSONP like APIfy
did when a `callback` parameter is given. Run the app against it with:

```sh
MOCK_ROUTES=1 bundle exec rackup   # or open http://localhost:9292/?mock=1
```

The 20 routes are the first rows of Wikipedia's
[List of bus routes in Chennai](https://en.wikipedia.org/wiki/List_of_bus_routes_in_Chennai)
as of December 2026 (text available under CC BY-SA 4.0). They are a sample for
testing, not a complete or current timetable.
