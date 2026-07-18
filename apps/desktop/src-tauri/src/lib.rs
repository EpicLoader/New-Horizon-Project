// Nexus desktop shell — Tauri 2 entry.
// The entire UI is the web bundle (React). Rust side hosts native capabilities:
// custom window decorations, global hotkeys, tray, autoupdate, secure IPC.
// Commands are kept minimal in Phase 0; expanded per docs/18-roadmap.md.

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .run(tauri::generate_context!())
        .expect("error while running Nexus");
}
