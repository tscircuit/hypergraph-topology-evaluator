import { expect, test } from "bun:test"
import { getSvgFromGraphicsObject } from "graphics-debug"
import { HypergraphTopologyEvaluatorSolver } from "lib/hypergraph-topology-evaluator-solver"
import { visualizeSimpleRouteJsonOverHypergraph } from "lib/visualize-simple-route-json-over-hypergraph"
import {
  simpleHypergraph,
  simpleRouteJson,
} from "tests/fixtures/simple-overlay"

test("visualizes SimpleRouteJson over a SerializedHyperGraph", () => {
  const graphics = visualizeSimpleRouteJsonOverHypergraph({
    hypergraph: simpleHypergraph,
    simpleRouteJson,
  })

  expect(graphics.coordinateSystem).toBe("cartesian")
  expect(graphics.title).toBe("SimpleRouteJson over SerializedHyperGraph")
  expect(graphics.rects?.length).toBeGreaterThanOrEqual(4)
  expect(graphics.lines?.length).toBeGreaterThanOrEqual(3)
  expect(graphics.points?.length).toBeGreaterThanOrEqual(4)
  expect(graphics.circles?.length ?? 0).toBe(0)

  const svg = getSvgFromGraphicsObject(graphics)
  expect(svg).toContain("svg")
  expect(svg).toContain("regions=3 ports=2")
})

test("solver exposes the overlay through visualize", () => {
  const solver = new HypergraphTopologyEvaluatorSolver({
    hypergraph: simpleHypergraph,
    simpleRouteJson,
  })

  solver.solve()

  expect(solver.solved).toBe(true)
  expect(solver.getOutput()).toEqual({ flawCount: 0, flaws: [] })
  expect(solver.visualize().title).toBe(
    "SimpleRouteJson over SerializedHyperGraph",
  )
})

test("renders polygonal regions carrying bounds as polygons and accounts for rotated rect bounds", () => {
  const graphics = visualizeSimpleRouteJsonOverHypergraph({
    hypergraph: {
      regions: [
        {
          regionId: "poly-with-bounds",
          pointIds: [],
          d: {
            bounds: { minX: 0, maxX: 6, minY: 0, maxY: 6 },
            center: { x: 2, y: 2 },
            polygon: [
              { x: 0, y: 0 },
              { x: 6, y: 0 },
              { x: 0, y: 6 },
            ],
          },
        },
        {
          regionId: "rotated-tall-rect",
          pointIds: [],
          d: {
            center: { x: 0, y: 0 },
            width: 2,
            height: 20,
            ccwRotationDegrees: 90,
          },
        },
      ],
      ports: [],
    },
    simpleRouteJson: {
      layerCount: 2,
      minTraceWidth: 0.15,
      bounds: { minX: -2, maxX: 2, minY: -2, maxY: 2 },
      obstacles: [],
      connections: [],
    },
  })

  const polyLabels = (graphics.polygons ?? []).map((p) => p.label)
  const rectLabels = (graphics.rects ?? []).map((r) => r.label)
  expect(polyLabels).toContain("poly-with-bounds")
  expect(rectLabels).not.toContain("poly-with-bounds")
  expect(graphics.texts?.[0]?.x).toBeCloseTo(-10, 6)
})
