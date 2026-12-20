import { ImageResponse } from "next/og";
import { getReport } from "@/lib/reports";
import { usd } from "@/lib/format";
import { APP_NAME } from "@/lib/site";

export const alt = "LLM cost savings report";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const report = await getReport(id);
  const savings = report ? usd(report.annual_savings) : "Report not found";
  const pct =
    report && report.baseline > 0
      ? Math.round((1 - report.final / report.baseline) * 100)
      : 0;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 80,
          background: "#064e3b",
          color: "white",
        }}
      >
        <div style={{ display: "flex", fontSize: 38 }}>This LLM bill could be cut by</div>
        <div style={{ display: "flex", fontSize: 150, fontWeight: 700 }}>{savings}</div>
        <div style={{ display: "flex", fontSize: 44 }}>{`per year, ${pct}% less`}</div>
        <div style={{ display: "flex", fontSize: 30, marginTop: 50, opacity: 0.8 }}>
          {`${APP_NAME} · free LLM cost check`}
        </div>
      </div>
    ),
    { ...size }
  );
}