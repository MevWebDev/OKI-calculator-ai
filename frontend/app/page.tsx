"use client";
import { useState } from "react";

interface TaxResponse {
  tax: number;
  total_value: number;
  base: number;
  detail?: string;
}

export default function Home() {
  const [savingsValue, setSavingsValue] = useState("");
  const [investmentsValue, setInvestmentsValue] = useState("");
  const [noOKIValue, setNoOKIValue] = useState("");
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
      console.error(error);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-white p-6 text-black">
      <div className="flex w-full max-w-md flex-col gap-4">
        <p>Oblicz podatek na twoim koncie OKI</p>
        <form className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label>Średnia wartość twoich oszczędności: </label>
            <input
              className="w-full border border-neutral-400 bg-white px-2 py-1"
              value={savingsValue}
              onChange={(event) => setSavingsValue(event.target.value)}
            ></input>
          </div>
          <div className="flex flex-col gap-1">
            <label>Średnia wartość twoich inwestycji: </label>
            <input
              className="w-full border border-neutral-400 bg-white px-2 py-1"
              value={investmentsValue}
              onChange={(event) => setInvestmentsValue(event.target.value)}
            ></input>
          </div>
          <div className="flex flex-col gap-1">
            <label>Średnia wartość twoich aktywów OKI0: </label>
            <input
              className="w-full border border-neutral-400 bg-white px-2 py-1"
              value={noOKIValue}
              onChange={(event) => setNoOKIValue(event.target.value)}
            ></input>
          </div>
          <button
            className="border border-neutral-400 bg-white px-3 py-1"
            onClick={handleSubmit}
          >
            Oblicz
          </button>
        </form>

        <div>Szacowany podatek do zapłacenia: {tax !== null ? tax : null}</div>
        <div>
          Łączna wartość aktywów: {totalValue !== null ? totalValue : null}
        </div>
        <div>Podstawa opodatkowania: {base !== null ? base : null}</div>
        <div>
          <p>{error}</p>
        </div>
      </div>
    </main>
  );
}
