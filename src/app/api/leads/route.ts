import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/supabase";
import { allow } from "@/lib/guard";
import { reportExists } from "@/lib/reports";
import { APP_NAME, siteUrl } from "@/lib/site";

const leadSchema = z.object({
  reportId: z.string().min(6).max(24),
  email: z.email().max(200),
  company: z.string().trim().max(120).optional(),
  role: z.string().trim().max(120).optional(),
  spendBand: z.enum(["under_1k", "1k_10k", "10k_50k", "over_50k"]).optional(),
  interest: z.enum(["report", "call", "alerts"]),
  website: z.string().max(200).optional(), // honeypot: real people leave this empty
});

const reply = (ok: boolean, message: string, status = 200, extra: Record<string, unknown> = {}) =>
  NextResponse.json({ ok, message, ...extra }, { status });

async function sendReportEmail(to: string, url: string): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return false;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM ?? `${APP_NAME} <onboarding@resend.dev>`,
        to: [to],
        subject: `Your ${APP_NAME} report`,
        html: `<p>Here is your LLM cost report:</p><p><a href="${url}">${url}</a></p><p>The link is public: anyone with it can see the models, volumes and savings, but not your email.</p>`,
        text: `Your LLM cost report: ${url}`,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function POST(req: Request) {
  if (!(await allow(req, "leads", 5, 3600)))
    return reply(false, "Too many attempts. Please try again later.", 429);

  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return reply(false, "Invalid request.", 400);
  }
  const parsed = leadSchema.safeParse(json);
  if (!parsed.success) return reply(false, "Please check your email address and try again.", 400);
  const d = parsed.data;

  if (d.website) return reply(true, "Saved."); // bot trap: pretend it worked

  try {
    if (!(await reportExists(d.reportId))) return reply(false, "That report was not found.", 404);
    const { error } = await db().from("leads").insert({
      report_id: d.reportId,
      email: d.email.toLowerCase(),
      company: d.company || null,
      role: d.role || null,
      spend_band: d.spendBand ?? null,
      interest: d.interest,
    });
    if (error) return reply(false, "Could not save your details. Please try again.", 500);
  } catch {
    return reply(false, "Could not save your details. Please try again.", 500);
  }

  const emailed = await sendReportEmail(d.email, `${siteUrl()}/r/${d.reportId}`);
  return reply(
    true,
    emailed
      ? "Saved. Check your inbox for the link."
      : "Saved. We could not send the email right now, but your report link is above.",
    200,
    { emailed }
  );
}