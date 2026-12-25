# Audit and implementation plan · 2026-12-24

## Starting point
The supplied offline archive is a static HTML/CSS/JS application with no dependency manifest, source history, CI or deployment config. The live home page was reachable (HTTP 200) and uses fetched and embedded metadata. Offline HTML embeds both catalogue and transcripts and duplicates standalone JSON. The archive expands to 149,596,233 bytes, including 55 MP3s across three units (11/10/34), 66 JPEGs and three incomplete-looking audio files. All track IDs resolve to transcript entries and all referenced audio and page paths exist. No cue boundaries are supplied.

The existing player uses HTMLAudioElement, metadata preloading, manual completion, current track and done IDs in localStorage, keyboard commands, rate selection, repeat, search, transcript cleaning, role colours and zoomable scans. Grouping depends on numeric ID ranges. The narrow layout stacks navigation ahead of content at 760px. List HTML interpolates trusted metadata, unsafe for arbitrary imports. Other risks include eager duplicate text parsing, stale completion IDs, swallowed storage failures, broad hotkeys and missing per-track resume. The public site and offline archive are distinct snapshots. No matching source repository was identified by exact-name search in the available GitHub connection. No claim about unobserved history or deployment settings is possible.

## Execution sequence
1. Start an isolated branch with no upstream or legacy assets. Keep the private archive intact. Preserve the static architecture, native media element and original track/page semantics, move private data behind a local importer.
2. Define versioned course and progress data, validate untrusted inputs and keep local media in IndexedDB. Handle untimed text without estimation.
3. Build responsive trilingual practice, recording and library views. Test seeking, loops, study counters and restoration.
4. Generate original demo material, verify boundaries from rendered audio, capture real screens and run automated checks on a subpath build.
5. Audit tracked files and commit metadata. Document deployment and require explicit approval of the manifest, license and visibility before publishing. Do not modify production.
