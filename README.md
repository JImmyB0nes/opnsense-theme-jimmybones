# JimmyBones – a modern theme for OPNsense

**JimmyBones** is a modern dark theme for the OPNsense web GUI, styled after
[jimmybones.de](https://jimmybones.de/). It uses anthracite surfaces, an orange `#ff6a33` accent with an amber
gradient, Space Grotesk, rounded cards and a subtle network pattern. A light variant, a settings page,
live stats, notifications and more are included. Everything installs as a regular OPNsense plugin
(`os-theme-jimmybones`).

Built for OPNsense 26.x.

![Dashboard](screenshots/dashboard.png)

<table>
  <tr>
    <td width="50%"><img src="screenshots/dashboard-light.png" alt="Light mode"><br><sub>Light mode</sub></td>
    <td width="50%"><img src="screenshots/rules.png" alt="Firewall rules"><br><sub>Colour-coded firewall rules and the rules submenu</sub></td>
  </tr>
  <tr>
    <td><img src="screenshots/settings.png" alt="Theme settings"><br><sub>Theme settings</sub></td>
    <td><img src="screenshots/form.png" alt="Forms"><br><sub>Forms with clear section headers</sub></td>
  </tr>
  <tr>
    <td><img src="screenshots/login.png" alt="Login"><br><sub>Login with clock, hostname and optional WAN status</sub></td>
    <td align="center"><img src="screenshots/mobile.png" alt="Mobile" width="240"><br><sub>Phone layout</sub></td>
  </tr>
</table>

## Features

**Look and feel**
- Dark (`JimmyBones`) and light (`JimmyBonesLight`) variant. The sun/moon button in the header switches between
  them. Automatic mode (follows your device) and **scheduled switching** (configurable dark/light times, e.g.
  `20:00`–`07:00`) can be chosen on the settings page.
- **Dark palettes:** choose between **Ember** (anthracite), **Glass** (translucent with ambient glow) and **Carbon**
  (pure black, flat) right from the settings page.
- **German & English UI + 12/24 h clock:** all theme-injected texts (greetings, login status, live bar, toasts, wall
  mode, tooltips) follow the OPNsense GUI language by default, or can be pinned to German/English and 24-hour/12-hour
  clock format on the settings page (also applies on the login screen before login).
- Modern sidebar menu, cards, tabs, tables, forms, dialogs and a styled login page
- Charts and gauges in theme colours. Gauges turn amber at 80 % and red at 90 %.
- IP and MAC addresses and ports in JetBrains Mono
- Coloured log levels: error and critical in red, warning in amber, notice in blue, debug dimmed
- Colour-coded firewall rules: pass, block, reject and match, with disabled rules dashed
- Phone and tablet layout with a menu drawer, larger tap targets and swipeable tabs
- Respects "reduce motion" in the operating system
- **Accent colour:** Ember (orange), Ocean, Emerald, Violet, Crimson, Teal, Amber or any custom colour. In light
  mode the colour is darkened automatically to keep text readable.
- **Compact density:** an optional compact layout with tighter table rows, boxes and forms, so more rules, logs
  and settings fit on screen.

**Productivity**
- **Live bar** in the header showing load, memory and WAN throughput with a sparkline. Hover for details: load
  1/5/15 min, uptime, ARC, the current, average and peak WAN throughput, and a sparkline for every interface.
- **Pending changes:** pages with saved but not yet applied changes are listed in the header until you apply them
- **Status in the browser tab:** the tab icon gets a red dot when a gateway is offline, a yellow one when degraded
- **Widget KPIs:** CPU, memory, disk, swap, mbuf, states, traffic and gateways show their value, a ▲/▼ trend
  and a status colour in the widget header
- **Dashboard:** collapse any widget to its header (click the arrow or double-click the title, remembered per
  browser), a **wall mode** for a monitor (full screen, no menu, large clock, keeps the screen awake, Esc to leave,
  bookmarkable as `/#kiosk`), numbers that count up smoothly, and overview tiles for CPU, memory, WAN, gateways,
  disk, uptime and states on phones
- **Status dots in the menu** for available firmware updates and for gateways that are degraded or offline
- **Toast notifications** for "Saved", "Changes applied" and errors. Input errors appear without a modal
  dialog and the page jumps to the first invalid field.
- **Tables:** sticky headers, row hover and a copy button for IPs, MACs, ports and aliases. The command column
  grows automatically when its buttons do not fit. Since 1.12 tables use tabular figures (numbers line up across
  rows), clearer zebra striping, a stronger header line, hover and selection colours that follow the accent colour,
  opaque frozen Tabulator columns, tidier bootgrid/Tabulator toolbars and subtle edge shadows that show when a
  table can be scrolled sideways. Content boxes clip with overflow: clip, which keeps the rounded corners without
  breaking sticky headers; dropdown menus still open freely.
- **1.12.1:** fixed sticky table headers that floated over the first rows of tables inside scrollable
  containers (for example Intrusion Detection, Download, Rulesets). Tabulator headers now stick to the top
  of the table, and form tables, nested tables, bootgrid tables and tables inside .table-responsive are never sticky.
- **Firewall Live View (1.13):** balanced column widths so full timestamps with seconds, Interface and Protocol are
  not cut off, subtle translucent row tints with a crisp left accent stripe instead of heavy solid fills, monospace
  tabular numerals for Time/Source/Destination, semantic action labels and cleaner filter/options bar spacing.
- Loading skeletons instead of spinners, and smooth page transitions (View Transitions)
- **Keyboard shortcuts:** `Ctrl+K` (`⌘K` on Mac) or `/` jumps to the menu search
- A pulsing **Apply** button while changes are pending
- **Firewall → Rules as a submenu:** Floating, one entry per interface and "All rules"

**Branding and app**
- **Custom logo:** upload your own logo (dark mode, optionally light mode) and icon. JimmyBones stays the default.
- **Installable as an app (PWA)** with a configurable app name
- **Login page:** show/hide password, Caps Lock warning, loading state on the login button, a short shake after a
  wrong password, a greeting by time of day and a background that slowly changes its colour with the time of day
- **Login status** (optional, off by default): a compact panel below the login form with a summary
  ("All systems normal", warnings, problems) and hostname beside the IP pill. Click it to see a balanced grid of tiles
  for WAN, gateways online, uptime, firmware updates, reboot required, CPU temperature, load, memory and disk usage.
  By default it is only shown to clients from your internal networks.

## Installation

Run these commands as root on the firewall. Use SSH, or option **8) Shell** in the console menu.

