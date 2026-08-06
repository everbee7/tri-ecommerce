import Link from "next/link";
import { NewsletterForm } from "@/components/newsletter-form";

const columns = [
  { title: "Shop", links: [["All peptides", "/shop"], ["Peptide stacks", "/shop?collection=stacks"], ["Accessories", "/shop?category=accessories"], ["Peptide calculator", "/calculator"]] },
  { title: "Customer service", links: [["FAQ", "/faq"], ["Shipping policy", "/policies/shipping"], ["Refund policy", "/policies/refunds"], ["Privacy policy", "/policies/privacy"]] },
  { title: "Company", links: [["About us", "/about"], ["Research information", "/research"], ["Certificates of analysis", "/coa"], ["Contact", "/contact"]] },
];

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-black text-white">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-6 py-14 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1.2fr_1.3fr] lg:px-8">
        <div>
          <p className="text-2xl font-black uppercase leading-none">Tri-State<br /><span className="text-red-600">Compounds</span></p>
          <p className="mt-6 max-w-56 text-sm leading-6 text-zinc-400">High-quality research compounds for laboratory use only. Not for human consumption.</p>
        </div>
        {columns.map((column) => <div key={column.title}><h2 className="text-sm font-black uppercase tracking-wider">{column.title}</h2><ul className="mt-5 space-y-3">{column.links.map(([label, href]) => <li key={href}><Link className="text-sm text-zinc-400 transition hover:text-red-500" href={href}>{label}</Link></li>)}</ul></div>)}
        <div>
          <h2 className="text-sm font-black uppercase tracking-wider">Newsletter</h2>
          <p className="mt-5 text-sm leading-6 text-zinc-300">New research products, COA updates, and private offers.</p>
          <NewsletterForm />
        </div>
      </div>
      <div className="border-t border-white/10 px-6 py-5 text-center text-xs uppercase tracking-[0.16em] text-zinc-500">© {new Date().getFullYear()} Tri-State Compounds · Research Use Only</div>
    </footer>
  );
}

