// Route finding over the bus routes that the APIfy routes API returns.
// Pure functions, so they can be tested without a browser.

import _ from "underscore";

/** A route as the APIfy API returns it: `via` is a comma separated list of stops. */
export interface RawRoute {
  route: string;
  start: string;
  end: string;
  via: string;
}

export interface Route {
  route: string;
  start: string;
  end: string;
  via: string[];
}

/** A stop on a particular route: [route code, stop name]. */
export type RouteStop = [route: string, stop: string];

export interface TransitGraph {
  /** Next stop on the same route, keyed by "route,stop". */
  adjacencyGraph: Record<string, RouteStop[]>;
  /** Every route that stops at a stop, keyed by stop name. */
  sameStops: Record<string, RouteStop[]>;
}

export interface SearchResult {
  path?: RouteStop[];
  /** True when the search ran past its step limit, which the app shows as "No Route Found". */
  exceededLimit: boolean;
}

const SEARCH_STEP_LIMIT = 10000;

// The original JavaScript used [route, stop] arrays as object keys, which
// JavaScript turns into "route,stop". Keep the same keys.
function key(routeStop: RouteStop): string {
  return `${routeStop[0]},${routeStop[1]}`;
}

export function parseRoutes(rawRoutes: RawRoute[]): Route[] {
  return _.map(rawRoutes, (route) => ({ ...route, via: route.via.split(/,\s*/) }));
}

export function allStops(routes: Route[]): string[] {
  return _.union(
    _.flatten(_.map(routes, (route) => ([] as string[]).concat(route.start, route.end, route.via))),
  );
}

export function buildGraph(routes: Route[]): TransitGraph {
  const adjacencyGraph: Record<string, RouteStop[]> = {};
  const sameStops: Record<string, RouteStop[]> = {};

  const addSameStop = (stop: string, route: string): void => {
    (sameStops[stop] ??= []).push([route, stop]);
  };

  for (const route of routes) {
    let prevStop = route.start;
    addSameStop(prevStop, route.route);
    for (const nextStop of route.via) {
      const routeAndStop = key([route.route, prevStop]);
      adjacencyGraph[routeAndStop] ??= [];
      if (nextStop.length > 0) {
        addSameStop(nextStop, route.route);
        adjacencyGraph[routeAndStop].push([route.route, nextStop]);
        prevStop = nextStop;
      }
    }
    if (route.end.length > 0) {
      const routeAndStop = key([route.route, prevStop]);
      addSameStop(route.end, route.route);
      (adjacencyGraph[routeAndStop] ??= []).push([route.route, route.end]);
    }
  }

  return { adjacencyGraph, sameStops };
}

/**
 * Breadth-first search from one stop to another, changing routes at shared
 * stops. Returns the path as a list of [route, stop] pairs.
 */
export function bfsShortestPath(graph: TransitGraph, startStop: string, endStop: string): SearchResult {
  const { adjacencyGraph, sameStops } = graph;
  const startRouteStop = sameStops[startStop][0];
  const explored: RouteStop[] = [startRouteStop];
  const queue: RouteStop[][] = [[startRouteStop]];
  let count = 0;
  let exceededLimit = false;

  while (queue.length > 0) {
    count += 1;
    if (count > SEARCH_STEP_LIMIT) exceededLimit = true;
    const path = queue.shift()!;
    const node = path[path.length - 1];
    if (node[1] === endStop) {
      return { path, exceededLimit };
    }
    const adjRouteStops = (adjacencyGraph[key(node)] ?? []).concat(sameStops[node[1]] ?? []);
    for (const adjacent of adjRouteStops) {
      if (!_.contains(explored, adjacent)) {
        explored.push(adjacent);
        queue.push([...path, adjacent]);
      }
    }
  }
  return { exceededLimit };
}

/** Drops leading entries that only change route at the start stop. */
export function trimLeadingTransfers(path: RouteStop[]): RouteStop[] {
  const trimmed = path.slice();
  while (trimmed[0] && trimmed[1] && trimmed[0][1] === trimmed[1][1]) {
    trimmed.shift();
  }
  return trimmed;
}