```sh
pkg install -y git
git clone https://github.com/JImmyB0nes/opnsense-theme-jimmybones.git /root/theme-jimmybones
sh /root/theme-jimmybones/install.sh
```

On its first run, the script fetches the official plugin build system (`opnsense-code plugins`). It then
builds a real `os-theme-jimmybones` package with `make upgrade` and installs it. Afterwards the plugin is
listed as installed under **System → Firmware → Plugins**.

Next, go to **System → Settings → General → Theme**, select **JimmyBones**, save and reload the page
with `Ctrl+F5`.

### Updating

```sh
cd /root/theme-jimmybones && git pull && sh install.sh
```

Installing or updating the plugin makes browsers fetch the new theme files automatically. If a page still looks
outdated, reload it with `Ctrl+F5`. The theme survives OPNsense updates. If something looks odd after a
major OPNsense upgrade, run `install.sh` again.

### Uninstalling

First switch the theme back to `opnsense` under **System → Settings → General**, then run:

```sh
pkg delete os-theme-jimmybones
```

This also removes the rules submenu, the settings page and any uploaded logos.

## Settings

The settings page is under **System → Settings → JimmyBones Theme**:

- **Features:** switch each extra on or off: live bar, status dots, toasts, page transitions, animations, KPIs,
  table tools, monospace, log colours, keyboard shortcuts and the rules submenu
- **Login and app:** login status, app installation and the app name
- **Colours & schedule:** dark palette (Ember, Glass, Carbon), density (Normal or Compact), language (Auto, Deutsch,
  English), clock format (Auto, 24-hour, 12-hour), accent colour and scheduled dark/light start times. Changing
  palette, density, language or clock format is previewed live on the settings page.
