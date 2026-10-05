import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

type Props = { active: "home" | "browse" | "account"; avatar?: string; onLists?: () => void };

export function BottomNavigation({ active, avatar, onLists }: Props) {
  const [storedAvatar, setStoredAvatar] = useState("");
  useEffect(() => {
    const syncAvatar = () => {
      try {
        const profile = JSON.parse(localStorage.getItem("playnime_profile") || "{}");
        setStoredAvatar(typeof profile.avatar === "string" ? profile.avatar : "");
      } catch { setStoredAvatar(""); }
    };
    syncAvatar();
    window.addEventListener("storage", syncAvatar);
    window.addEventListener("pageshow", syncAvatar);
    return () => {
      window.removeEventListener("storage", syncAvatar);
      window.removeEventListener("pageshow", syncAvatar);
    };
  }, []);
  const photo = avatar ?? storedAvatar;
  return (
    <nav className="bottom-nav" aria-label="Primary navigation">
      <a href="/home.html" className={active === "home" ? "is-active" : ""} aria-current={active === "home" ? "page" : undefined}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11l9-8 9 8" /><path d="M5 10v10h14V10" /></svg><span>Home</span>
      </a>
      <Button variant="ghost" className="nav-control h-full flex-col gap-1 rounded-none p-0 text-[0.625rem] font-semibold [&_svg]:size-5" onClick={onLists} aria-label="My Lists">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.5h10c.8 0 1.5.7 1.5 1.5v16l-6.5-3.2L5.5 21V5c0-.8.7-1.5 1.5-1.5z" /></svg><span>My Lists</span>
      </Button>
      <Link to="/" className={active === "browse" ? "is-active" : ""} aria-current={active === "browse" ? "page" : undefined}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></svg><span>Browse</span>
      </Link>
      <Link to="/account" className={active === "account" ? "is-active" : ""} aria-current={active === "account" ? "page" : undefined}>
        {photo ? <img className="nav-avatar" src={photo} alt="" referrerPolicy="no-referrer" /> : <svg className="nav-avatar nav-avatar-default" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="20" /><circle className="avatar-person" cx="20" cy="15" r="7" /><path className="avatar-person" d="M6 36c2-8 8-12 14-12s12 4 14 12" /></svg>}
        <span>Account</span>
      </Link>
    </nav>
  );
}