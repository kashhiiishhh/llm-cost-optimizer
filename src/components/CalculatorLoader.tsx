"use client";
import dynamic from "next/dynamic";

const Calculator = dynamic(() => import("./Calculator"), {
  ssr: false,
  loading: () => <p className="mt-8 text-gray-700">Loading calculator…</p>,
});

export default function CalculatorLoader() {
  return <Calculator />;
}