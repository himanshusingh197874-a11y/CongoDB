import { NextResponse } from "next/server";
import { getTechnology } from "@/lib/queries/technologies";
import { handleRouteError } from "@/lib/http";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const technology = await getTechnology(id);
    if (!technology) return NextResponse.json({ error: "Technology not found." }, { status: 404 });
    return NextResponse.json(technology);
  } catch (err) {
    return handleRouteError(err);
  }
}
