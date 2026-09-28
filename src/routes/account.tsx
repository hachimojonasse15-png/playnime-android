import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { getFirebaseAuth } from "@/lib/firebase";
import {
  Bell,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Compass,
  Home,
  Library,
  LockKeyhole,
  LogOut,
  Mail,
  Pencil,
  Play,
  Search,
  ShieldCheck,
  UserRound,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

export const Route = createFileRoute("/account")({
  head: () => ({
    meta: [
      { title: "My Account — PlayNime" },
      { name: "description", content: "Manage your PlayNime profile, avatar and viewing preferences." },
      { property: "og:title", content: "My Account — PlayNime" },
      { property: "og:description", content: "Manage your PlayNime profile, avatar and viewing preferences." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AccountPage,
});

const PROFILE_KEY = "playnime_profile";
const ANILIST_URL = "https://graphql.anilist.co";
const LANGUAGES = ["Japanese", "English", "Português", "Español", "Français", "Italiano", "Deutsch"];

type Panel = "edit" | "avatar" | "background" | "audio" | "subtitles" | "notifications" | "email" | "password" | "privacy" | "help" | "terms" | null;
type Profile = {
  name: string;
  username: string;
  email: string;
  avatar: string;
  background: string;
  pin: boolean;
  captions: boolean;
  cellular: boolean;
  audio: string;
  subtitles: string;
  newEpisodes: boolean;
  recommendations: boolean;
};
type AnimeChoice = {
  id: number;
  title: string;
  banner: string | null;
  cover: string | null;
  characters: Array<{ id: number; name: string; image: string }>;
};

const defaultProfile: Profile = {
  name: "Otaku",
  username: "OtakuUsr",
  email: "",
  avatar: "",
  background: "",
  pin: false,
  captions: true,
  cellular: true,
  audio: "Japanese",
  subtitles: "English",
  newEpisodes: true,
  recommendations: false,
};

const CHOICES_QUERY = `
  query AccountArtwork($page: Int) {
    Page(page: $page, perPage: 12) {
      pageInfo { hasNextPage }
      media(type: ANIME, sort: POPULARITY_DESC, isAdult: false, countryOfOrigin: JP, format_in: [TV, ONA, OVA]) {
        id
        title { english romaji }
        bannerImage
        coverImage { extraLarge large }
        characters(sort: [ROLE, FAVOURITES_DESC], perPage: 6) {
          nodes { id name { full } image { large } }
        }
      }
    }
  }
`;

function readProfile(): Profile {
  if (typeof window === "undefined") return defaultProfile;
  try {
    const saved = JSON.parse(window.localStorage.getItem(PROFILE_KEY) ?? "{}") as Partial<Profile>;
    return { ...defaultProfile, ...saved };
  } catch {
    return defaultProfile;
  }
}

async function fetchChoices(page: number) {
  const response = await fetch(ANILIST_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ query: CHOICES_QUERY, variables: { page } }),
  });
  if (!response.ok) throw new Error("Artwork request failed");
  const payload = (await response.json()) as {
    data?: { Page?: { pageInfo: { hasNextPage: boolean }; media: Array<{
      id: number;
      title?: { english?: string | null; romaji?: string | null };
      bannerImage?: string | null;
      coverImage?: { extraLarge?: string | null; large?: string | null };
      characters?: { nodes?: Array<{ id: number; name?: { full?: string | null }; image?: { large?: string | null } }> };
    }> } };
  };
  const source = payload.data?.Page;
  if (!source) throw new Error("Artwork response was empty");
  return {
    hasNextPage: source.pageInfo.hasNextPage,
    items: source.media.map((anime): AnimeChoice => ({
      id: anime.id,
      title: anime.title?.english ?? anime.title?.romaji ?? "Anime",
      banner: anime.bannerImage ?? null,
      cover: anime.coverImage?.extraLarge ?? anime.coverImage?.large ?? null,
      characters: (anime.characters?.nodes ?? []).flatMap((character) =>
        character.image?.large
          ? [{ id: character.id, name: character.name?.full ?? "Anime character", image: character.image.large }]
          : [],
      ),
    })),
  };
}

function AccountPage() {
  const [profile, setProfile] = useState<Profile>(defaultProfile);
  const [ready, setReady] = useState(false);
  const [panel, setPanel] = useState<Panel>(null);
  const [draftName, setDraftName] = useState("");
  const [draftUsername, setDraftUsername] = useState("");
  const [choices, setChoices] = useState<AnimeChoice[]>([]);
  const [choicePage, setChoicePage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingChoices, setLoadingChoices] = useState(false);
  const [choiceError, setChoiceError] = useState(false);
  const [toast, setToast] = useState("");

  const navigate = useNavigate();
  useEffect(() => {
    let off = () => {};
    void getFirebaseAuth().then(async (auth) => {
      const { onAuthStateChanged } = await import("firebase/auth");
      off = onAuthStateChanged(auth, (user) => {
        if (!user) { void navigate({ to: "/welcome", replace: true }); return; }
        const saved = readProfile();
        const next = {
          ...saved,
          email: user.email ?? "",
          name: saved.name !== defaultProfile.name ? saved.name : (user.displayName ?? saved.name),
          username: saved.username !== defaultProfile.username ? saved.username : (user.displayName ?? user.email?.split("@")[0] ?? saved.username).replace(/\s+/g, "").slice(0, 18),
          avatar: saved.avatar || user.photoURL || "",
        };
        setProfile(next);
        setReady(true);
      });
    });
    return () => off();
  }, [navigate]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 1800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!panel) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPanel(null);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [panel]);

  const updateProfile = useCallback((changes: Partial<Profile>, message?: string) => {
    setProfile((current) => {
      const next = { ...current, ...changes };
      window.localStorage.setItem(PROFILE_KEY, JSON.stringify(next));
      return next;
    });
    if (message) setToast(message);
  }, []);

  const loadChoices = useCallback(async () => {
    if (loadingChoices || !hasMore) return;
    setLoadingChoices(true);
    setChoiceError(false);
    try {
      const result = await fetchChoices(choicePage);
      setChoices((current) => {
        const all = [...current, ...result.items];
        return Array.from(new Map(all.map((item) => [item.id, item])).values());
      });
      setChoicePage((current) => current + 1);
      setHasMore(result.hasNextPage && choicePage < 5);
    } catch {
      setChoiceError(true);
    } finally {
      setLoadingChoices(false);
    }
  }, [choicePage, hasMore, loadingChoices]);

  useEffect(() => {
    if ((panel === "avatar" || panel === "background") && choices.length === 0) void loadChoices();
  }, [choices.length, loadChoices, panel]);

  const openEdit = () => {
    setDraftName(profile.name);
    setDraftUsername(profile.username);
    setPanel("edit");
  };

  const saveEdit = () => {
    const name = draftName.trim();
    const username = draftUsername.trim().replace(/\s+/g, "");
    if (!name || username.length < 3) {
      setToast("Enter a name and a username with 3+ characters");
      return;
    }
    updateProfile({ name: name.slice(0, 24), username: username.slice(0, 18) }, "Profile saved");
    setPanel(null);
  };

  const logOut = async () => {
    const auth = await getFirebaseAuth();
    const { signOut } = await import("firebase/auth");
    await signOut(auth);
    window.localStorage.removeItem(PROFILE_KEY);
    void navigate({ to: "/welcome", replace: true });
  };

  const resetPassword = async () => {
    try {
      const auth = await getFirebaseAuth();
      const email = auth.currentUser?.email ?? profile.email;
      if (!email) { setToast("No email linked to this account"); return; }
      const { sendPasswordResetEmail } = await import("firebase/auth");
      auth.useDeviceLanguage();
      await sendPasswordResetEmail(auth, email, { url: `${window.location.origin}/login` });
      setToast(`Link sent to ${email}. Check Spam too.`);
    } catch (err) {
      const code = (err as { code?: string }).code ?? "";
      setToast(code === "auth/unauthorized-continue-uri" ? "Add this site to Firebase Authorized domains" : code === "auth/too-many-requests" ? "Too many tries. Wait a few minutes." : `Could not send: ${code || "unknown error"}`);
    }
  };

  const backgroundStyle = profile.background ? { backgroundImage: `url(${profile.background})` } : undefined;

  return (
    <main className="account-page">
      <header className="account-topbar">
        <b>My Account</b>
      </header>

      <section className="account-hero" style={backgroundStyle}>
        <div className="account-hero-shade" />
        <button className="profile-avatar-button" type="button" onClick={() => setPanel("avatar")} aria-label="Change avatar">
          <Avatar profile={profile} />
          <span className="profile-edit-badge"><Pencil aria-hidden="true" /></span>
        </button>
        <h1>{ready ? profile.name : "Otaku"}</h1>
        <p>@{ready ? profile.username : "OtakuUsr"}</p>
      </section>

      <AccountSection>
        <AccountRow label="Edit Profile" onClick={openEdit} />
        <ToggleRow label="Profile Pin" checked={profile.pin} onChange={() => updateProfile({ pin: !profile.pin }, profile.pin ? "Profile unlocked" : "Profile locked")} />
      </AccountSection>

      <SectionLabel>{profile.name}&apos;s Viewing Preferences</SectionLabel>
      <AccountSection>
        <AccountRow label="Audio Language" value={profile.audio} onClick={() => setPanel("audio")} />
        <AccountRow label="Subtitles / CC Language" value={profile.subtitles} onClick={() => setPanel("subtitles")} />
        <ToggleRow label="Closed Captions" checked={profile.captions} onChange={() => updateProfile({ captions: !profile.captions })} />
      </AccountSection>

      <SectionLabel>Account</SectionLabel>
      <AccountSection>
        <AccountRow label="Notifications" icon={<Bell />} onClick={() => setPanel("notifications")} />
        <AccountRow label="Email" value={profile.email || "Not connected"} icon={<Mail />} onClick={() => setPanel("email")} />
        <AccountRow label="Password" icon={<LockKeyhole />} onClick={() => setPanel("password")} />
      </AccountSection>

      <SectionLabel>App Experience</SectionLabel>
      <AccountSection>
        <ToggleRow label="Stream Using Cellular" checked={profile.cellular} onChange={() => updateProfile({ cellular: !profile.cellular })} />
      </AccountSection>

      <SectionLabel>Privacy & Support</SectionLabel>
      <AccountSection>
        <AccountRow label="Privacy choices" icon={<ShieldCheck />} onClick={() => setPanel("privacy")} />
        <AccountRow label="Need Help?" icon={<CircleHelp />} onClick={() => setPanel("help")} />
      </AccountSection>

      <button className="logout-row" type="button" onClick={() => setPanel("terms")}>
        <LogOut aria-hidden="true" /> Log Out
      </button>

      <footer className="account-footer">
        <span>PlayNime 1.0</span>
        <button type="button" onClick={() => setPanel("privacy")}>Privacy Policy</button>
        <span>·</span>
        <button type="button" onClick={() => setPanel("help")}>Support</button>
      </footer>

      <BottomNavigation onUnavailable={() => setToast("This page will be added next")} />

      {panel && (
        <Panel title={panelTitle(panel)} onClose={() => setPanel(null)} action={panel === "edit" ? <button className="panel-action" onClick={saveEdit}>Save</button> : undefined}>
          {panel === "edit" && (
            <div className="edit-profile-panel">
              <section className="account-hero account-hero-compact" style={backgroundStyle}>
                <div className="account-hero-shade" />
                <button className="background-edit-button" type="button" onClick={() => setPanel("background")} aria-label="Change background"><Pencil /></button>
                <button className="profile-avatar-button" type="button" onClick={() => setPanel("avatar")}><Avatar profile={profile} /></button>
              </section>
              <label className="account-field">Profile Name<input value={draftName} maxLength={24} onChange={(event) => setDraftName(event.target.value)} /></label>
              <label className="account-field">Username<input value={draftUsername} maxLength={18} onChange={(event) => setDraftUsername(event.target.value)} /></label>
              <p className="panel-note">Your name appears across PlayNime. Your username is used for comments.</p>
              <button className="primary-account-button" type="button" onClick={saveEdit}>Save Profile</button>
            </div>
          )}
          {panel === "avatar" && <ArtworkPicker mode="avatar" choices={choices} selected={profile.avatar} loading={loadingChoices} error={choiceError} hasMore={hasMore} onMore={loadChoices} onSelect={(avatar) => { updateProfile({ avatar }, "Avatar updated"); setPanel(null); }} />}
          {panel === "background" && <ArtworkPicker mode="background" choices={choices} selected={profile.background} loading={loadingChoices} error={choiceError} hasMore={hasMore} onMore={loadChoices} onSelect={(background) => { updateProfile({ background }, "Background updated"); setPanel(null); }} />}
          {panel === "audio" && <LanguagePicker value={profile.audio} onSelect={(audio) => { updateProfile({ audio }, "Audio language updated"); setPanel(null); }} />}
          {panel === "subtitles" && <LanguagePicker value={profile.subtitles} onSelect={(subtitles) => { updateProfile({ subtitles }, "Subtitle language updated"); setPanel(null); }} />}
          {panel === "notifications" && <div className="panel-list"><ToggleRow label="New episodes" checked={profile.newEpisodes} onChange={() => updateProfile({ newEpisodes: !profile.newEpisodes })} /><ToggleRow label="Recommendations" checked={profile.recommendations} onChange={() => updateProfile({ recommendations: !profile.recommendations })} /><p className="panel-note">Notification preferences are saved on this device.</p></div>}
          {panel === "email" && <ConnectionPanel icon={<Mail />} title={profile.email || "No email"} text="This is the email linked to your PlayNime account." />}
          {panel === "password" && <div className="connection-panel"><span><LockKeyhole /></span><h2>Change password</h2><p>We will send a secure link to {profile.email} so you can set a new password. Google accounts manage the password in Google.</p><button className="primary-account-button" type="button" onClick={resetPassword}>Send reset link</button></div>}
          {panel === "privacy" && <PrivacyPanel />}
          {panel === "help" && <HelpPanel />}
          {panel === "terms" && <LogoutConfirm onCancel={() => setPanel(null)} onConfirm={() => void logOut()} />}
        </Panel>
      )}
      {toast && <div className="account-toast" role="status">{toast}</div>}
    </main>
  );
}

function panelTitle(panel: Exclude<Panel, null>) {
  return ({ edit: "Edit Profile", avatar: "Choose Avatar", background: "Choose Background", audio: "Audio Language", subtitles: "Subtitles / CC", notifications: "Notifications", email: "Email", password: "Password", privacy: "Privacy", help: "Need Help?", terms: "Log Out" })[panel];
}

function Avatar({ profile }: { profile: Profile }) {
  return profile.avatar ? <img className="profile-avatar" src={profile.avatar} alt="Selected profile avatar" referrerPolicy="no-referrer" /> : <span className="profile-avatar profile-avatar-default"><Play aria-hidden="true" /></span>;
}

function SectionLabel({ children }: { children: React.ReactNode }) { return <h2 className="account-section-label">{children}</h2>; }
function AccountSection({ children }: { children: React.ReactNode }) { return <div className="account-section">{children}</div>; }

function AccountRow({ label, value, icon, onClick }: { label: string; value?: string; icon?: React.ReactNode; onClick: () => void }) {
  return <button className="account-row" type="button" onClick={onClick}>{icon && <span className="row-icon">{icon}</span>}<span>{label}</span>{value && <em>{value}</em>}<ChevronRight className="row-chevron" aria-hidden="true" /></button>;
}

function ToggleRow({ label, checked, onChange }: { label: string; checked: boolean; onChange: () => void }) {
  return <button className="account-row" type="button" role="switch" aria-checked={checked} onClick={onChange}><span>{label}</span><span className={`account-toggle ${checked ? "is-on" : ""}`}><i /></span></button>;
}

function Panel({ title, onClose, action, children }: { title: string; onClose: () => void; action?: React.ReactNode; children: React.ReactNode }) {
  return <div className="account-panel" role="dialog" aria-modal="true" aria-label={title}><header className="panel-header"><button className="panel-icon-button" type="button" onClick={onClose} aria-label="Go back"><ChevronLeft /></button><b>{title}</b><span className="panel-action-slot">{action}</span></header><div className="panel-body">{children}</div></div>;
}

function LanguagePicker({ value, onSelect }: { value: string; onSelect: (value: string) => void }) {
  return <div className="panel-list">{LANGUAGES.map((language) => <button className={`language-row ${language === value ? "is-selected" : ""}`} type="button" key={language} onClick={() => onSelect(language)}><span className="language-radio">{language === value && <i />}</span>{language}</button>)}</div>;
}

function ArtworkPicker({ mode, choices, selected, loading, error, hasMore, onMore, onSelect }: { mode: "avatar" | "background"; choices: AnimeChoice[]; selected: string; loading: boolean; error: boolean; hasMore: boolean; onMore: () => void; onSelect: (url: string) => void }) {
  return <div className="artwork-picker">
    <p className="panel-note">{mode === "avatar" ? "Choose a clear character portrait. More anime load as you request them." : "Choose a wide anime image for the top of your profile."}</p>
    {choices.map((anime) => {
      const images = mode === "avatar" ? anime.characters.map((character) => ({ id: character.id, name: character.name, url: character.image })) : [{ id: anime.id, name: anime.title, url: anime.banner ?? anime.cover ?? "" }].filter((item) => item.url);
      if (images.length === 0) return null;
      return <section className="artwork-group" key={`${mode}-${anime.id}`}><h3>{anime.title}</h3><div className={mode === "avatar" ? "avatar-choice-grid" : "background-choice-grid"}>{images.map((image) => <button type="button" className={`artwork-choice ${mode === "avatar" ? "is-avatar" : "is-background"} ${selected === image.url ? "is-selected" : ""}`} key={image.id} onClick={() => onSelect(image.url)} aria-label={`Choose ${image.name}`}><img src={image.url} alt={image.name} loading="lazy" referrerPolicy="no-referrer" />{selected === image.url && <span><Check /></span>}</button>)}</div></section>;
    })}
    {error && <div className="picker-message"><p>Could not load more images.</p><button type="button" onClick={onMore}>Try again</button></div>}
    {loading && <div className="loading-spinner" aria-label="Loading images" />}
    {!loading && hasMore && <button className="load-more-art" type="button" onClick={onMore}><Search /> Load more anime</button>}
  </div>;
}

function ConnectionPanel({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return <div className="connection-panel"><span>{icon}</span><h2>{title}</h2><p>{text}</p><div className="connection-status"><i /> Connected</div></div>;
}

function PrivacyPanel() {
  return <div className="text-panel"><ShieldCheck /><h2>Your profile stays private</h2><p>For now, your profile name, avatar, background and viewing choices are stored only in this browser.</p><h3>Personal information</h3><p>PlayNime does not sell the local profile information used on this page.</p><h3>Your control</h3><p>Use Log Out to remove this profile and all its saved preferences from this device.</p></div>;
}

function HelpPanel() {
  return <div className="help-panel"><p className="panel-note">Find quick answers for the Account page.</p><details><summary>My avatar or background does not load</summary><p>Check your connection and tap Load more anime. Images come from the anime catalog and need internet access.</p></details><details><summary>How do I change my profile?</summary><p>Open Edit Profile to change your name. Tap the avatar or pencil button to choose profile artwork.</p></details><details><summary>Where is my email?</summary><p>Open Email in Account to see the address linked to your account.</p></details><details><summary>What does Log Out do now?</summary><p>It signs you out and takes you back to the welcome screen.</p></details></div>;
}

function LogoutConfirm({ onCancel, onConfirm }: { onCancel: () => void; onConfirm: () => void }) {
  return <div className="logout-confirm"><span><LogOut /></span><h2>Log out of this profile?</h2><p>You will be signed out of your PlayNime account on this device.</p><button className="danger-account-button" type="button" onClick={onConfirm}>Log Out</button><button className="secondary-account-button" type="button" onClick={onCancel}>Cancel</button></div>;
}

function BottomNavigation({ onUnavailable }: { onUnavailable: () => void }) {
  return <nav className="bottom-nav" aria-label="Primary navigation"><button type="button" onClick={onUnavailable}><Home /><span>Home</span></button><button type="button" onClick={onUnavailable}><Library /><span>My Lists</span></button><Link to="/"><Compass /><span>Browse</span></Link><Link className="is-active" to="/account"><UserRound /><span>Account</span></Link></nav>;
}