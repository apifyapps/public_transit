import assert from "node:assert/strict";
import { test } from "node:test";
import { allStops, bfsShortestPath, buildGraph, parseRoutes, trimLeadingTransfers, type RawRoute } from "./graph.ts";

const rawRoutes: RawRoute[] = [
  { route: "1", start: "Central", end: "Beach", via: "Park, Museum" },
  { route: "2", start: "Museum", end: "Airport", via: "Market" },
  { route: "3", start: "Zoo", end: "Lake", via: "" },
];

test("parseRoutes splits the via stops", () => {
  assert.deepEqual(parseRoutes(rawRoutes)[0].via, ["Park", "Museum"]);
});

test("allStops lists each stop once", () => {
  const stops = allStops(parseRoutes(rawRoutes));
  assert.deepEqual(stops.sort(), ["", "Airport", "Beach", "Central", "Lake", "Market", "Museum", "Park", "Zoo"]);
});

test("buildGraph links consecutive stops on a route", () => {
  const { adjacencyGraph, sameStops } = buildGraph(parseRoutes(rawRoutes));
  assert.deepEqual(adjacencyGraph["1,Central"], [["1", "Park"]]);
  assert.deepEqual(adjacencyGraph["1,Museum"], [["1", "Beach"]]);
  assert.deepEqual(adjacencyGraph["3,Zoo"], [["3", "Lake"]]);
  assert.deepEqual(sameStops["Museum"], [["1", "Museum"], ["2", "Museum"]]);
});

test("bfsShortestPath changes routes at a shared stop", () => {
  const graph = buildGraph(parseRoutes(rawRoutes));
  const { path, exceededLimit } = bfsShortestPath(graph, "Central", "Market");
  assert.equal(exceededLimit, false);
  assert.deepEqual(path, [["1", "Central"], ["1", "Park"], ["1", "Museum"], ["2", "Museum"], ["2", "Market"]]);
});

test("bfsShortestPath finds nothing between unconnected stops", () => {
  const graph = buildGraph(parseRoutes(rawRoutes));
  assert.deepEqual(bfsShortestPath(graph, "Central", "Lake"), { exceededLimit: false });
});

test("trimLeadingTransfers drops route changes at the start stop", () => {
  assert.deepEqual(
    trimLeadingTransfers([["1", "Museum"], ["2", "Museum"], ["2", "Market"]]),
    [["2", "Museum"], ["2", "Market"]],
  );
});

test("the mock Chennai routes connect stops across routes", async () => {
  const { readFile } = await import("node:fs/promises");
  const mock: RawRoute[] = JSON.parse(await readFile(new URL("../mock/chennai_bus_routes.json", import.meta.url), "utf8"));
  const routes = parseRoutes(mock);
  assert.equal(routes.length, 20);
  const graph = buildGraph(routes);
  const { path } = bfsShortestPath(graph, "Minjur", "Mylapore");
  assert.ok(path, "expected a route from Minjur to Mylapore");
  assert.deepEqual(path.at(-1), ["1", "Mylapore"]);
  assert.ok(path.some(([route]) => route === "4M"));
});
