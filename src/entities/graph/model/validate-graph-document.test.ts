import { describe, expect, it } from "vitest";

import projectPhases from "../../../../src-tauri/resources/graphs/project-phases.graph.json";

import {
  GRAPH_DOCUMENT_LIMITS,
  validateGraphDocument,
} from "@/entities/graph";

const emptyDocument = {
  version: 1,
  metadata: { title: "Empty graph" },
  nodes: [],
  edges: [],
};

describe("validateGraphDocument valid documents", () => {
  it("accepts the minimal empty graph", () => {
    const result = validateGraphDocument(JSON.stringify(emptyDocument));

    expect(result).toEqual({ success: true, data: emptyDocument });
  });

  it("preserves Unicode labels and descriptions", () => {
    const document = {
      ...emptyDocument,
      metadata: {
        title: "프로젝트 단계 그래프",
        description: "의존성을 순서대로 보여줍니다 🚀",
      },
      nodes: [{ id: "시작", label: "계약 정의", status: "in-progress" }],
    };

    const result = validateGraphDocument(JSON.stringify(document));

    expect(result).toEqual({ success: true, data: document });
  });

  it("rejects fields outside the versioned contract", () => {
    const result = validateGraphDocument(
      JSON.stringify({ ...emptyDocument, unexpected: true }),
    );

    expect(result).toMatchObject({
      success: false,
      error: { code: "invalid-schema" },
    });
  });

  it("accepts the canonical project delivery phase graph", () => {
    const result = validateGraphDocument(JSON.stringify(projectPhases));

    expect(result.success).toBe(true);
    if (!result.success) {
      throw new Error(result.error.message);
    }

    expect(result.data.nodes).toHaveLength(5);
    expect(result.data.edges).toHaveLength(4);
    expect(result.data.nodes.map((node) => node.status)).toEqual([
      "complete",
      "planned",
      "planned",
      "planned",
      "planned",
    ]);
    expect(
      result.data.edges.map(({ source, target }) => `${source}->${target}`),
    ).toEqual([
      "phase-1->phase-2",
      "phase-2->phase-3",
      "phase-3->phase-4",
      "phase-4->phase-5",
    ]);
  });
});

describe("validateGraphDocument actionable failures", () => {
  it("returns an invalid-json failure instead of throwing", () => {
    expect(() => validateGraphDocument('{"version": 1')).not.toThrow();
    expect(validateGraphDocument('{"version": 1')).toEqual({
      success: false,
      error: {
        code: "invalid-json",
        message: "그래프 문서의 JSON 문법이 올바르지 않습니다.",
      },
    });
  });

  it("reports the path of an unsupported version", () => {
    const result = validateGraphDocument(
      JSON.stringify({ ...emptyDocument, version: 2 }),
    );

    expect(result).toMatchObject({
      success: false,
      error: { code: "invalid-schema", path: ["version"] },
    });
  });

  it("reports the second duplicate node ID", () => {
    const result = validateGraphDocument(
      JSON.stringify({
        ...emptyDocument,
        nodes: [
          { id: "phase-1", label: "Phase 1" },
          { id: "phase-1", label: "Duplicate Phase 1" },
        ],
      }),
    );

    expect(result).toMatchObject({
      success: false,
      error: {
        code: "duplicate-node-id",
        path: ["nodes", 1, "id"],
      },
    });
  });

  it("reports the second duplicate edge ID", () => {
    const result = validateGraphDocument(
      JSON.stringify({
        ...emptyDocument,
        nodes: [
          { id: "phase-1", label: "Phase 1" },
          { id: "phase-2", label: "Phase 2" },
        ],
        edges: [
          { id: "blocks", source: "phase-1", target: "phase-2" },
          { id: "blocks", source: "phase-2", target: "phase-1" },
        ],
      }),
    );

    expect(result).toMatchObject({
      success: false,
      error: {
        code: "duplicate-edge-id",
        path: ["edges", 1, "id"],
      },
    });
  });

  it.each([
    ["source", "missing-source"],
    ["target", "missing-target"],
  ] as const)("reports a dangling edge %s", (field, missingNodeId) => {
    const result = validateGraphDocument(
      JSON.stringify({
        ...emptyDocument,
        nodes: [{ id: "phase-1", label: "Phase 1" }],
        edges: [
          {
            id: `dangling-${field}`,
            source: field === "source" ? missingNodeId : "phase-1",
            target: field === "target" ? missingNodeId : "phase-1",
          },
        ],
      }),
    );

    expect(result).toMatchObject({
      success: false,
      error: {
        code: "dangling-edge",
        path: ["edges", 0, field],
      },
    });
  });
});

