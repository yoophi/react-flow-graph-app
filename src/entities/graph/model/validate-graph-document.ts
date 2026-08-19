import {
  GRAPH_DOCUMENT_LIMITS,
  graphDocumentSchema,
  type GraphDocument,
} from "@/entities/graph/model/graph-document-schema";

const textEncoder = new TextEncoder();

export type GraphDocumentValidationErrorCode =
  | "document-too-large"
  | "invalid-json"
  | "invalid-schema"
  | "duplicate-node-id"
  | "duplicate-edge-id"
  | "dangling-edge";

export interface GraphDocumentValidationError {
  code: GraphDocumentValidationErrorCode;
  message: string;
  path?: ReadonlyArray<string | number>;
}

export type GraphDocumentValidationResult =
  | { success: true; data: GraphDocument }
  | { success: false; error: GraphDocumentValidationError };

export function validateGraphDocument(
  source: string,
): GraphDocumentValidationResult {
  if (textEncoder.encode(source).byteLength > GRAPH_DOCUMENT_LIMITS.maxBytes) {
    return {
      success: false,
      error: {
        code: "document-too-large",
        message: `그래프 문서는 ${GRAPH_DOCUMENT_LIMITS.maxBytes.toLocaleString("en-US")} UTF-8 bytes 이하여야 합니다.`,
      },
    };
  }

  let value: unknown;

  try {
    value = JSON.parse(source) as unknown;
  } catch {
    return {
      success: false,
      error: {
        code: "invalid-json",
        message: "그래프 문서의 JSON 문법이 올바르지 않습니다.",
      },
    };
  }

  const result = graphDocumentSchema.safeParse(value);

  if (!result.success) {
    return {
      success: false,
      error: schemaError(result.error.issues[0]),
    };
  }

  const semanticError = findSemanticError(result.data);

  if (semanticError) {
    return { success: false, error: semanticError };
  }

  return { success: true, data: result.data };
}

function schemaError(
  issue: { message: string; path: ReadonlyArray<PropertyKey> } | undefined,
): GraphDocumentValidationError {
  return {
    code: "invalid-schema",
    message: issue?.message ?? "그래프 문서 계약이 올바르지 않습니다.",
    path: issue?.path.map((segment) =>
      typeof segment === "symbol" ? segment.toString() : segment,
    ),
  };
}

function findSemanticError(
  document: GraphDocument,
): GraphDocumentValidationError | undefined {
  const nodeIds = new Set<string>();

  for (const [index, node] of document.nodes.entries()) {
    if (nodeIds.has(node.id)) {
      return {
        code: "duplicate-node-id",
        message: `노드 식별자 '${node.id}'이(가) 중복되었습니다.`,
        path: ["nodes", index, "id"],
      };
    }

    nodeIds.add(node.id);
  }

  const edgeIds = new Set<string>();

  for (const [index, edge] of document.edges.entries()) {
    if (edgeIds.has(edge.id)) {
      return {
        code: "duplicate-edge-id",
        message: `관계 식별자 '${edge.id}'이(가) 중복되었습니다.`,
        path: ["edges", index, "id"],
      };
    }

    edgeIds.add(edge.id);
  }

  for (const [index, edge] of document.edges.entries()) {
    for (const field of ["source", "target"] as const) {
      if (!nodeIds.has(edge[field])) {
        return {
          code: "dangling-edge",
          message: `관계 '${edge.id}'의 ${field}가 문서에 없는 노드 '${edge[field]}'을(를) 참조합니다.`,
          path: ["edges", index, field],
        };
      }
    }
  }

  return undefined;
}
