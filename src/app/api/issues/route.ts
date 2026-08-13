import { NextRequest, NextResponse } from "next/server";
import { listIssues } from "@/lib/queries/issues";
import { issueFiltersSchema } from "@/lib/validation/issues";
import { handleRouteError } from "@/lib/http";

export async function GET(req: NextRequest) {
  try {
    const parsed = issueFiltersSchema.safeParse({
      status: req.nextUrl.searchParams.get("status") ?? undefined,
      severity: req.nextUrl.searchParams.get("severity") ?? undefined,
      search: req.nextUrl.searchParams.get("search") ?? undefined,
    });
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid filter values." }, { status: 400 });
    }
    const issues = await listIssues(parsed.data);
    return NextResponse.json(issues);
  } catch (err) {
    return handleRouteError(err);
  }
}
