import { NextResponse } from "next/server";
import { getTechnologyImpact } from "@/lib/queries/impact";
import { handleRouteError } from "@/lib/http";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const impact = await getTechnologyImpact(id);
    if (!impact) return NextResponse.json({ error: "Technology not found." }, { status: 404 });
    return NextResponse.json(impact);
  } catch (err) {
    return handleRouteError(err);
  }
}
