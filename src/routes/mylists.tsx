import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { BottomNavigation } from "@/components/BottomNavigation";

export const Route = createFileRoute("/mylists")({
  head: () => ({
    meta: [
      { title: "My Lists — Playnime" },
      { name: "description", content: "Your anime watchlist, what you're watching, finished series and favorites." },
      { property: "og:title", content: "My Lists — Playnime" },
      { property: "og:description", content: "Organize the anime you want to watch, are watching and love." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: MyLists,
});

type ListKey = "watchlist" | "watching" | "completed" | "favorites";
type Item = { id: number; title: string; cover: string; banner?: string; logo: string; episodes?: number; score?: number; added: number };
type Lists = Record<ListKey, Item[]>;

const KEY = "playnime_lists";
const TABS: { key: ListKey; label: string; empty: string }[] = [
  { key: "watchlist", label: "Watchlist", empty: "Save anime you want to watch next." },
  { key: "watching", label: "Watching", empty: "Track the series you're following now." },
  { key: "completed", label: "Completed", empty: "Anime you finish will live here." },
  { key: "favorites", label: "Favorites", empty: "Keep your all-time favorites close." },
];
const emptyLists = (): Lists => ({ watchlist: [], watching: [], completed: [], favorites: [] });
const BLOCK = /kids|chibi|recap|mini|petit|picture drama|digest|special|movie/i;

function readLists(): Lists {
  try { return { ...emptyLists(), ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { return emptyLists(); }
}

function MyLists() {
  const [lists, setLists] = useState<Lists>(emptyLists);
  const [tab, setTab] = useState<ListKey>("watchlist");
  const [sort, setSort] = useState<"recent" | "az">("recent");
  const [sheet, setSheet] = useState<Item | null>(null);
  const [toast, setToast] = useState("");

  useEffect(() => { setLists(readLists()); }, []);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(""), 1800); return () => clearTimeout(t); }, [toast]);

  const save = (next: Lists) => { setLists(next); localStorage.setItem(KEY, JSON.stringify(next)); };
  const inList = (id: number, k: ListKey) => lists[k].some((i) => i.id === id);
  const toggle = (item: Item, k: ListKey) => {
    const has = inList(item.id, k);
    const next = { ...lists };
    if (has) next[k] = lists[k].filter((i) => i.id !== item.id);
    else {
      if (k === "watching" || k === "completed" || k === "watchlist") {
        (["watchlist", "watching", "completed"] as ListKey[]).forEach((o) => { next[o] = next[o].filter((i) => i.id !== item.id); });
      }
      next[k] = [{ ...item, added: Date.now() }, ...next[k]];
    }
    save(next);
    setToast(has ? `Removed from ${label(k)}` : `Added to ${label(k)}`);
  };
  const label = (k: ListKey) => TABS.find((t) => t.key === k)!.label;

  const items = useMemo(() => {
    const arr = [...lists[tab]];
    return sort === "az" ? arr.sort((a, b) => a.title.localeCompare(b.title)) : arr.sort((a, b) => b.added - a.added);
  }, [lists, tab, sort]);
  const total = new Set(Object.values(lists).flat().map((i) => i.id)).size;
  const hero = lists.watching[0] || lists.watchlist[0];

  return (
    <div className="min-h-screen bg-background pb-24 text-foreground">
      <header className="relative overflow-hidden px-5 pb-6 pt-8">
        {hero?.banner && <img src={hero.banner} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30" />}
        <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/80 to-background" />
        <div className="relative">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Your library</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight">My Lists</h1>
          <div className="mt-5 grid grid-cols-4 gap-2">
            {TABS.map((t) => (
              <div key={t.key} className="rounded-xl border border-border bg-card/70 px-2 py-3 text-center backdrop-blur">
                <div className="text-xl font-extrabold">{lists[t.key].length}</div>
                <div className="mt-0.5 text-[0.625rem] font-semibold uppercase tracking-wide text-muted-foreground">{t.label}</div>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-muted-foreground">{total} anime saved</p>
        </div>
      </header>

      <div className="sticky top-0 z-20 border-b border-border bg-background/95 px-5 py-3 backdrop-blur">
        <div className="flex gap-2 overflow-x-auto [scrollbar-width:none]">
          {TABS.map((t) => (
            <button key={t.key} onClick={() => setTab(t.key)} className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold transition ${tab === t.key ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"}`}>
              {t.label}
            </button>
          ))}
        </div>
        <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
          <span>{items.length} {items.length === 1 ? "title" : "titles"}</span>
          <button onClick={() => setSort(sort === "recent" ? "az" : "recent")} className="font-semibold text-foreground">
            Sort: {sort === "recent" ? "Recently added" : "A–Z"}
          </button>
        </div>
      </div>

      <main className="px-5 pt-4">
        {items.length ? (
          <div className="grid grid-cols-3 gap-3">
            {items.map((i) => <Card key={i.id} item={i} onClick={() => setSheet(i)} fav={inList(i.id, "favorites")} />)}
          </div>
        ) : (
          <div className="flex flex-col items-center rounded-2xl border border-dashed border-border px-6 py-10 text-center">
            <div className="grid size-14 place-items-center rounded-full bg-accent text-primary">
              <svg viewBox="0 0 24 24" className="size-7 fill-none stroke-current" strokeWidth="2"><path d="M7 3.5h10c.8 0 1.5.7 1.5 1.5v16l-6.5-3.2L5.5 21V5c0-.8.7-1.5 1.5-1.5z" /></svg>
            </div>
            <h2 className="mt-4 text-lg font-bold">Nothing in {label(tab)} yet</h2>
            <p className="mt-1 text-sm text-muted-foreground">{TABS.find((t) => t.key === tab)!.empty}</p>
            <p className="mt-3 text-xs text-muted-foreground">Open any anime on Home and tap "Add to list" in its details.</p>
          </div>
        )}

      </main>

      {sheet && (
        <div className="fixed inset-0 z-50 flex items-end bg-background/70 backdrop-blur-sm" onClick={() => setSheet(null)}>
          <div className="w-full rounded-t-3xl border-t border-border bg-card p-5 pb-8" onClick={(e) => e.stopPropagation()}>
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-border" />
            <div className="flex gap-4">
              <img src={sheet.cover} alt="" className="h-32 w-24 rounded-xl object-cover" />
              <div className="min-w-0 flex-1">
                <img src={sheet.logo} alt={sheet.title} className="max-h-14 max-w-full object-contain object-left" />
                <div className="mt-3 flex gap-3 text-xs text-muted-foreground">
                  {sheet.score ? <span>★ {(sheet.score / 10).toFixed(1)}</span> : null}
                  {sheet.episodes ? <span>{sheet.episodes} episodes</span> : null}
                </div>
                <a href={`/detalhes.html?id=${sheet.id}`} className="mt-3 inline-block text-sm font-bold text-primary">View details →</a>
              </div>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-2">
              {TABS.map((t) => {
                const on = inList(sheet.id, t.key);
                return (
                  <button key={t.key} onClick={() => toggle(sheet, t.key)} className={`rounded-xl px-3 py-3 text-sm font-bold transition ${on ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"}`}>
                    {on ? "✓ " : "+ "}{t.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {toast && <div className="fixed inset-x-0 bottom-20 z-50 mx-auto w-fit rounded-full bg-foreground px-4 py-2 text-sm font-semibold text-background shadow-lg">{toast}</div>}
      <BottomNavigation active="lists" />
    </div>
  );
}

function Card({ item, onClick, fav }: { item: Item; onClick: () => void; fav?: boolean }) {
  return (
    <button onClick={onClick} className="group relative block aspect-[2/3] w-full overflow-hidden rounded-xl bg-card text-left">
      <img src={item.cover} alt={item.title} loading="lazy" className="h-full w-full object-cover transition duration-300 group-active:scale-95" />
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-background via-background/60 to-transparent" />
      <img src={item.logo} alt="" className="absolute inset-x-2 bottom-2 mx-auto max-h-[30%] max-w-[85%] object-contain" />
      {fav && <span className="absolute left-1.5 top-1.5 text-sm text-primary">♥</span>}
    </button>
  );
}
