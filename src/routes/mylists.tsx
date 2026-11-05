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
type Item = {
  id: number;
  title: string;
  cover: string;
  banner?: string;
  logo: string;
  episodes?: number;
  score?: number;
  year?: number;
  added: number;
};
type Lists = Record<ListKey, Item[]>;

const KEY = "playnime_lists";
const TABS: { key: ListKey; label: string; empty: string }[] = [
  { key: "watchlist", label: "Watchlist", empty: "Anime you want to watch will live here." },
  { key: "watching", label: "Watching", empty: "Series you follow now will live here." },
  { key: "completed", label: "Completed", empty: "Anime you finish will live here." },
  { key: "favorites", label: "Favorites", empty: "Your all-time favorites will live here." },
];
const emptyLists = (): Lists => ({ watchlist: [], watching: [], completed: [], favorites: [] });

function readLists(): Lists {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || "{}");
    const out = emptyLists();
    TABS.forEach(({ key }) => {
      if (Array.isArray(raw[key])) out[key] = raw[key] as Item[];
    });
    return out;
  } catch {
    return emptyLists();
  }
}

function detalhesHref(item: Item) {
  return `/detalhes.html?id=${item.id}`;
}

function MyLists() {
  const [lists, setLists] = useState<Lists>(emptyLists);
  const [tab, setTab] = useState<ListKey>("favorites");
  const [toast, setToast] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setLists(readLists());
    setReady(true);
  }, []);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 1800);
    return () => clearTimeout(t);
  }, [toast]);

  const sync = (next: Lists) => {
    setLists(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* armazenamento cheio */
    }
  };
  const removeFrom = (item: Item) => {
    const next = emptyLists();
    TABS.forEach(({ key }) => {
      next[key] = lists[key].filter((i) => i.id !== item.id);
    });
    sync(next);
    setToast(`Removed "${item.title}"`);
  };
  useEffect(() => {
    const onStorage = () => setLists(readLists());
    window.addEventListener("storage", onStorage);
    window.addEventListener("pageshow", onStorage);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("pageshow", onStorage);
    };
  }, []);

  const items = useMemo(
    () => [...lists[tab]].sort((a, b) => b.added - a.added),
    [lists, tab],
  );

  return (
    <div className="min-h-screen bg-background pb-24 text-foreground">
      <header className="px-5 pb-4 pt-7">
        <h1 className="text-3xl font-extrabold tracking-tight">My Lists</h1>
        <div className="mt-4 flex gap-2 overflow-x-auto [scrollbar-width:none]">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold transition ${
                tab === t.key
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-secondary-foreground"
              }`}
            >
              {t.label} · {lists[t.key].length}
            </button>
          ))}
        </div>
      </header>

      <main className="px-5 pt-2">
        {ready && items.length ? (
          <div className="flex flex-col gap-2.5">
            {items.map((i) => (
              <Row key={`${tab}-${i.id}`} item={i} onRemove={() => removeFrom(i)} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center rounded-2xl border border-dashed border-border px-6 py-12 text-center">
            <div className="grid size-14 place-items-center rounded-full bg-accent text-primary">
              <svg viewBox="0 0 24 24" className="size-7 fill-none stroke-current" strokeWidth="2">
                <path d="M7 3.5h10c.8 0 1.5.7 1.5 1.5v16l-6.5-3.2L5.5 21V5c0-.8.7-1.5 1.5-1.5z" />
              </svg>
            </div>
            <h2 className="mt-4 text-lg font-bold">Nothing in {TABS.find((t) => t.key === tab)!.label} yet</h2>
            <p className="mt-1 text-sm text-muted-foreground">{TABS.find((t) => t.key === tab)!.empty}</p>
            <p className="mt-3 text-xs text-muted-foreground">
              Open an anime on Home or Browse and tap "My Lists" in its details.
            </p>
          </div>
        )}
      </main>

      {toast && (
        <div className="fixed inset-x-0 bottom-20 z-50 mx-auto w-fit max-w-[80%] truncate rounded-full bg-foreground px-4 py-2 text-sm font-semibold text-background shadow-lg">
          {toast}
        </div>
      )}
      <BottomNavigation active="lists" />
    </div>
  );
}

function Row({ item, onRemove }: { item: Item; onRemove: () => void }) {
  const meta = [item.year ? String(item.year) : "", item.episodes ? `${item.episodes} episodes` : ""]
    .filter(Boolean)
    .join(" • ");
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-border bg-card/70 p-2.5">
      <a
        href={detalhesHref(item)}
        className="flex min-w-0 flex-1 items-center gap-3 text-left"
        aria-label={`Open ${item.title} details`}
      >
        <span className="relative block h-20 w-14 shrink-0 overflow-hidden rounded-xl bg-card">
          {item.cover ? (
            <img src={item.cover} alt="" loading="lazy" className="h-full w-full object-cover" referrerPolicy="no-referrer" />
          ) : null}
          {item.logo ? (
            <img src={item.logo} alt="" loading="lazy" className="absolute inset-x-1 bottom-1 mx-auto max-h-4 max-w-[85%] object-contain" referrerPolicy="no-referrer" />
          ) : null}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-bold">{item.title}</span>
          {meta ? <span className="mt-0.5 block text-xs text-muted-foreground">{meta}</span> : null}
        </span>
      </a>
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${item.title} from My Lists`}
        className="grid size-10 shrink-0 place-items-center rounded-full text-foreground transition active:scale-90"
      >
        <svg viewBox="0 0 24 24" className="size-6 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M7 3.5h10c.8 0 1.5.7 1.5 1.5v16l-6.5-3.2L5.5 21V5c0-.8.7-1.5 1.5-1.5z" />
        </svg>
      </button>
    </div>
  );
}
