import { NextRequest, NextResponse } from "next/server";
import { listTechnologies } from "@/lib/queries/technologies";
import { searchQuerySchema } from "@/lib/validation/search";
import { handleRouteError } from "@/lib/http";

export async function GET(req: NextRequest) {
  try {
    const parsed = searchQuerySchema.safeParse(req.nextUrl.searchParams.get("search") ?? undefined);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid search value." }, { status: 400 });
    }
    const technologies = await listTechnologies(parsed.data);
    return NextResponse.json(technologies);
  } catch (err) {
    return handleRouteError(err);
  }
}
