<div align="center">

<img src="docs/assets/hero.png?v=0.8.0" width="100%" alt="Antigrative Dashboard: Real-time inline metrics next to the input">

# Antigrative Dashboard

**Native Performance & Quota Dashboard for Google Antigravity**<br>
Monitor real-time token throughput (tok/s), cache hit rate, context occupancy, and account quotas directly in the model selector row.

[![Version 0.8.22](https://img.shields.io/badge/version-0.8.22-91adff?style=flat-square&labelColor=252936)](CHANGELOG.md)
[![Platforms](https://img.shields.io/badge/host-Windows%20%7C%20Linux%20%7C%20macOS-83d8b9?style=flat-square&labelColor=252936)](COMPATIBILITY.md)
[![Antigravity 2.21.1 / 2.22.0](https://img.shields.io/badge/Antigravity-2.21.1%20%2F%202.22.0-c5a0ff?style=flat-square&labelColor=252936)](COMPATIBILITY.md)
[![MIT](https://img.shields.io/badge/license-MIT-d4d9e6?style=flat-square&labelColor=252936)](LICENSE)

[⚡️ Quick Install](#-quick-install) · [✨ Features](#-features) · [🛠 Management](#-management) · [💻 Multi-Host](#-multi-host-support) · [FAQ](#-faq) · [中文文档](README.md)

</div>

---

## ⚡️ Quick Install

Zero third-party dependencies (requires Python 3.10+). Run one command in your terminal to automatically install and enable:

### macOS / Linux
```bash
curl -fsSL https://raw.githubusercontent.com/moumouye/antigrative-dashboard/main/install.py | python3
```

### Windows (PowerShell)
```powershell
irm https://raw.githubusercontent.com/moumouye/antigrative-dashboard/main/install.ps1 | iex
```

> **After Installation**: Fully quit and reopen the Antigravity application. Open any conversation, and the status bar will appear right beside the model selector.

<details>
<summary><strong>Prefer manual cloning or offline setup? Click to expand</strong></summary>

```bash
git clone https://github.com/moumouye/antigrative-dashboard.git
cd antigrative-dashboard
python manage.py install   # Use python3 on Linux / macOS
```
</details>

---

## 📸 Preview

<table>
<tr><th width="50%">Generation Speed & Token Cache</th><th width="50%">Context & Multi-Model Quotas</th></tr>
<tr>
<td width="50%" valign="top">
  <img src="docs/assets/speed.png?v=0.8.0" width="100%" alt="Speed detail card"><br>
  <img src="docs/assets/widget.png?v=0.8.0" width="100%" alt="Token usage and cache detail card">
</td>
<td width="50%" valign="top">
  <img src="docs/assets/context.png?v=0.8.0" width="100%" alt="Context and quota detail card">
</td>
</tr>
</table>

<table>
<tr><th width="50%">Today Hourly Activity &amp; Merged Model Tiers</th><th width="50%">7-Day Weekly Breakdown</th></tr>
<tr>
<td width="50%" valign="top">
  <img src="docs/assets/usage-overview.png?v=0.8.23" width="100%" alt="Today hourly activity and merged model tier sub-rows">
</td>
<td width="50%" valign="top">
  <img src="docs/assets/usage-details.png?v=0.8.23" width="100%" alt="7-day weekly model usage stacked bar chart">
</td>
</tr>
<tr><th colspan="2">Annual 4×3 Monthly Matrix &amp; Historical Model Folding</th></tr>
<tr>
<td colspan="2" align="center">
  <img src="docs/assets/usage-all.png?v=0.8.23" width="76%" alt="Annual 4x3 monthly card matrix with folded historical models">
</td>
</tr>
</table>

---

## ✨ Features

- **🚀 Real-Time Performance**: Accurately tracks weighted tokens per second (tok/s), current request speed, time-to-first-token (TTFT), and tool invocation duration.
- **📊 Precise Quota Tracking**: Distinguishes 5-hour and weekly quotas across Gemini and Claude/GPT models; uniquely identifies dedicated Gemini 4 Argon quotas with live reset countdown timers.
- **🎯 Deep Cache Transparency**: DSH-style display of uncached inputs, cache reads, and output tokens, providing clear visibility into prompt cache hit rates.
- **📈 Unified Single-Page Usage Dashboard**: One click opens a unified analytics modal with **Today / Week / Month / All-time** scopes and a calendar date jump:
  - **Today-First + Zero-Click Cumulative Strip**: Opens directly on today's KPIs, hourly stacked chart, and model breakdown, paired with a compact one-line all-time summary bar;
  - **Focused Natural Windows & 4×3 Monthly Matrix**: Week view renders a crisp 7-day Mon–Sun chart, Month view splits into 4–5 calendar weeks, and All-time view presents a 4×3 annual monthly card matrix;
  - **Merged Model Tiers & Solo Component Filtering**: Automatically merges same-priced `High / Medium / Low / Thinking` variants with inline expandable sub-rows; click `Uncached input / Cache read / Output` to isolate a single component (click again to restore), while older low-usage models fold cleanly in All-time view.
- **🎨 Adaptive User Experience**:
  - **Themes & Languages**: Seamlessly adapts to Antigravity light/dark themes; supports English, Simplified Chinese, and Traditional Chinese with saved preferences.
  - **Compact Mode**: Automatically condenses into clean clickable icons on narrow windows without obstructing inputs or conversation controls.
- **🔒 Private & Local**: Communicates exclusively via localhost/loopback interfaces and stores metrics locally; never sends prompts or tokens to external services.

---

## 🛠 Management

Run management commands from your dashboard source folder (default: `~/.gemini/antigrative-dashboard`):

| Action | Command | Description |
| :--- | :--- | :--- |
| **Inspect Status** | `python manage.py status` | Check installation path, integration mode, CDP bootstrap, and health |
| **Setup / Repair CDP** | `python manage.py setup-cdp` | Reconfigure shared non-invasive CDP launcher (macOS Launcher / Win shortcuts) |
| **Disable** | `python manage.py disable` | Temporarily disable the widget on next poll |
| **Enable** | `python manage.py enable` | Re-enable the widget in conversation views |
| **Uninstall** | `python manage.py uninstall` | Safely remove the plugin and restore configuration (backups preserved) |

> *Note: Use `python3` on Linux / macOS.*

---

## 💻 Multi-Host Support

### 1. Antigravity IDE (Standalone)
Provides a dedicated VSIX extension tailored for Antigravity Standalone IDE:
- Install directly from the IDE Extensions menu using **Install from VSIX…** via the [latest release](https://github.com/moumouye/antigrative-dashboard/releases/latest).
- See the [IDE Installation & Diagnostics Guide](ide/README.md) for details.

### 2. Antigravity CLI Status Line
Adds a compact terminal status line for the official `agy` CLI (tok/s, cache hit %, quota color bars):
```bash
python manage.py install-cli   # Install the CLI adapter
```
![Antigravity CLI Status Line Preview](docs/assets/cli-conversation.png?v=0.8.4-cli-1)
- See the [CLI Configuration & Usage Guide](docs/CLI.md) for details.

---

## ❓ FAQ

<details>
<summary><strong>Q: The status bar does not appear after installation? (Loopback CDP Bootstrap)</strong></summary>

Recent Antigravity desktop builds disable remote debugging by default unless `--remote-debugging-port` is passed at startup. The installer configures a **shared, non-invasive external CDP bootstrap (`compat/cdp_bootstrap.py`)** without touching `Antigravity.app` or `resources/app.asar`:
1. **macOS**: Installs a login agent (`com.moumouye.antigravity-cdp`) and `/Applications/Antigravity Launcher.app`. After quitting Antigravity, launch via **Antigravity Launcher** (consider replacing the original Dock icon with it).
2. **Windows**: Appends `--remote-debugging-port=0 --remote-debugging-address=127.0.0.1` to Antigravity shortcuts on Desktop, Start Menu, and Taskbar. If a pinned taskbar shortcut uses stale cached args, unpin and re-pin it from Desktop; after major client updates, run `python manage.py setup-cdp` to re-apply.
3. Run `python manage.py status` to verify `cdpBootstrap.cdpReady` is `true`.
</details>

<details>
<summary><strong>Q: Does this modify Antigravity core files?</strong></summary>

No. The plugin uses a standard Sidecar attachment via the local renderer debugging endpoint. **It does not modify the `resources/app.asar` archive**.
</details>

<details>
<summary><strong>Q: Do I need to reinstall after an Antigravity app update?</strong></summary>

No. The plugin files reside safely in your user configuration directory. The runtime reconnects automatically after application updates, preserving all statistics and settings.
</details>

---

## 💡 Attribution & Background

- This project was originally forked from **YOU-SHOULD-KNOW-ME/antigrative-dashboard**.
- Following the removal of the original author's GitHub account and repository, this repository now serves as the **canonical upstream** for ongoing architectural refactoring, multi-host support, and long-term maintenance.
- Sincere thanks to the original author for the initial inspiration and foundation.

---

## 📄 License

Distributed under the [MIT License](LICENSE).<br>
Maintained and actively developed by [moumouye/antigrative-dashboard](https://github.com/moumouye/antigrative-dashboard).
