"use client";

import * as Dialog from "@radix-ui/react-dialog";
import Image from "next/image";
import Link from "next/link";
import { Menu, Search, UserCircle, X } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CartButton } from "@/components/cart/cart-button";
import { formatMoney } from "@/lib/utils";

const navItems = [
  { href: "/shop", label: "Shop" },
  { href: "/shop?collection=stacks", label: "Stacks" },
  { href: "/coa", label: "COA" },
  { href: "/about", label: "About" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
];

type Suggestion = { id: string; name: string; slug: string; image: string; priceCents: number };

function Brand() {
  return (
    <Link href="/" className="shrink-0 text-[1.35rem] font-black uppercase tracking-tight sm:text-[1.65rem]" aria-label="Tri-State Compounds home">
      <span className="text-white">Tri-State </span><span className="text-red-600">Compounds</span>
    </Link>
  );
}

function SearchBox({ mobile = false, onNavigate }: { mobile?: boolean; onNavigate?: () => void }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [open, setOpen] = useState(false);
  const requestId = useRef(0);

  useEffect(() => {
    if (query.trim().length < 2) return;
    const timer = window.setTimeout(async () => {
      const currentRequest = ++requestId.current;
      const response = await fetch(`/api/products/search?q=${encodeURIComponent(query.trim())}`);
      if (!response.ok) return;
      const data = await response.json() as { suggestions: Suggestion[] };
      if (currentRequest === requestId.current) {
        setSuggestions(data.suggestions);
        setOpen(true);
        setActiveIndex(-1);
      }
    }, 250);
    return () => window.clearTimeout(timer);
  }, [query]);

  const navigate = (href: string) => {
    setOpen(false);
    onNavigate?.();
    router.push(href);
  };

  return (
    <div className={`relative ${mobile ? "w-full" : "hidden w-56 xl:block"}`}>
      <form onSubmit={(event) => { event.preventDefault(); if (query.trim()) navigate(`/shop?q=${encodeURIComponent(query.trim())}`); }}>
        <label htmlFor={mobile ? "mobile-search" : "header-search"} className="sr-only">Search products</label>
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-500" aria-hidden="true" />
        <input
          id={mobile ? "mobile-search" : "header-search"}
          value={query}
          onChange={(event) => { const value = event.target.value; setQuery(value); if (value.trim().length < 2) { setSuggestions([]); setOpen(false); } }}
          onFocus={() => suggestions.length > 0 && setOpen(true)}
          onKeyDown={(event) => {
            if (!open) return;
            if (event.key === "ArrowDown") { event.preventDefault(); setActiveIndex((index) => Math.min(index + 1, suggestions.length - 1)); }
            if (event.key === "ArrowUp") { event.preventDefault(); setActiveIndex((index) => Math.max(index - 1, 0)); }
            if (event.key === "Escape") setOpen(false);
            if (event.key === "Enter" && activeIndex >= 0) { event.preventDefault(); navigate(`/products/${suggestions[activeIndex].slug}`); }
          }}
          role="combobox"
          aria-expanded={open}
          aria-controls="search-suggestions"
          aria-activedescendant={activeIndex >= 0 ? `search-option-${activeIndex}` : undefined}
          autoComplete="off"
          placeholder="Search peptides…"
          className="h-11 w-full rounded-xl border border-zinc-700 bg-zinc-900 pl-9 pr-4 text-sm text-white outline-none placeholder:text-zinc-500 focus:border-red-600 focus:ring-2 focus:ring-red-600/30"
        />
      </form>
      {open && (
        <div id="search-suggestions" role="listbox" className="absolute right-0 top-full z-50 mt-2 w-full min-w-72 overflow-hidden rounded-xl border border-zinc-200 bg-white text-zinc-950 shadow-2xl">
          {suggestions.length === 0 ? <p className="p-4 text-sm text-zinc-500">No products found.</p> : suggestions.map((item, index) => (
            <button id={`search-option-${index}`} role="option" aria-selected={activeIndex === index} type="button" key={item.id} onMouseEnter={() => setActiveIndex(index)} onClick={() => navigate(`/products/${item.slug}`)} className={`flex w-full items-center gap-3 border-b border-zinc-100 p-3 text-left last:border-0 ${activeIndex === index ? "bg-red-50" : "hover:bg-zinc-50"}`}>
              <Image src={item.image} alt="" width={44} height={44} className="rounded-md object-cover" />
              <span className="flex-1 text-sm font-bold">{item.name}</span>
              <span className="text-sm text-zinc-500">from {formatMoney(item.priceCents)}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function Header() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-black text-white">
      <div className="mx-auto flex h-[72px] max-w-[1600px] items-center gap-5 px-4 sm:px-6 lg:px-8">
        <Brand />
        <nav className="ml-auto hidden items-center gap-6 lg:flex" aria-label="Primary navigation">
          {navItems.map((item, index) => (
            <div className="flex items-center gap-6" key={item.href}>
              {index > 0 && <span className="text-zinc-600">•</span>}
              <Link href={item.href} className={`nav-link ${pathname === item.href.split("?")[0] ? "text-red-500" : "text-white"}`}>{item.label}</Link>
            </div>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1 lg:ml-4">
          <SearchBox />
          <Link href="/login" className="hidden items-center gap-2 rounded-md p-2 text-sm font-bold transition hover:bg-white/10 sm:flex"><UserCircle className="size-5" /> Login</Link>
          <CartButton />
          <Dialog.Root open={mobileOpen} onOpenChange={setMobileOpen}>
            <Dialog.Trigger asChild><button type="button" className="rounded-md p-2 hover:bg-white/10 lg:hidden" aria-label="Open menu"><Menu /></button></Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Overlay className="fixed inset-0 z-50 bg-black/70" />
              <Dialog.Content className="fixed inset-y-0 left-0 z-50 w-[88vw] max-w-sm bg-black p-6 text-white shadow-2xl outline-none data-[state=open]:animate-slide-in-left motion-reduce:animate-none">
                <div className="flex items-center justify-between"><Dialog.Title asChild><Brand /></Dialog.Title><Dialog.Close className="rounded-md p-2 hover:bg-white/10" aria-label="Close menu"><X /></Dialog.Close></div>
                <div className="mt-8"><SearchBox mobile onNavigate={() => setMobileOpen(false)} /></div>
                <nav className="mt-7 flex flex-col" aria-label="Mobile navigation">
                  {navItems.map((item) => <Dialog.Close asChild key={item.href}><Link href={item.href} className="border-b border-white/10 py-4 text-2xl font-black uppercase tracking-tight hover:text-red-500">{item.label}</Link></Dialog.Close>)}
                  <Dialog.Close asChild><Link href="/login" className="mt-6 flex items-center gap-2 text-lg font-bold"><UserCircle /> Login / Account</Link></Dialog.Close>
                </nav>
                <p className="absolute bottom-6 left-6 right-6 text-xs uppercase tracking-[0.2em] text-zinc-500">Research use only · Not for human consumption</p>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
      </div>
    </header>
  );
}
