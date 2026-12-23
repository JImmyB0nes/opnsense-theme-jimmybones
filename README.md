<p align="center">
  <picture>
    <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/JImmyB0nes/opnsense-theme-jimmybones/main/docs/brand/banner-narrow-dark.svg">
    <source media="(max-width: 600px)" srcset="https://raw.githubusercontent.com/JImmyB0nes/opnsense-theme-jimmybones/main/docs/brand/banner-narrow-light.svg">
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/JImmyB0nes/opnsense-theme-jimmybones/main/docs/brand/banner-dark.svg">
    <img src="https://raw.githubusercontent.com/JImmyB0nes/opnsense-theme-jimmybones/main/docs/brand/banner-light.svg" alt="JimmyBones for OPNsense. Web GUI theme with three dark palettes, a light mode, dashboard widgets and a phone layout." width="100%">
  </picture>
</p>

<p align="center">
  <a href="https://github.com/JImmyB0nes/opnsense-theme-jimmybones/releases/latest"><img src="https://img.shields.io/github/v/release/JImmyB0nes/opnsense-theme-jimmybones?style=flat-square&labelColor=2b2e36&color=ff6a33&label=release" alt="Latest release"></a>
  <a href="https://github.com/JImmyB0nes/opnsense-theme-jimmybones/releases"><img src="https://img.shields.io/github/downloads/JImmyB0nes/opnsense-theme-jimmybones/total?style=flat-square&labelColor=2b2e36&color=ff6a33&label=downloads" alt="Release downloads"></a>
  <a href="https://opnsense.org/"><img src="https://img.shields.io/badge/OPNsense-25.x%20%7C%2026.x-ff6a33?style=flat-square&labelColor=2b2e36" alt="OPNsense: 25.x | 26.x"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-BSD--2--Clause-ff6a33?style=flat-square&labelColor=2b2e36" alt="license: BSD-2-Clause"></a>
  <a href="https://git.jimmybones.de/jimmybones/opnsense-theme-jimmybones"><img src="https://img.shields.io/badge/mirror-Forgejo-ff6a33?style=flat-square&labelColor=2b2e36&logo=forgejo&logoColor=white" alt="mirror: Forgejo"></a>
  <img src="https://komarev.com/ghpvc/?username=JImmyB0nes&repo=opnsense-theme-jimmybones&label=views&color=ff6a33&style=flat-square" alt="README views">
</p>

<p align="center">
  <a href="#highlights">Highlights</a> ·
  <a href="#screenshots">Screenshots</a> ·
  <a href="#features">Features</a> ·
  <a href="#installation">Installation</a> ·
  <a href="#settings">Settings</a> ·
  <a href="#development">Development</a>
</p>

<div align="center">

<img src="screenshots/dashboard-v3.png" alt="JimmyBones dashboard in the Ember dark palette" width="100%">

<sub>Dashboard · Ember dark palette · v1.13.0</sub>

</div>

