import { z } from "zod";

export const GRAPH_DOCUMENT_LIMITS = {
  maxBytes: 1_048_576,
  maxNodes: 1_000,
  maxEdges: 5_000,
  maxIdLength: 128,
  maxLabelLength: 120,
  maxDescriptionLength: 1_000,
  maxCategoryLength: 64,
} as const;

const nonBlankString = (maxLength: number, fieldName: string) =>
  z
    .string()
    .max(maxLength, `${fieldName}은(는) ${maxLength}자 이하여야 합니다.`)
    .refine((value) => value.trim().length > 0, {
      message: `${fieldName}은(는) 비어 있을 수 없습니다.`,
    });

const graphIdSchema = z
  .string()
  .min(1, "식별자는 비어 있을 수 없습니다.")
  .max(
    GRAPH_DOCUMENT_LIMITS.maxIdLength,
    `식별자는 ${GRAPH_DOCUMENT_LIMITS.maxIdLength}자 이하여야 합니다.`,
  )
  .regex(/^\S+$/u, "식별자에는 공백을 사용할 수 없습니다.");

const graphMetadataSchema = z
  .object({
    title: nonBlankString(
      GRAPH_DOCUMENT_LIMITS.maxLabelLength,
      "문서 제목",
    ),
    description: z
      .string()
      .max(GRAPH_DOCUMENT_LIMITS.maxDescriptionLength)
      .optional(),
  })
  .strict();

const graphNodeSchema = z
  .object({
    id: graphIdSchema,
    label: nonBlankString(GRAPH_DOCUMENT_LIMITS.maxLabelLength, "노드 이름"),
    description: z
      .string()
      .max(GRAPH_DOCUMENT_LIMITS.maxDescriptionLength)
      .optional(),
    category: nonBlankString(
      GRAPH_DOCUMENT_LIMITS.maxCategoryLength,
      "노드 분류",
    ).optional(),
    status: z.enum(["planned", "in-progress", "complete"]).optional(),
  })
  .strict();

const graphEdgeSchema = z
  .object({
    id: graphIdSchema,
    source: graphIdSchema,
    target: graphIdSchema,
    label: nonBlankString(
      GRAPH_DOCUMENT_LIMITS.maxLabelLength,
      "관계 이름",
    ).optional(),
  })
  .strict();

export const graphDocumentSchema = z
  .object({
    version: z.literal(1),
    metadata: graphMetadataSchema,
    nodes: z.array(graphNodeSchema).max(GRAPH_DOCUMENT_LIMITS.maxNodes),
    edges: z.array(graphEdgeSchema).max(GRAPH_DOCUMENT_LIMITS.maxEdges),
  })
  .strict();

export type GraphDocument = z.infer<typeof graphDocumentSchema>;
export type GraphEdge = z.infer<typeof graphEdgeSchema>;
export type GraphMetadata = z.infer<typeof graphMetadataSchema>;
export type GraphNode = z.infer<typeof graphNodeSchema>;
