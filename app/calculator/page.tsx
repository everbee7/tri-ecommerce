import type { Metadata } from "next";
import { PeptideCalculator } from "@/components/peptide-calculator";
export const metadata: Metadata = { title: "Research Unit Calculator", description: "A laboratory arithmetic and unit-conversion tool for qualified researchers." };
export default function CalculatorPage() { return <div className="bg-zinc-100 py-16 text-zinc-950"><div className="mx-auto max-w-5xl px-5"><p className="section-kicker">Laboratory utility</p><h1 className="mt-2 text-4xl font-black uppercase sm:text-6xl">Peptide calculator</h1><p className="mt-4 max-w-2xl text-zinc-600">Convert concentration and volume values for controlled research documentation.</p><div className="mt-10"><PeptideCalculator /></div></div></div>; }

