import { z } from "zod";
import { searchQuerySchema } from "@/lib/validation/search";

export const issueFiltersSchema = z.object({
  status: z.enum(["OPEN", "IN_PROGRESS", "RESOLVED"]).optional(),
  severity: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]).optional(),
  search: searchQuerySchema,
});
