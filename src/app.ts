import $ from "jquery";
import {
  allStops,
  bfsShortestPath,
  buildGraph,
  parseRoutes,
  trimLeadingTransfers,
  type RawRoute,
  type RouteStop,
  type TransitGraph,
} from "./graph.ts";

const routesUrl: Record<string, string> = {
  Chennai: "http://apify.heroku.com/api/chennai_bus_routes.json",
};
const city = "Chennai";
const ROUTES_TIMEOUT_MS = 15000;

let stops: string[] = [];
let graph: TransitGraph = { adjacencyGraph: {}, sameStops: {} };

$(() => {
  // The server can point the page at another routes source (for example the
  // mock data) through data-routes-url on <body>.
  const url = document.body.dataset.routesUrl || routesUrl[city];

  // Load routes. The APIfy API answers over JSONP with the routes as a JSON string.
  // jQuery 4 no longer turns `callback=?` into JSONP by itself, so ask for it explicitly.
  $.ajax({ url, dataType: "jsonp", jsonp: "callback", timeout: ROUTES_TIMEOUT_MS })
    .done((data: string | RawRoute[]) => {
      const rawRoutes: RawRoute[] = typeof data === "string" ? JSON.parse(data) : data;
      $(".city").html(city);
      const routes = parseRoutes(rawRoutes);
      stops = allStops(routes);
      graph = buildGraph(routes);
      bindControls();
    })
    .fail(() => routesUnavailable(url));

  function bindControls(): void {
    // Suggest stops as the user types (replaces the Bootstrap 2 typeahead plugin).
    $("#stops").empty().append(stops.map((stop) => $("<option>").attr("value", stop)));
    $("#find-route").on("click", () => {
      const from = String($("#from").val() ?? "");
      const to = String($("#to").val() ?? "");
      const { path, exceededLimit } = bfsShortestPath(graph, from, to);
      if (path) {
        console.log(path);
        displayPath(path);
      } else if (exceededLimit) {
        noRouteFound();
      }
      return false;
    });
  }

  function displayPath(path: RouteStop[]): void {
    const contents = $(".route_table .contents");
    $(".route_table").show();
    contents.html("");
    for (const [route, stop] of trimLeadingTransfers(path)) {
      contents.append($("<tr>").append($("<td>").text(route), $("<td>").text(stop)));
    }
  }

  function routesUnavailable(source: string): void {
    $(".city").html(city);
    $(".routes-error").text(`Couldn't load bus routes from ${source}.`).show();
  }

  function noRouteFound(): void {
    $(".route_table").show();
    $(".route_table .contents").html("<td colspan='2'>No Route Found</td>");
  }
});
