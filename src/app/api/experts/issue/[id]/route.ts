import { NextResponse } from "next/server";
import { getIssueExperts } from "@/lib/queries/experts";
import { getIssueDetail } from "@/lib/queries/issues";
import { handleRouteError } from "@/lib/http";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const issue = await getIssueDetail(id);
    if (!issue) return NextResponse.json({ error: "Issue not found." }, { status: 404 });
    const experts = await getIssueExperts(id);
    return NextResponse.json({ issue: issue.issue, project: issue.project, experts });
  } catch (err) {
    return handleRouteError(err);
  }
}
