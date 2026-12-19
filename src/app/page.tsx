import CalculatorLoader from "@/components/CalculatorLoader";

export default function Home() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-bold text-gray-900">
        Find out how much you&apos;re overpaying for LLM APIs
      </h1>
      <p className="mt-2 text-gray-800">
        Describe your workload and get an instant breakdown of cheaper models and pricing levers.
        Free, no login.
      </p>
      <CalculatorLoader />
    </main>
  );
}