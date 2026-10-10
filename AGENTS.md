<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Account sign-in uses the user's Firebase project (email/password + Google) via src/lib/firebase.ts, loaded lazily client-side; viewing preferences stay in browser storage.
- Source account avatar and background choices live from AniList rather than maintaining a small hardcoded asset list, so the selection stays broad and high quality.
- Home catalog updates are cached for the next visit and never repaint an already-visible carousel; media, English logos, and text are prepared before reveal to prevent visible swaps.
- Validate catalog caches before reuse or replacement and recover empty API results through retries and the filtered fallback; never relax anime restrictions during recovery.
- Persist the resolved Firebase profile in the shared browser profile record; navigation and the static Home refresh avatars on storage and page restoration events.
- Browse and Account share BottomNavigation, matching the static Home bar; keep its icon shapes and semantic navigation tokens aligned to prevent visual drift.
- Home assigns each media identity to only one section and retains prepared image objects for the document lifetime; reveal complete rows independently to avoid blocking opening on offscreen media.
- Home prefers AniList extraLarge covers and versions rendered snapshots when image selection or carousel markup changes, so saved visits cannot restore obsolete low-resolution media or layouts.
