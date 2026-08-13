import { NextResponse } from "next/server";
import { z } from "zod";
import { getNeighborhood } from "@/lib/queries/graph";
import { handleRouteError } from "@/lib/http";

const entityTypeSchema = z.enum(["Developer", "Project", "Technology", "Repository", "Issue"]);

export async function GET(_req: Request, { params }: { params: Promise<{ entityType: string; id: string }> }) {
  try {
    const { entityType, id } = await params;
    const parsed = entityTypeSchema.safeParse(entityType);
    if (!parsed.success) {
      return NextResponse.json({ error: "Unknown entity type." }, { status: 400 });
    }
    const neighborhood = await getNeighborhood(parsed.data, id);
    if (!neighborhood) return NextResponse.json({ error: "Not found." }, { status: 404 });
    return NextResponse.json(neighborhood);
  } catch (err) {
    return handleRouteError(err);
  }
}
