import { NextResponse } from "next/server";
import { z } from "zod";
import { lineSchema } from "@/lib/schema";
import { createReport } from "@/lib/reports";
import { allow } from "@/lib/guard";
import { siteUrl } from "@/lib/site";

const bodySchema = z.object({ lines: z.array(lineSchema).min(1).max(6) });

const reply = (body: Record<string, unknown>, status = 200) =>
  NextResponse.json(body, { status });

export async function POST(req: Request) {
  if (!(await allow(req, "reports", 30, 3600)))
    return reply({ ok: false, message: "Too many reports. Please try again later." }, 429);

  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return reply({ ok: false, message: "Invalid request." }, 400);
  }
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) return reply({ ok: false, message: "Invalid workload." }, 400);

  try {
    const id = await createReport(parsed.data.lines);
    return reply({ ok: true, id, url: `${siteUrl()}/r/${id}` });
  } catch {
    return reply({ ok: false, message: "Could not create the link. Please try again." }, 500);
  }
}