- **Appearance in this browser:** dark, light, automatic (follows the device), scheduled (uses the configured times)
  or the system theme. This choice is stored in the browser, so every device can have its own.
- **Logo and icon:** PNG, JPG, WebP or GIF up to 256 KB.
  - Logo: ideally about 390 × 96 px with a transparent background.
  - Icon: square, at least 192 × 192 px.
  - **Default** restores the JimmyBones images.

Settings are stored in the OPNsense configuration and are therefore part of your backups. **Save and apply**
writes the public theme files to `/usr/local/opnsense/www/themes/JimmyBones/build/custom/` and reloads the page.

> **Note:** the login page can be opened without logging in. With "internal networks only" (on by default) the
> status is only sent to clients from the subnets of your internal interfaces (no gateway, no DHCP/PPPoE uplink)
> and localhost. Everyone else gets a plain login page. The status data is kept outside the web root in
> `/var/run/jimmybones-status.json` and served by `/jimmybones-status.php`.

**Installing as an app**

| Platform | How |
|---|---|
| Chrome or Edge on desktop | Click the install icon in the address bar |
| Android | Menu → "Install app" |
| iPhone or iPad (Safari) | Share → "Add to Home Screen" |

Browsers only offer this if the firewall has a valid, trusted HTTPS certificate, for example via ACME or
Let's Encrypt.

## Customising

The sources are in `src/opnsense/www/themes/JimmyBones/assets/stylesheets/`:

| File | Contents |
|---|---|
| `palettes/_ember.scss` | colours, radii and shadows (dark) |
| `palettes/_light.scss` | colours of the light variant |
| `_jimmybones.scss` | main style layer: header, sidebar, cards, tables, forms, dashboard |
| `_jb-extras.scss` | animations, forms, rule colours, mobile, login |
| `_jb-features.scss` | toasts, live bar, KPIs, status dots, tables, skeletons, login status |
| `_jb-variables.scss` | Bootstrap 3 variables |

Other parts of the plugin:

| Path | Purpose |
|---|---|
| `src/opnsense/www/themes/JimmyBones/build/js/theme.js` | chart colours, light/dark switch, settings, live bar, KPIs, toasts, copy, status dots, login |
| `src/opnsense/mvc/app/models/OPNsense/JimmyBones/Menu/Menu.php` | Firewall → Rules submenu |
| `src/opnsense/mvc/app/*/OPNsense/JimmyBones/` | settings page (model, API, form, view) |
| `src/opnsense/scripts/OPNsense/JimmyBones/jimmybones.php` | writes the logos, `settings.json`, the app manifest and the login status |

Rebuild the CSS with Dart Sass **1.x** (`npm i -g sass@^1.90.0` — Dart Sass 2.x is incompatible with the bundled Bootstrap 3 Sass mixins):

```sh
./build.sh          # builds JimmyBonesLight + JimmyBones (ember, glass, carbon) and updates BUILD_ID
./build.sh glass    # builds a single variant only: ember | glass | carbon | light
```

This writes `build/css/*.css` for all variants and syncs `theme.js`. Then run `install.sh` again on the firewall.

### Releases & CI

A Forgejo Actions workflow (`.forgejo/workflows/ci.yml`) validates PHP, XML, JS, shell scripts and verifies that committed CSS matches the SCSS sources with pinned Dart Sass `1.90.0`. Pushing a `v*` tag triggers `.forgejo/workflows/release.yml`, which publishes a release tarball and `SHA256SUMS`. To build a `.pkg` directly on OPNsense, run `sh install.sh` (or `make package PLUGIN_DEVEL=` inside `/usr/plugins/misc/theme-jimmybones`).

## Licenses

- JimmyBones theme: BSD 2-Clause, see [LICENSE](LICENSE)
- Base styles from OPNsense core: BSD 2-Clause
- Space Grotesk: SIL Open Font License 1.1, see `src/opnsense/www/themes/JimmyBones/build/fonts/LICENSE-SpaceGrotesk.txt`
- JetBrains Mono: SIL Open Font License 1.1, see `src/opnsense/www/themes/JimmyBones/build/fonts/LICENSE-JetBrainsMono.txt`
- Logo: jimmybones.de
