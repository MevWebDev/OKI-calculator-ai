"use client";
import { useState } from "react";

interface TaxResponse {
  tax: number;
  total_value: number;
  base: number;
  detail?: string;
}

function formatPln(value: number | null): string {
  if (value === null) {
    return "—";
  }
  return `${value.toLocaleString("pl-PL")} zł`;
}

export default function Home() {
  const [savingsValue, setSavingsValue] = useState("0");
  const [investmentsValue, setInvestmentsValue] = useState("0");
  const [noOKIValue, setNoOKIValue] = useState("0");
  const [tax, setTax] = useState<number | null>(null);
  const [totalValue, setTotalValue] = useState<number | null>(null);
  const [base, setBase] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent) {
    try {
      event.preventDefault();
      setError(null);
      const url = `${process.env.NEXT_PUBLIC_BACKEND_URL}`;
      const params = new URLSearchParams({
        savings_value: savingsValue,
        investments_value: investmentsValue,
        no_oki_value: noOKIValue,
      });
      const response = await fetch(`${url}/tax?${params}`);
      const data: TaxResponse = await response.json();
      if (!response.ok) {
        setTax(null);
        setBase(null);
        setTotalValue(null);
        setError(
          typeof data.detail === "string" ? data.detail : "Nieprawidłowe dane",
        );
      } else {
        setTax(data.tax);
        setTotalValue(data.total_value);
        setBase(data.base);
      }
    } catch (error) {
      setError("Serwer niedostępny");
      console.error(error);
    }
  }

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-10 text-slate-900">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
        <header className="flex flex-col gap-2">
          <p className="text-sm font-medium tracking-wide text-teal-800">
            Symulator edukacyjny OKI 2027
          </p>
          <h1 className="text-3xl font-semibold tracking-tight">
            Oszacuj podatek od wartości aktywów
          </h1>
          <p className="max-w-2xl text-sm leading-6 text-slate-600">
            Wpisz średnie wartości w trzech koszykach. To uproszczony szacunek,
            a nie porada podatkowa ani inwestycyjna.
          </p>
        </header>

        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:p-6"
        >
          <div className="grid gap-4 md:grid-cols-3">
            <label className="flex flex-col gap-2 rounded-2xl bg-slate-50 p-4">
              <span className="text-sm font-medium text-slate-700">
                Oszczędności OKI 25
              </span>
              <span className="flex items-center rounded-xl border border-slate-200 bg-white px-3">
                <input
                  className="w-full bg-transparent py-3 text-lg outline-none"
                  inputMode="numeric"
                  value={savingsValue}
                  onChange={(event) => setSavingsValue(event.target.value)}
                />
                <span className="text-sm text-slate-400">zł</span>
              </span>
              <span className="text-xs leading-5 text-slate-500">
                Zwolnienie do 25 000 zł. Nadwyżka wchodzi do podstawy podatku.
              </span>
            </label>

            <label className="flex flex-col gap-2 rounded-2xl bg-slate-50 p-4">
              <span className="text-sm font-medium text-slate-700">
                Inwestycje OKI 100
              </span>
              <span className="flex items-center rounded-xl border border-slate-200 bg-white px-3">
                <input
                  className="w-full bg-transparent py-3 text-lg outline-none"
                  inputMode="numeric"
                  value={investmentsValue}
                  onChange={(event) => setInvestmentsValue(event.target.value)}
                />
                <span className="text-sm text-slate-400">zł</span>
              </span>
              <span className="text-xs leading-5 text-slate-500">
                Korzystają z reszty wspólnego limitu 100 000 zł.
              </span>
            </label>

            <label className="flex flex-col gap-2 rounded-2xl bg-slate-50 p-4">
              <span className="text-sm font-medium text-slate-700">
                Aktywa OKI 0
              </span>
              <span className="flex items-center rounded-xl border border-slate-200 bg-white px-3">
                <input
                  className="w-full bg-transparent py-3 text-lg outline-none"
                  inputMode="numeric"
                  value={noOKIValue}
                  onChange={(event) => setNoOKIValue(event.target.value)}
                />
                <span className="text-sm text-slate-400">zł</span>
              </span>
              <span className="text-xs leading-5 text-slate-500">
                Brak zwolnienia. Cała średnia wartość jest opodatkowana.
              </span>
            </label>
          </div>

          <button
            type="submit"
            className="mt-5 w-full rounded-xl bg-teal-800 px-4 py-3 text-sm font-semibold text-white hover:bg-teal-900"
          >
            Oblicz podatek
          </button>
        </form>

        {error ? (
          <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </p>
        ) : null}

        <section className="grid gap-4 md:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-3xl bg-teal-900 p-6 text-white shadow-sm">
            <p className="text-sm text-teal-100">Szacowana kwota podatku</p>
            <p className="mt-3 text-4xl font-semibold tracking-tight">
              {formatPln(tax)}
            </p>
            <p className="mt-3 text-sm text-teal-100">
              Stawka 2027: 0,85% podstawy, także gdy portfel traci na wartości.
            </p>
          </div>

          <div className="grid gap-4">
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Łączna wartość aktywów</p>
              <p className="mt-2 text-2xl font-semibold">
                {formatPln(totalValue)}
              </p>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Podstawa opodatkowania</p>
              <p className="mt-2 text-2xl font-semibold">{formatPln(base)}</p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