**JimmyBones** is a modern theme for the OPNsense web GUI, styled after
[jimmybones.de](https://jimmybones.de/). It uses anthracite surfaces, an orange `#ff6a33` accent with an amber
gradient, Space Grotesk, rounded cards and a subtle network pattern. A light variant, three dark palettes, a
settings page, live stats, notifications and more are included. Everything installs as a regular OPNsense plugin
(`os-theme-jimmybones`).

## Highlights

| | |
|---|---|
| **3 dark palettes + light mode** | **Ember** (anthracite), **Glass** (deep slate with translucent panels and ambient glow) and **Carbon** (pure black, flat), plus the matching light theme `JimmyBonesLight`. |
| **Scheduled dark/light mode** | Dark, light, automatic (follows your device), scheduled (configurable times, e.g. `20:00`–`07:00`) or the system theme — stored per browser. |
| **Accent colours** | Ember, Ocean, Emerald, Violet, Crimson, Teal, Amber or any custom colour. In light mode the colour is darkened automatically to keep text readable. |
| **Compact density** | Optional compact layout with tighter table rows, boxes and forms, so more rules, logs and settings fit on screen. |
| **Redesigned login** | Greeting by time of day, clock, host pill, show/hide password, Caps Lock warning and an optional status panel with a balanced grid of status tiles and meters. |
| **Refined Live View & tables** | Translucent row tints with left accent stripes, tabular monospace timestamps, sticky table headers and accent-aware hover/selection colours. |
| **German & English + 24h/12h clock** | Theme texts follow the OPNsense GUI language or can be pinned to German/English; clock format 24-hour or 12-hour, also on the login screen. |
| **Modern header** | One live capsule for load, RAM, disk space and WAN throughput with detail pop-ups, a user chip with avatar and evenly sized controls. |
| **Arrange button** | Lines up all dashboard widgets on even columns and closes the gaps with one click. |
| **Dashboard templates** | Ready-made dashboards *Overview*, *Network* and *Security*, loaded with one click. |
| **Weekly report** | Usage, outages, attacks and new devices of the last seven days on one page, on request by e-mail. |
| **Alerts bell** | Firmware updates, offline or slow gateways, expiring certificates, nearly full disks and system messages in one place. |
| **Live View tools** | Click an address in the firewall Live View to filter by it, look up its hostname or open a prefilled block or allow rule. |
| **Device page** | Everything about one device on one page: data usage, open connections, blocked access and DNS queries, with your own device names. |
| **Twenty-six dashboard widgets** | JB DNS, JB DHCP, JB Backup, JB Disks, JB Interfaces, JB Data Usage, JB Threats, JB Certificates, JB Uptime Monitor, JB New Devices, JB Internet Outages, JB Speedtest, JB Firewall Map, JB IP Check, JB Picture, JB System Overview, JB CPU, JB Firewall, JB Firewall States, JB Traffic Graph, JB vnStat Traffic, JB Gateways, JB Services, JB Top Talkers, JB VPN Overview and JB Network Devices. |
| **Responsive** | Phone and tablet layout with a menu drawer, larger tap targets, swipeable tabs and dashboard overview tiles. |

## Screenshots

All screenshots are rendered from the real compiled theme CSS on OPNsense 26.7.

### Dark vs. Light

<table>
  <tr>
    <td width="50%"><img src="screenshots/dashboard-v3.png" alt="Dashboard in Ember dark"><br><sub><b>Dark</b> — Ember (anthracite) with the live header and the Arrange button</sub></td>
    <td width="50%"><img src="screenshots/dashboard-light-v3.png" alt="Dashboard in light mode"><br><sub><b>Light</b> — JimmyBonesLight</sub></td>
  </tr>
</table>

### Dark palettes: Ember · Glass · Carbon

<table>
  <tr>
    <td width="33%"><img src="screenshots/dashboard-v3.png" alt="Ember palette"><br><sub><b>Ember</b> — warm anthracite</sub></td>
    <td width="33%"><img src="screenshots/dashboard-glass-v3.png" alt="Glass palette"><br><sub><b>Glass</b> — deep slate, translucent panels, ambient glow</sub></td>
    <td width="33%"><img src="screenshots/dashboard-carbon-v3.png" alt="Carbon palette"><br><sub><b>Carbon</b> — pure black, flat</sub></td>
  </tr>
</table>

### New in 1.16

<table>
  <tr>
    <td width="50%"><img src="screenshots/alerts.png" alt="Alerts bell"><br><sub><b>Alerts bell</b> — gateways, system messages, expiring certificates and firmware updates in one list</sub></td>
    <td width="50%"><img src="screenshots/gateways.png" alt="Gateway history in the WAN pop-up"><br><sub><b>WAN pop-up</b> — latency and packet loss history of every gateway</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/report.png" alt="JB Weekly Report page"><br><sub><b>Reporting → JB Weekly Report (1.25)</b> — the last seven days compared with the week before</sub></td>
    <td width="50%"><img src="screenshots/templates.png" alt="Dashboard templates"><br><sub><b>Dashboard templates (1.25)</b> — Overview, Network and Security with one click</sub></td>
  </tr>
  <tr>
    <td colspan="2"><img src="screenshots/devices.png" alt="JB Devices page"><br><sub><b>Reporting → JB Devices (1.24)</b> — data usage, connections, DNS queries and blocked access of one device</sub></td>
  </tr>
  <tr>
    <td colspan="2"><img src="screenshots/widgets8.png" alt="JB DNS, JB DHCP, JB Backup and JB Disks"><br><sub><b>Dashboard widgets (1.24)</b> — JB DNS, JB DHCP, JB Backup and JB Disks</sub></td>
  </tr>
  <tr>
    <td colspan="2"><img src="screenshots/widgets7.png" alt="JB Interfaces, JB Certificates, JB Data Usage and JB Threats"><br><sub><b>Dashboard widgets (1.23)</b> — JB Interfaces, JB Certificates, JB Data Usage and JB Threats</sub></td>
  </tr>
  <tr>
    <td colspan="2"><img src="screenshots/widgets4.png" alt="JB Firewall Map, JB IP Check and JB Picture"><br><sub><b>Dashboard widgets (1.19)</b> — JB Firewall Map with live connections, JB IP Check and JB Picture</sub></td>
  </tr>
  <tr>
    <td colspan="2"><img src="screenshots/widgets6.png" alt="JB Uptime Monitor, JB New Devices and JB Internet Outages"><br><sub><b>Dashboard widgets (1.22)</b> — JB Uptime Monitor, JB New Devices and JB Internet Outages</sub></td>
  </tr>
  <tr>
    <td colspan="2"><img src="screenshots/widgets5.png" alt="JB Speedtest and JB IP Check"><br><sub><b>Dashboard widgets (1.20)</b> — JB Speedtest with Ookla and JB IP Check with proxycheck.io</sub></td>
  </tr>
  <tr>
    <td colspan="2"><img src="screenshots/widgets3.png" alt="JB System Overview, JB CPU, JB Firewall States and JB Firewall"><br><sub><b>Dashboard widgets (1.18)</b> — JB System Overview, JB CPU, JB Firewall States and JB Firewall</sub></td>
  </tr>
  <tr>
    <td colspan="2"><img src="screenshots/widgets2.png" alt="JB Traffic Graph, JB vnStat Traffic, JB Gateways and JB Services"><br><sub><b>Dashboard widgets (1.17)</b> — JB Traffic Graph, JB vnStat Traffic, JB Gateways and JB Services</sub></td>
  </tr>
  <tr>
    <td colspan="2"><img src="screenshots/widgets.png" alt="New dashboard widgets"><br><sub><b>Dashboard widgets (1.16)</b> — JB Top Talkers, JB VPN Overview and JB Network Devices</sub></td>
  </tr>
  <tr>
    <td colspan="2"><img src="screenshots/liveview-tools.png" alt="Live View tools"><br><sub><b>Live View tools</b> — click an address to filter, look up the hostname, copy it or open a prefilled rule</sub></td>
  </tr>
</table>

### Login, Live View, tables, settings and mobile

<table>
  <tr>
    <td width="50%"><img src="screenshots/login.png" alt="Login page"><br><sub><b>Login</b> — greeting, 24-hour clock, host pill and the symmetric status grid (WAN / Gateways / Uptime / Firmware + Load / RAM / Disk)</sub></td>
    <td width="50%"><img src="screenshots/liveview-v2.png" alt="Firewall Live View"><br><sub><b>Firewall → Log Files → Live View</b> — row tints with accent stripes, BLOCK / PASS / MATCH / NAT labels, full timestamps and filter chips</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="screenshots/rules-v2.png" alt="Firewall rules"><br><sub><b>Firewall rules</b> — sticky header, colour-coded actions, accent-aware selection, rules submenu</sub></td>
    <td width="50%"><img src="screenshots/settings-v3.png" alt="Theme settings"><br><sub><b>System → Settings → JimmyBones Theme</b> — tabs for colours, header and menu, pages and tables, login and app, widgets, and logo and icon</sub></td>
  </tr>
  <tr>
    <td width="50%" align="center"><img src="screenshots/mobile.png" alt="Mobile dashboard" width="300"><br><sub><b>Mobile</b> — phone layout with overview tiles (390 × 844)</sub></td>
    <td width="50%" align="center"></td>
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
- **Live bar** in the header: one capsule showing load, memory, disk space and WAN throughput with a sparkline.
  Hover for details: load 1/5/15 min, uptime, ARC, used and total space per mount point, the current, average and
  peak WAN throughput, a sparkline for every interface and the latency and packet loss history of every gateway
  for the last three minutes. Next to it a user chip with an avatar and a framed status dot. On smaller screens
  the capsule drops load, disk and the sparkline step by step, so the header always stays on one line.
- **Alerts bell (1.16):** one place for everything that needs attention: available firmware updates, offline or
  slow gateways, certificates that expire within 30 days, disks that are 90 % full or more and the messages of the
  OPNsense system status. The badge takes the colour of the most serious alert, and every entry links to the
  page where you can fix it.
- **Live View tools (1.16):** in Firewall → Log Files → Live View, click a source or destination address to show
  only that address, hide it, look up its hostname or copy it. **Block this source…** and **Create firewall rule…**
  open the rules page in a new tab with the add dialog already filled in (interface, direction, protocol, source,
  destination and port). Nothing is saved until you check the rule and click Save.
- **Dashboard widgets (1.16):** three extra widgets under **Add widget**: **JB Top Talkers** (the busiest hosts right
  now with download and upload rate), **JB VPN Overview** (WireGuard peers, OpenVPN and IPsec tunnels with an
  online count per type) and **JB Network Devices** (all devices from the ARP table with hostnames from the DHCP
  leases, vendor and a filter box). They also work with the stock OPNsense theme.
- **More dashboard widgets (1.17):** **JB Traffic Graph** (live download and upload of any interface over the last
  five minutes, switchable per interface), **JB vnStat Traffic** (hourly, daily and monthly volume with today, this
  month and total; needs the os-vnstat plugin), **JB Gateways** (status, latency sparkline and packet loss of every
  gateway) and **JB Services** (all services with filter, start, stop and restart; stop and restart ask for a second
  click to confirm).
- **System widgets (1.18):** **JB System Overview** (host name, version and update status, rings for CPU, memory,
  disk and firewall states, a live CPU trend, uptime, load, temperature, swap, mbufs and the last configuration
  change), **JB CPU** (live usage split into user, system and interrupts with a stacked chart, model, cores and
  threads, load and temperature), **JB Firewall States** (state count against the limit, capacity bar, history chart,
  new and removed states per second, peak and trend) and **JB Firewall** (live firewall log with block and pass
  counters, an activity chart of the last five minutes, top rules, top sources and a live feed with filters). All
  charts show a tooltip under the mouse.
- **Active gateway (1.18):** JB Gateways marks the gateway that is currently used as default route with an
  "Active" badge per IP version and lists it first, so a failover is visible at a glance.
- **Weekly report (1.25):** **Reporting → JB Weekly Report** sums up the last seven full days: data usage with the top
  devices, internet availability and outages, attacks seen by Suricata and CrowdSec, new devices, DNS queries, monitored
  targets and speedtests. Usage, outages and speedtests are compared with the week before as soon as there is enough data.
  The page can be printed or saved as PDF. On request it is sent once a week by e-mail through your own mail server
  (STARTTLS or TLS); day, time and recipients are set in the **Weekly report** tab of the theme settings, where a test
  mail can be sent as well. The e-mail is in German or English like the theme. Sections whose data source is turned off
  say so and link to the setting. Days of the data usage are UTC days, as NetFlow stores them. Access can be granted
  separately with the privilege *Reporting: JimmyBones weekly report*.
- **Dashboard templates (1.25):** the **Templates** button on the dashboard loads one of three ready-made arrangements of
  the JB widgets: *Overview*, *Network* and *Security*. Options of widgets that are already in use are kept, and widgets your user may
  not see are left out. Your last three own layouts are remembered in the browser and can be brought back in the same dialog.
- **JB Devices page (1.24):** **Reporting → JB Devices** lists every device the firewall has seen, with search. A click
  opens one page with addresses, vendor, DHCP lease, data usage for today and 30 days, open connections with country,
  blocked access from the firewall log and the DNS queries of the last 24 hours. Devices can be given their own name,
  which the JB DNS, JB DHCP, JB Data Usage and JB New Devices widgets then show as well. Device names in these widgets
  link to the page. Data usage needs NetFlow, DNS queries need the Unbound statistics. Access can be granted separately
  with the privilege *Reporting: JimmyBones devices*.
- **JB DNS (1.24):** queries, blocked share, cache hits and number of devices for 1 hour, 24 hours or 7 days, with a
  chart and lists of blocked domains, most queried domains and devices. Needs Unbound DNS with its statistics turned on
  (**Reporting → Unbound DNS**, in the settings there).
- **JB DHCP (1.24):** how full each IPv4 range is, amber from 80 % and red from 95 %, plus the latest leases and those that
  expire next. Works with Dnsmasq, Kea and ISC DHCP.
- **JB Backup (1.24):** when the configuration was last saved outside the firewall, how many changes were made since then
  and in which areas, and the state of the automatic backup (Nextcloud, Git, SFTP, Google Drive, e-mail). A button
  downloads the configuration. Only downloads made with this button are counted, not those from the backup page. For
  automatic backups the card shows that OPNsense ran them without reporting an error.
- **JB Disks (1.24):** health, temperature, wear, running time and written data of each disk with warnings in plain words,
  and the free space and state of the ZFS pools. Needs the plugin `os-smart` for the disk health.
- **JB Interfaces (1.23):** the network ports of the firewall drawn like its back panel, with link state and speed as
  colour (blue 2.5 Gbit/s and more, green 1 Gbit/s, amber slower, grey no link), and below every assigned interface
  with address, VLAN, live download and upload and a small graph. The hover box shows media, load, totals, errors and
  drops; new interface errors are reported while the dashboard is open.
- **JB Data Usage (1.23):** which device used how much today, in the last 7 or the last 30 days. Column chart with hover
  details, ranking with download, upload and share, and a click on a device shows only its own chart. IPv4 and IPv6
  addresses of one device are added up when its MAC address is known. Needs NetFlow (**Reporting → NetFlow**): LAN and
  WAN under *Listening interfaces*, the WAN also under *NAT interfaces*, and *Capture local* turned on. Traffic between
  internal networks counts as well, and the days of the 7 and 30 day view are UTC days, as NetFlow stores them.
- **JB Threats (1.23):** alerts of the intrusion detection (Suricata) and of the
  [CrowdSec](https://www.crowdsec.net) plugin in one place for 24 hours or 7 days: number, blocked, sources and active
  bans, a chart by severity, and lists of the top attackers with country, the top signatures and the latest alerts.
  Works with one of the two or both. Countries need the GeoIP data of the firewall aliases.
- **JB Certificates (1.23):** all certificates and authorities sorted by expiry date with the remaining lifetime as a
  bar, amber from 30 days and red from 7 days. With the ACME client plugin it also shows when each certificate was last
  renewed or whether the renewal failed.
- **JB Uptime Monitor (1.22):** checks up to 20 targets of your choice every minute: devices by ping, services by
  TCP port and web pages by HTTP or HTTPS (a server error 5xx counts as down). Each target shows its state, response
  time and average, availability over 24 hours and 30 days and a 24-hour bar in half-hour steps with details under
  the mouse. Targets are entered in the **Widgets** tab of the theme settings, one per line, for example
  `NAS 192.168.1.10`, `Server SSH 192.168.1.5:22` or `Homepage https://example.com`.
- **JB New Devices (1.22):** remembers every device seen in the ARP and NDP tables of the firewall and lists devices
  that were never seen before with name (from DHCP leases), manufacturer, address, MAC address, interface and time of
  first sight. New devices are acknowledged one by one or all at once. Devices present on the first run are taken
  over as known.
- **JB Internet Outages (1.22):** records every minute whether the monitored gateways are online. Shows availability,
  number of outages, downtime and the longest outage for 24 hours, 7 days or 30 days, a timeline with internet
  outages (all IPv4 gateways down), outages of single gateways and periods without data (firewall off), and a list
  of the last outages. Gateways that were set to down by hand are not counted.
- **JB Speedtest (1.20):** runs the official [Ookla Speedtest CLI](https://www.speedtest.net/apps/cli) on the
  firewall at the press of a button. Download and upload gauges with the difference to your average, ping, jitter,
  packet loss and loaded ping, the server and provider, a link to the result on speedtest.net and a history chart of
  the last tests with hover details. Automatic tests, a fixed server and the history length are set in the
  **Widgets** tab of the theme settings. If the CLI is missing, the widget shows the install command
  (`pkg add "https://install.speedtest.net/app/cli/ookla-speedtest-1.2.0-freebsd13-x86_64.pkg"`); the Python
  `speedtest-cli` package works as a fallback.
- **JB Firewall Map (1.19):** a world map of the firewall. **Live** draws every active connection as an animated
  arc from your own location: green for outbound, orange for inbound, grey for both directions. Countries that also
  show up as blocked in the firewall log get a yellow ring. **Blocked** and **Passed** colour the countries by hits
  from the last 5,000 log entries. Zoom with Ctrl or ⌘ and the mouse wheel, a double click or the buttons, drag the map, hover a country or arc for details (connections, top
  addresses with traffic, ports) and see the top countries below. Lookups run locally on the firewall against the
  OPNsense GeoIP data, so a GeoIP source must be set under **Firewall ▸ Aliases ▸ GeoIP settings**. Your own location comes from
  the public address (also behind a second router).
- **Widget settings (1.21):** a new **Widgets** tab on the settings page: traffic units, refresh rate, automatic
  speedtests with a fixed server and history length, the proxycheck.io API key, interval, IPv6 and reverse DNS of
  JB IP Check, and the location, start view and log depth of JB Firewall Map.
- **Settings tabs (1.19):** the settings page is split into the tabs Colours, Header and menu, Pages and tables,
  Login and app, and Logo and icon. The last tab stays selected, and a tab with an invalid field is marked and opened
  on save.
- **Chart fixes (1.19):** the charts of JB System Overview, JB CPU and JB Firewall States show a time axis and their
  tooltip again, JB Gateways shows time, RTT and loss when hovering the latency trend, and JB Firewall States shows
  new and removed states per second again.
- **JB IP Check (1.19):** your public IPv4 and IPv6 address (click to copy) with a risk ring from 0 to 100,
  connection type, proxy, VPN, Tor, hosting and attack flags, provider and ASN, organisation, network range, reverse DNS (PTR, resolved on the firewall),
  location with postcode and time zone, and the attack history when there is one. The firewall finds its addresses
  with [ipify](https://www.ipify.org) and looks them up at [proxycheck.io](https://proxycheck.io) at most once an
  hour (or when you press reload); the browser makes no external calls.
- **JB Picture (1.19):** the dashboard picture from **System ▸ Settings ▸ General** with a blurred backdrop and a
  full-size view on click.
- **Widget cards (1.17.1):** gateways and VPN tunnels are shown as cards with status pill, key figures (RTT, RTTd,
  loss; download, upload, handshake or connection time) and a latency trend. Traffic Graph and vnStat Traffic show a
  tooltip with time, download and upload under the mouse.
- **Theme update check (1.16):** the settings page shows when a newer JimmyBones release is on GitHub, with its
  release notes and a button to the firmware page.
- **Pending changes:** pages with saved but not yet applied changes are listed in the header until you apply them
- **Status in the browser tab:** the tab icon gets a red dot when a gateway is offline, a yellow one when degraded
- **Widget KPIs:** CPU, memory, disk, swap, mbuf, states, traffic and gateways show their value, a ▲/▼ trend
  and a status colour in the widget header
- **Dashboard:** collapse any widget to its header (click the arrow or double-click the title, remembered per
  browser), a **wall mode** for a monitor (full screen, no menu, large clock, keeps the screen awake, Esc to leave,
  bookmarkable as `/#kiosk`), an **Arrange** button that closes the gaps between the widgets and lines them up on even
  columns (click Save to keep the new layout), numbers that count up smoothly, and overview tiles for CPU, memory, WAN, gateways,
  disk, uptime and states on phones
- **Status dots in the menu** for available firmware updates and for gateways that are degraded or offline
- **Toast notifications** for "Saved", "Changes applied" and errors. Input errors appear without a modal
  dialog and the page jumps to the first invalid field.
- **Tables:** sticky headers, row hover and a copy button for IPs, MACs, ports and aliases. The command column
  grows automatically when its buttons do not fit. Since 1.12 tables use tabular figures (numbers line up across
  rows), clearer zebra striping, a stronger header line, hover and selection colours that follow the accent colour,
  opaque frozen Tabulator columns, tidier bootgrid/Tabulator toolbars and subtle edge shadows that show when a
  table can be scrolled sideways. Striped rows can be turned off on the settings page (1.16). OPNsense remembers
  changed column widths and hidden columns per table; the reset button of a table is highlighted while it has
  such changes, so you can return to the default layout with one click. Content boxes clip with overflow: clip, which keeps the rounded corners without
  breaking sticky headers; dropdown menus still open freely.
- **1.12.1:** fixed sticky table headers that floated over the first rows of tables inside scrollable
  containers (for example Intrusion Detection, Download, Rulesets). Tabulator headers now stick to the top
  of the table, and form tables, nested tables, bootgrid tables and tables inside .table-responsive are never sticky.
- **1.13.2 (mobile):** login card is no longer clipped at the top on short iPhone screens (centred with auto margins,
  safe-area insets); the select-all checkbox in Tabulator headers is fully visible; Tabulator columns keep readable
  minimum widths on phones (for example DUID, IAID, Gateways, log Line) and the table scrolls sideways instead of
  crushing columns; standard forms give checkboxes the same left inset as their labels, and the separator line sits
  between rows instead of between a label and its control.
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
- **Login page (1.13):** show/hide password, Caps Lock warning, loading state on the login button, a short shake after a
  wrong password, a greeting by time of day, a 24h/12h clock and a background that slowly changes its colour with the time of day
- **Login status** (optional, off by default): a compact panel below the login form with a summary
  ("All systems normal", warnings, problems) and the host pill (hostname · IP). Click it to see a symmetric grid:
  WAN, gateways, uptime and firmware as a 2 × 2 block of status tiles, and load, memory and disk as a row of three
  meter tiles. By default it is only shown to clients from your internal networks.

## Installation

JimmyBones comes from its own signed package repository. Once the repository is added, OPNsense treats the
theme like any other plugin: install it from the GUI, and updates arrive with the normal firmware updates.

**1. Add the repository.** Run this once as root on the firewall (SSH, or option **8) Shell** in the console
menu):

```sh
fetch -qo - https://raw.githubusercontent.com/JImmyB0nes/opnsense-theme-jimmybones/packages/install.sh | sh
```

The script adds the repository (`/usr/local/etc/pkg/repos/jimmybones.conf`) and, once the repository is
signed, its public signing key (`/usr/local/etc/pkg/keys/jimmybones-repository.pub`).

**2. Install the plugin** under **System → Firmware → Plugins** (`os-theme-jimmybones`), or on the shell:

```sh
pkg install os-theme-jimmybones
```

**3. Select the theme** under **System → Settings → General → Theme**: choose **JimmyBones**, save and reload
the page with `Ctrl+F5`.

### Updating

New versions show up under **System → Firmware → Updates** together with the OPNsense updates. Install them
there, or run `pkg upgrade os-theme-jimmybones`. Browsers fetch the new theme files automatically; if a page
still looks outdated, reload it with `Ctrl+F5`.

> **Installed with `install.sh` before?** Just run step 1. The package from the repository replaces the
> self-built one with the next update, and `/root/theme-jimmybones` is no longer needed.

### Uninstalling

First switch the theme back to `opnsense` under **System → Settings → General**, then remove the plugin under
**System → Firmware → Plugins** or with:

```sh
pkg delete os-theme-jimmybones
```

This also removes the rules submenu, the settings page and any uploaded logos. To remove the repository as
well:

```sh
rm /usr/local/etc/pkg/repos/jimmybones.conf /usr/local/etc/pkg/keys/jimmybones-repository.pub
```

### Building from source

To build the package yourself on the firewall instead, clone the repository and run `install.sh`. It
fetches the official plugin build system (`opnsense-code plugins`), builds a real `os-theme-jimmybones` package
with `make upgrade` and installs it:

```sh
pkg install -y git
git clone https://github.com/JImmyB0nes/opnsense-theme-jimmybones.git /root/theme-jimmybones
sh /root/theme-jimmybones/install.sh
```

Update a source install with `cd /root/theme-jimmybones && git pull && sh install.sh`.

## Settings

The settings page is under **System → Settings → JimmyBones Theme**. Settings are stored in the OPNsense
configuration and are therefore part of your backups. **Save and apply** writes the public theme files to
`/usr/local/opnsense/www/themes/JimmyBones/build/custom/` and reloads the page.

| Section | Option | Choices / type | Description |
|---|---|---|---|
| Colours | Dark palette (`variant`) | Ember (anthracite), Glass (translucent), Carbon (pure black) | Palette used in dark mode |
| Colours | Density (`density`) | Normal, Compact | Spacing of tables, boxes and forms |
| Colours | Language (`language`) | Automatic (OPNsense / browser), Deutsch, English | Language of the theme texts, the widgets and the settings page |
| Colours | Clock format (`clock_format`) | Automatic (locale default), 24-hour (13:45), 12-hour (01:45 PM) | Clock on the login page and in Wall Mode |
| Colours | Accent colour (`accent`) | Ember (orange), Ocean (blue), Emerald (green), Violet, Crimson (red), Teal, Amber (yellow), Custom colour | Accent used for buttons, highlights, selection and charts |
| Colours | Custom colour (`accentcolor`) | Colour value | Used when the accent is *Custom colour* |
| Colours | Schedule: dark mode starts (`sched_dark_start`) | Time, e.g. `20:00` | Start of dark mode in scheduled mode |
| Colours | Schedule: light mode starts (`sched_dark_end`) | Time, e.g. `07:00` | Start of light mode in scheduled mode |
| Features | Live bar in header, Status dots in menu, Toast notifications, Smooth page transitions, Animations, Widget KPIs, Table tools, Monospace for IPs and MACs, Coloured log levels, Keyboard shortcuts, Alerts in header, Live View tools, Striped table rows, Theme update check, Pending changes in header, Status in browser tab, Rules submenu | Checkbox | Switch each extra on or off |
| Login and app | Status on login page (`loginstatus`) | Checkbox | Optional status panel below the login form |
| Login and app | Login status: internal networks only (`ls_lanonly`) | Checkbox | Show the status only to clients from internal networks |
| Login and app | Login status: gateways, updates, CPU temperature, load and memory, disk usage, reboot required | Checkbox | Tiles shown in the login status grid |
| Login and app | Login page: time-of-day mood (`loginmood`) | Checkbox | Background that slowly changes colour with the time of day |
| Login and app | Installable as app (`pwa`), App name (`appname`) | Checkbox, text | Progressive web app support and its name |
| Widgets | Traffic units (`w_units`) | Bits per second, Bytes per second | Unit in JB Traffic Graph, JB Top Talkers and JB Speedtest |
| Widgets | Refresh rate (`w_pace`) | Fast, Normal, Economical | How often the dashboard widgets fetch data (live streams are not affected) |
| Widgets | Speedtest: automatic tests (`st_schedule`) | Off, every 1, 3, 6 or 12 hours, once a day | Scheduled tests in the background |
| Widgets | Speedtest: server ID (`st_server`), history (`st_keep`) | Number, 24 to 200 tests | Fixed speedtest.net server (empty = nearest) and number of stored tests |
| Widgets | IP Check: proxycheck.io API key (`ip_key`) | Password field | Optional free key (1,000 instead of 100 lookups per day, needed for checks every 15 minutes); stays on the firewall |
| Widgets | IP Check: check interval (`ip_interval`), check IPv6 (`ip_v6`), reverse DNS (`ip_ptr`) | 15 minutes to once a day, checkboxes | How often and what JB IP Check looks up |
| Widgets | Firewall Map: your location (`map_home`) | Country code, e.g. `DE` | Start point of the arcs (empty = detected automatically) |
| Widgets | Firewall Map: start view (`map_mode`), log entries (`map_logs`) | Live, Blocked, Passed; 1,000 to 20,000 | View shown first and log depth for Blocked and Passed |
| Widgets | Uptime Monitor: targets (`up_targets`) | One target per line: `[name] address`, `host:port` or `https://…` | Up to 20 targets, checked every minute |
| Widgets | New Devices: watch the network (`dev_watch`), Internet Outages: record outages (`out_watch`) | Checkbox | Turn the background recording of JB New Devices and JB Internet Outages on or off |
| Weekly report | Send by e-mail (`rep_mail`), day (`rep_day`), time (`rep_hour`) | Checkbox, weekday, hour | Sends the weekly report; if it fails, it is tried again every hour for one day |
| Weekly report | Recipients (`rep_to`), sender (`rep_from`) | E-mail addresses | Up to ten recipients; an empty sender uses the user name or the first recipient |
| Weekly report | Mail server (`rep_server`), port (`rep_port`), encryption (`rep_security`), check certificate (`rep_verify`) | Host name, number, STARTTLS / TLS / none, checkbox | SMTP server of your mail provider |
| Weekly report | User name (`rep_user`), password (`rep_pass`) | Text, password field | Login at the mail server; the password is stored in the OPNsense configuration (and its backups) and is never shown again |
| Appearance in this browser | Mode | Dark, Light, Automatic, Scheduled, System theme | Stored in the browser, so every device can have its own |
| Logo and icon | Logo (dark mode), Logo (light mode, optional), Icon | PNG, JPG, WebP or GIF up to 256 KB | Custom branding; **Default** restores the JimmyBones images |

Logo: ideally about 390 × 96 px with a transparent background. Icon: square, at least 192 × 192 px.
Changing palette, density, language or clock format is previewed live on the settings page. Since 1.26 the settings page
itself, with all help texts and error messages, is available in German and English and follows the language setting.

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

## Development

The sources are in `src/opnsense/www/themes/JimmyBones/assets/stylesheets/`:

| File | Contents |
|---|---|
| `palettes/_ember.scss`, `palettes/_glass.scss`, `palettes/_carbon.scss`, `_jb-palette.scss` | colours, radii and shadows of the three dark palettes |
| `palettes/_light.scss` | colours of the light variant |
| `_jimmybones.scss` | main style layer: header, sidebar, cards, tables, forms, dashboard |
| `_jb-extras.scss` | animations, forms, rule colours, mobile, login |
| `_jb-features.scss` | toasts, live bar, KPIs, status dots, tables, skeletons, login status |
| `_jb-tables.scss` | data tables, sticky headers, bootgrid/Tabulator toolbars |
| `_jb-liveview.scss` | Firewall Live View (since 1.13) |
| `_jb-mobile.scss` | mobile fixes loaded last (since 1.13.2) |
| `_jb-variables.scss` | Bootstrap 3 variables |

Other parts of the plugin:

| Path | Purpose |
|---|---|
| `src/opnsense/www/themes/JimmyBones/build/js/theme.js` | chart colours, light/dark switch, palettes, settings, live bar, KPIs, toasts, copy, status dots, login |
| `src/opnsense/mvc/app/models/OPNsense/JimmyBones/Menu/Menu.php` | Firewall → Rules submenu |
| `src/opnsense/mvc/app/*/OPNsense/JimmyBones/` | settings page (model, API, form, view) |
| `src/opnsense/scripts/OPNsense/JimmyBones/jimmybones.php` | writes the logos, `settings.json`, the app manifest and the login status; runs the IP check |
| `src/opnsense/scripts/OPNsense/JimmyBones/geomap.py`, `speedtest.py`, `monitor.py`, `insight.py`, `details.py`, `report.py`, `Api/WidgetsController.php`, `Api/DeviceController.php`, `Api/ReportController.php` | country index from the GeoIP aliases, firewall log and pf states for JB Firewall Map; speedtest runner and history; uptime checks, device list and gateway outages, run every minute by cron (data in `/var/db/jimmybones`); usage per device from the NetFlow database and alerts of Suricata and CrowdSec; DNS, DHCP, backup, disk and device details; weekly report and its e-mail; API for the widgets and the two report pages |
| `DeviceController.php`, `views/OPNsense/JimmyBones/device.volt`, `src/opnsense/www/js/widgets/jb-device.js` | page **Reporting → JB Devices** |
| `src/opnsense/www/js/widgets/jb-settings.js` | German texts of the settings page |
| `ReportController.php`, `views/OPNsense/JimmyBones/report.volt`, `src/opnsense/www/js/widgets/jb-report.js` | page **Reporting → JB Weekly Report** |
| `src/opnsense/www/js/widgets/Jb*.js`, `Metadata/JimmyBones.xml`, `jb-widgets.css` | dashboard widgets JB DNS, JB DHCP, JB Backup, JB Disks, JB Interfaces, JB Data Usage, JB Threats, JB Certificates, JB Uptime Monitor, JB New Devices, JB Internet Outages, JB Speedtest, JB Firewall Map (with `jb-world.js`, Natural Earth, public domain), JB IP Check, JB Picture, JB System Overview, JB CPU, JB Firewall, JB Firewall States, JB Traffic Graph, JB vnStat Traffic, JB Gateways, JB Services, JB Top Talkers, JB VPN Overview and JB Network Devices |

Rebuild the CSS with Dart Sass **1.x** (`npm i -g sass@^1.90.0` — Dart Sass 2.x is incompatible with the bundled Bootstrap 3 Sass mixins):

```sh
./build.sh          # builds JimmyBonesLight + JimmyBones (ember, glass, carbon) and updates BUILD_ID
./build.sh glass    # builds a single variant only: ember | glass | carbon | light
```

This writes `build/css/*.css` for all variants and syncs `theme.js`. Then run `install.sh` again on the firewall.

### Releases & CI

A Forgejo Actions workflow ([`.forgejo/workflows/ci.yml`](.forgejo/workflows/ci.yml)) validates PHP, XML, JS, shell scripts and verifies that committed CSS matches the SCSS sources with pinned Dart Sass `1.90.0`. Pushing a `v*` tag triggers [`.forgejo/workflows/release.yml`](.forgejo/workflows/release.yml), which publishes a release tarball and `SHA256SUMS`. To build a `.pkg` directly on OPNsense, run `sh install.sh` (or `make package PLUGIN_DEVEL=` inside `/usr/plugins/misc/theme-jimmybones`).

### Package repository

The GitHub workflow [`.github/workflows/packages.yml`](.github/workflows/packages.yml) builds the package in a
FreeBSD VM with the official OPNsense plugin framework ([`packaging/build.sh`](packaging/build.sh)), signs the
repository catalog ([`packaging/sign.sh`](packaging/sign.sh)) when a signing key is set, checks it with `pkg`
and publishes it on the
[`packages`](https://github.com/JImmyB0nes/opnsense-theme-jimmybones/tree/packages) branch. The package is
built with `PLUGIN_NO_ABI`, so one package serves every OPNsense version.

- **Pull requests** build and verify the package with a throwaway key and attach it to the run. Nothing is
  published.
- **Pushes to `main`** publish a new release when `PLUGIN_VERSION` in the `Makefile` changed. If the plugin
  changed but the version did not, the workflow fails on purpose: firewalls only update to a higher version.
- **Run workflow** under **Actions → Package repository** publishes the current state again.
- Every published package is also attached to the matching GitHub release (`v<version>`, created if missing),
  which is what the **downloads** badge counts. Installs through the package repository are not counted.

**Signing (recommended).** Without the `PKG_SIGNING_KEY` secret the workflow publishes an unsigned repository
(with a warning): packages still come over HTTPS from GitHub, but `pkg` cannot check that they were built by
you. With the secret set, every release is signed. Firewalls that added the unsigned repository keep working
after the switch; running the repository installer once more turns on signature checks there.

The private key stays secret: it lives only in a GitHub secret and in your own backup, never in the
repository. One-time setup:

1. Create the key on any machine with OpenSSL (the firewall works too):

   ```sh
   openssl genrsa -out jimmybones-repository.key 4096
   cat jimmybones-repository.key
   ```

2. On GitHub open **Settings → Secrets and variables → Actions**, tab **Secrets**, and click
   **New repository secret** (not an environment secret, not a variable). Name it `PKG_SIGNING_KEY` and paste
   the whole output including the `BEGIN` and `END` lines.
3. Keep `jimmybones-repository.key` in a safe place (for example your password manager) and delete it from the
   machine you created it on.
4. Start the first release under **Actions → Package repository → Run workflow**.

The workflow derives the public key from the secret and publishes it with the repository. If you ever replace
the key, every firewall has to run the repository installer from step 1 of the installation again.

## Licenses

- JimmyBones theme: BSD 2-Clause, see [LICENSE](LICENSE)
- Base styles from OPNsense core: BSD 2-Clause
- Space Grotesk: SIL Open Font License 1.1, see [`src/opnsense/www/themes/JimmyBones/build/fonts/LICENSE-SpaceGrotesk.txt`](src/opnsense/www/themes/JimmyBones/build/fonts/LICENSE-SpaceGrotesk.txt)
- JetBrains Mono: SIL Open Font License 1.1, see [`src/opnsense/www/themes/JimmyBones/build/fonts/LICENSE-JetBrainsMono.txt`](src/opnsense/www/themes/JimmyBones/build/fonts/LICENSE-JetBrainsMono.txt)
- Bootstrap, normalize.css, bootstrap3-dialog, Font Awesome: see [`src/opnsense/www/themes/JimmyBones/LICENSE-third-party.txt`](src/opnsense/www/themes/JimmyBones/LICENSE-third-party.txt)
- Logo: jimmybones.de

---

<p align="center">
  <sub><a href="https://jimmybones.de">jimmybones.de</a> · <a href="https://github.com/JImmyB0nes">More projects by JImmyB0nes</a></sub>
</p>
