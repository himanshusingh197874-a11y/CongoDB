import { NextRequest, NextResponse } from "next/server";
import { listTechnologies } from "@/lib/queries/technologies";
import { handleRouteError } from "@/lib/http";

export async function GET(req: NextRequest) {
  try {
    const search = req.nextUrl.searchParams.get("search") ?? undefined;
    const technologies = await listTechnologies(search);
    return NextResponse.json(technologies);
  } catch (err) {
    return handleRouteError(err);
  }
}