describe("validateGraphDocument safety limits", () => {
  it("does not reject an exact-byte-limit source as too large", () => {
    const source = " ".repeat(GRAPH_DOCUMENT_LIMITS.maxBytes);
    const result = validateGraphDocument(source);

    expect(result).toMatchObject({
      success: false,
      error: { code: "invalid-json" },
    });
  });

  it("rejects a source one UTF-8 byte over the limit before parsing", () => {
    const source = " ".repeat(GRAPH_DOCUMENT_LIMITS.maxBytes + 1);
    const result = validateGraphDocument(source);

    expect(result).toEqual({
      success: false,
      error: {
        code: "document-too-large",
        message: `그래프 문서는 ${GRAPH_DOCUMENT_LIMITS.maxBytes.toLocaleString("en-US")} UTF-8 bytes 이하여야 합니다.`,
      },
    });
  });

  it("measures multibyte content in UTF-8 bytes", () => {
    const source = "🚀".repeat(GRAPH_DOCUMENT_LIMITS.maxBytes / 4 + 1);

    expect(validateGraphDocument(source)).toMatchObject({
      success: false,
      error: { code: "document-too-large" },
    });
  });

  it("rejects one node over the count limit", () => {
    const nodes = Array.from(
      { length: GRAPH_DOCUMENT_LIMITS.maxNodes + 1 },
      (_, index) => ({ id: `node-${index}`, label: `Node ${index}` }),
    );
    const result = validateGraphDocument(
      JSON.stringify({ ...emptyDocument, nodes }),
    );

    expect(result).toMatchObject({
      success: false,
      error: { code: "invalid-schema", path: ["nodes"] },
    });
  });

  it("rejects one edge over the count limit", () => {
    const edges = Array.from(
      { length: GRAPH_DOCUMENT_LIMITS.maxEdges + 1 },
      (_, index) => ({
        id: `edge-${index}`,
        source: "node-0",
        target: "node-0",
      }),
    );
    const result = validateGraphDocument(
      JSON.stringify({
        ...emptyDocument,
        nodes: [{ id: "node-0", label: "Node 0" }],
        edges,
      }),
    );

    expect(result).toMatchObject({
      success: false,
      error: { code: "invalid-schema", path: ["edges"] },
    });
  });

  it("validates the maximum node and edge counts within one second", () => {
    const nodes = Array.from(
      { length: GRAPH_DOCUMENT_LIMITS.maxNodes },
      (_, index) => ({ id: `node-${index}`, label: `Node ${index}` }),
    );
    const edges = Array.from(
      { length: GRAPH_DOCUMENT_LIMITS.maxEdges },
      (_, index) => ({
        id: `edge-${index}`,
        source: `node-${index % GRAPH_DOCUMENT_LIMITS.maxNodes}`,
        target: `node-${(index + 1) % GRAPH_DOCUMENT_LIMITS.maxNodes}`,
      }),
    );
    const source = JSON.stringify({ ...emptyDocument, nodes, edges });

    const startedAt = performance.now();
    const result = validateGraphDocument(source);
    const duration = performance.now() - startedAt;

    expect(result.success).toBe(true);
    expect(duration).toBeLessThan(1_000);
  });
});
