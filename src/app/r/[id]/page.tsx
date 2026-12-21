import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Results from "@/components/Results";
import { getReport } from "@/lib/reports";
import { usd } from "@/lib/format";
import { APP_NAME, siteUrl } from "@/lib/site";

export const instant = false;

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const report = await getReport(id);
  if (!report) return { title: "Report not found" };
  const title = `This LLM bill could be cut by ${usd(report.annual_savings)} a year`;
  const description =
    "See which cheaper models and pricing levers cut the bill. Run your own numbers free.";
  return {
    metadataBase: new URL(siteUrl()),
    title,
    description,
    robots: { index: false, follow: true },
    openGraph: { title, description, type: "website", siteName: APP_NAME },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function SharedReport({ params }: Props) {
  const { id } = await params;
  const report = await getReport(id);
  if (!report) notFound();

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <p className="text-sm text-gray-700">{APP_NAME} · shared report</p>
      <h1 className="mt-1 text-3xl font-bold text-gray-900">LLM cost report</h1>
      <p className="mt-2 text-gray-800">
        Models, volumes and estimated savings only. No personal details are included.
      </p>
      <Results analysis={report.analysis} lines={report.lines} />
      <div className="mt-10 rounded-lg border border-gray-300 bg-white p-5">
        <p className="font-semibold text-gray-900">Curious what your own bill looks like?</p>
        <Link
          href="/"
          className="mt-2 inline-block rounded bg-emerald-700 px-5 py-2 text-sm font-semibold text-white"
        >
          Run your own numbers, free
        </Link>
      </div>
    </main>
  );
}