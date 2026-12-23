(function () {
    const DE = {
        'Colours': 'Farben',
        'Header and menu': 'Kopfzeile und Menü',
        'Pages and tables': 'Seiten und Tabellen',
        'Login and app': 'Anmeldung und App',
        'Widgets': 'Widgets',
        'Weekly report': 'Wochenbericht',
        'Logo and icon': 'Logo und Icon',

        'Dark palette': 'Dunkle Palette',
        'Surface style used in dark mode: Ember (anthracite), Glass (translucent with ambient glow) or Carbon (pure black, flat).': 'Aussehen der Flächen im dunklen Modus: Ember (Anthrazit), Glass (durchscheinend mit Lichtschimmer) oder Carbon (reines Schwarz, flach).',
        'Ember (anthracite)': 'Ember (Anthrazit)',
        'Glass (translucent)': 'Glass (durchscheinend)',
        'Carbon (pure black)': 'Carbon (reines Schwarz)',
        'Density': 'Dichte',
        'Compact reduces the spacing of tables, boxes and forms so more rules, logs and settings fit on screen. Applies to all users.': 'Kompakt verkleinert die Abstände in Tabellen, Boxen und Formularen, damit mehr Regeln, Logs und Einstellungen auf den Bildschirm passen. Gilt für alle Benutzer.',
        'Normal': 'Normal',
        'Compact': 'Kompakt',
        'Language': 'Sprache',
        'Language for theme texts, greetings, dates and login status. Especially useful on the login page before OPNsense knows the user\'s language.': 'Sprache für die Texte des Themes, Begrüßung, Datum, Anmeldestatus und diese Seite. Besonders nützlich auf der Anmeldeseite, solange OPNsense die Sprache des Benutzers noch nicht kennt.',
        'Automatic (OPNsense / browser)': 'Automatisch (OPNsense / Browser)',
        'Deutsch': 'Deutsch',
        'English': 'English',
        'Clock format': 'Uhrzeitformat',
        '12-hour or 24-hour clock on the login page and in wall mode.': '12- oder 24-Stunden-Uhr auf der Anmeldeseite und im Wandmodus.',
        'Automatic (locale default)': 'Automatisch (nach Sprache)',
        '24-hour (13:45)': '24 Stunden (13:45)',
        '12-hour (01:45 PM)': '12 Stunden (01:45 PM)',
        'Accent colour': 'Akzentfarbe',
        'Colour of buttons, links, highlights and charts. Applies to all users, in dark and light mode.': 'Farbe von Knöpfen, Links, Hervorhebungen und Diagrammen. Gilt für alle Benutzer, im dunklen und im hellen Modus.',
        'Ember (orange)': 'Ember (Orange)',
        'Ocean (blue)': 'Ocean (Blau)',
        'Emerald (green)': 'Emerald (Grün)',
        'Violet': 'Violett',
        'Crimson (red)': 'Crimson (Rot)',
        'Teal': 'Türkis',
        'Amber (yellow)': 'Amber (Gelb)',
        'Custom colour': 'Eigene Farbe',
        'Used when "Custom colour" is selected. Format #RRGGBB.': 'Wird verwendet, wenn „Eigene Farbe“ gewählt ist. Format #RRGGBB.',
        'Pick colour': 'Farbe auswählen',
        'Schedule: dark mode starts': 'Zeitplan: Beginn dunkler Modus',
        'Schedule: light mode starts': 'Zeitplan: Beginn heller Modus',
        '24-hour time (HH:MM) when dark mode begins if "Scheduled" is selected under Appearance.': 'Uhrzeit (HH:MM), ab der der dunkle Modus gilt, wenn unten „Nach Zeitplan“ gewählt ist.',
        '24-hour time (HH:MM) when light mode begins if "Scheduled" is selected under Appearance.': 'Uhrzeit (HH:MM), ab der der helle Modus gilt, wenn unten „Nach Zeitplan“ gewählt ist.',
        'Dark': 'Dunkel',
        'Light': 'Hell',
        'Automatic': 'Automatisch',
        'Scheduled': 'Nach Zeitplan',
        'System theme': 'System-Theme',
        'Appearance in this browser': 'Darstellung in diesem Browser',
        'Stored in this browser only. Automatic follows the light/dark setting of your device. Scheduled switches between dark and light at the times configured above. System theme uses the theme selected under System: Settings: General.': 'Wird nur in diesem Browser gespeichert. „Automatisch“ folgt der Hell/Dunkel-Einstellung deines Geräts. „Nach Zeitplan“ wechselt zu den oben eingestellten Uhrzeiten. „System-Theme“ verwendet das Theme, das unter System: Settings: General gewählt ist.',

        'Live bar in header': 'Live-Leiste in der Kopfzeile',
        'Load, memory and WAN traffic with a sparkline in the top bar (screens 992 px and wider).': 'Last, Arbeitsspeicher und WAN-Datenverkehr mit kleinem Verlauf in der Kopfzeile (ab 992 px Bildschirmbreite).',
        'Pending changes in header': 'Offene Änderungen in der Kopfzeile',
        'Remembers pages with changes that were saved but not applied yet and lists them in the header until they are applied.': 'Merkt sich Seiten mit gespeicherten, aber noch nicht angewendeten Änderungen und zeigt sie in der Kopfzeile, bis sie angewendet sind.',
        'Alerts in header': 'Meldungen in der Kopfzeile',
        'A bell in the header collects firmware updates, offline or slow gateways, expiring certificates, nearly full disks and system messages.': 'Eine Glocke in der Kopfzeile sammelt Firmware-Updates, ausgefallene oder langsame Gateways, ablaufende Zertifikate, fast volle Datenträger und Systemmeldungen.',
        'Status dots in menu': 'Statuspunkte im Menü',
        'Marks "Firmware" when updates are available and "Gateways" when a gateway is degraded or offline.': 'Markiert „Firmware“, wenn Updates bereitstehen, und „Gateways“, wenn ein Gateway gestört oder offline ist.',
        'Rules submenu': 'Untermenü für Regeln',
        'Firewall → Rules as a submenu with Floating, one entry per interface and "All rules".': 'Firewall → Rules als Untermenü mit Floating, einem Eintrag pro Schnittstelle und „Alle Regeln“.',
        'Status in browser tab': 'Status im Browser-Tab',
        'The tab icon gets a red dot when a gateway is offline and a yellow dot when one is degraded.': 'Das Tab-Symbol bekommt einen roten Punkt, wenn ein Gateway offline ist, und einen gelben, wenn eines gestört ist.',
        'Toast notifications': 'Kurzmeldungen',
        '"Saved", "Applied" and input errors appear as a small notification at the bottom right instead of a dialog.': '„Gespeichert“, „Angewendet“ und Eingabefehler erscheinen als kleine Meldung unten rechts statt als Fenster.',
        'Keyboard shortcuts': 'Tastenkürzel',
        'Ctrl+K or / jumps to the menu search.': 'Strg+K oder / springt zur Menüsuche.',
        'Theme update check': 'Prüfung auf Theme-Updates',
        'Checks GitHub for a newer JimmyBones release and shows it with its release notes on this page.': 'Sucht auf GitHub nach einer neueren JimmyBones-Version und zeigt sie mit den Änderungen auf dieser Seite an.',

        'Smooth page transitions': 'Weiche Seitenübergänge',
        'Pages cross-fade when navigating (modern browsers).': 'Seiten werden beim Wechseln weich überblendet (moderne Browser).',
        'Animations': 'Animationen',
        'Fade-ins, pulsing status dots and loading skeletons.': 'Einblendungen, pulsierende Statuspunkte und Platzhalter beim Laden.',
        'Widget KPIs': 'Kennzahlen in Widgets',
        'Dashboard widgets show their value, a trend (▲/▼) and a status colour in their header.': 'Dashboard-Widgets zeigen ihren Wert, einen Trend (▲/▼) und eine Statusfarbe in der Titelzeile.',
        'Table tools': 'Tabellenwerkzeuge',
        'Sticky table headers and a copy button for IPs, MACs, ports and aliases.': 'Mitlaufende Tabellenköpfe und ein Kopierknopf für IPs, MACs, Ports und Aliase.',
        'Striped table rows': 'Gestreifte Tabellenzeilen',
        'Alternating row shading in tables, plus a button that resets column widths and hidden columns of a table.': 'Abwechselnd getönte Zeilen in Tabellen und ein Knopf, der Spaltenbreiten und ausgeblendete Spalten zurücksetzt.',
        'Monospace for IPs and MACs': 'Feste Zeichenbreite für IPs und MACs',
        'Coloured log levels': 'Farbige Log-Stufen',
        'Live View tools': 'Werkzeuge für die Live View',
        'Click a source or destination address in Firewall → Log Files → Live View to filter by it, look up its hostname, copy it or open a prefilled firewall rule.': 'Ein Klick auf eine Quell- oder Zieladresse unter Firewall → Log Files → Live View filtert danach, sucht den Hostnamen, kopiert sie oder öffnet eine vorausgefüllte Firewall-Regel.',

        'Status on login page': 'Status auf der Anmeldeseite',
        'Shows whether the WAN is online, the uptime and the details selected below before login. Updated every minute.': 'Zeigt schon vor der Anmeldung, ob das WAN online ist, die Laufzeit und die unten gewählten Angaben. Wird jede Minute aktualisiert.',
        'Login status: internal networks only': 'Anmeldestatus: nur interne Netze',
        'Only clients from your internal networks see the status. Internal means the subnets of enabled interfaces that have no gateway and no DHCP/PPPoE uplink, plus localhost. Everyone else sees a plain login page. Turn this off only if you also want to see the status over VPN tunnels that are not assigned as interfaces.': 'Nur Geräte aus deinen internen Netzen sehen den Status. Intern sind die Subnetze aktiver Schnittstellen ohne Gateway und ohne DHCP/PPPoE-Uplink sowie localhost. Alle anderen sehen eine schlichte Anmeldeseite. Nur ausschalten, wenn du den Status auch über VPN-Tunnel sehen willst, die nicht als Schnittstelle zugewiesen sind.',
        'Login status: gateways': 'Anmeldestatus: Gateways',
        'How many gateways are online, for example "Gateways 2/2".': 'Wie viele Gateways online sind, zum Beispiel „Gateways 2/2“.',
        'Login status: updates': 'Anmeldestatus: Updates',
        'Shows "Update available" when the last firmware check found updates.': 'Zeigt „Update verfügbar“, wenn die letzte Firmware-Prüfung Updates gefunden hat.',
        'Login status: CPU temperature': 'Anmeldestatus: CPU-Temperatur',
        'Only shown if the hardware reports a temperature. Yellow from 70 °C, red from 85 °C.': 'Nur sichtbar, wenn die Hardware eine Temperatur meldet. Gelb ab 70 °C, rot ab 85 °C.',
        'Login status: load and memory': 'Anmeldestatus: Last und Arbeitsspeicher',
        'Login status: disk usage': 'Anmeldestatus: Speicherplatz',
        'Yellow from 85 %, red from 95 %.': 'Gelb ab 85 %, rot ab 95 %.',
        'Login status: reboot required': 'Anmeldestatus: Neustart nötig',
        'Shown when a new kernel was installed but the system has not been rebooted yet.': 'Erscheint, wenn ein neuer Kernel installiert, das System aber noch nicht neu gestartet wurde.',
        'Login page: time-of-day mood': 'Anmeldeseite: Stimmung nach Tageszeit',
        'The background of the login page slowly changes its colour with the time of day: warm in the morning, light blue during the day, rose in the evening and deep blue at night.': 'Der Hintergrund der Anmeldeseite ändert seine Farbe langsam mit der Tageszeit: morgens warm, tagsüber hellblau, abends rosé und nachts tiefblau.',
        'Installable as app': 'Als App installierbar',
        'The GUI can be installed on phones and desktops as a separate app window with an icon. Browsers only offer this with a valid (trusted) HTTPS certificate.': 'Die Oberfläche lässt sich auf Handy und PC als eigenes App-Fenster mit Icon installieren. Browser bieten das nur mit einem gültigen (vertrauenswürdigen) HTTPS-Zertifikat an.',
        'App name': 'App-Name',
        'Name below the app icon. Empty = "JimmyBones".': 'Name unter dem App-Icon. Leer = „JimmyBones“.',

        'Traffic units': 'Einheit für Datenverkehr',
        'Unit for speeds in JB Traffic Graph, JB Top Talkers and JB Speedtest.': 'Einheit für Geschwindigkeiten in JB Traffic Graph, JB Top Talkers und JB Speedtest.',
        'Bits per second (Mbit/s)': 'Bit pro Sekunde (Mbit/s)',
        'Bytes per second (MB/s)': 'Byte pro Sekunde (MB/s)',
        'Refresh rate': 'Aktualisierung',
        'How often the dashboard widgets fetch new data. Economical halves the load on the firewall; live streams such as CPU and the firewall log are not affected.': 'Wie oft die Dashboard-Widgets neue Daten holen. „Sparsam“ halbiert die Last auf der Firewall. Live-Daten wie CPU und Firewall-Log sind davon nicht betroffen.',
        'Fast (twice as often)': 'Schnell (doppelt so oft)',
        'Economical (half as often)': 'Sparsam (halb so oft)',
        'Speedtest: automatic tests': 'Speedtest: automatische Tests',
        'Runs JB Speedtest in the background on a fixed schedule. Each test transfers a lot of data; on metered connections keep this off.': 'Führt JB Speedtest nach festem Zeitplan im Hintergrund aus. Jeder Test überträgt viele Daten, bei begrenztem Datenvolumen also besser ausgeschaltet lassen.',
        'Off (only manually)': 'Aus (nur von Hand)',
        'Every hour': 'Jede Stunde',
        'Every 3 hours': 'Alle 3 Stunden',
        'Every 6 hours': 'Alle 6 Stunden',
        'Every 12 hours': 'Alle 12 Stunden',
        'Once a day': 'Einmal am Tag',
        'Speedtest: server ID': 'Speedtest: Server-ID',
        'Numeric server ID from speedtest.net (shown in the server list of the Ookla CLI with speedtest -L). Empty = nearest server is chosen automatically.': 'Server-Nummer von speedtest.net (steht in der Serverliste der Ookla CLI mit speedtest -L). Leer = der nächste Server wird automatisch gewählt.',
        'automatic': 'automatisch',
        'Speedtest: history': 'Speedtest: Verlauf',
        'Number of tests kept for the history chart.': 'Anzahl der Tests, die für das Verlaufsdiagramm gespeichert werden.',
        '24 tests': '24 Tests',
        '48 tests': '48 Tests',
        '96 tests': '96 Tests',
        '200 tests': '200 Tests',
        'IP Check: proxycheck.io API key': 'IP Check: API-Schlüssel für proxycheck.io',
        'Optional free key from proxycheck.io. Without a key 100 lookups per day are possible, with a free key 1,000. The key stays on the firewall and is never sent to the browser.': 'Optionaler kostenloser Schlüssel von proxycheck.io. Ohne Schlüssel sind 100 Abfragen pro Tag möglich, mit kostenlosem Schlüssel 1.000. Der Schlüssel bleibt auf der Firewall und wird nie an den Browser gesendet.',
        'none': 'keiner',
        'IP Check: check interval': 'IP Check: Prüfabstand',
        'How often JB IP Check looks up the public addresses. Each check uses one lookup per address, so every 15 minutes needs an API key. The reload button in the widget always checks at once.': 'Wie oft JB IP Check die öffentlichen Adressen abfragt. Jede Prüfung braucht eine Abfrage pro Adresse, alle 15 Minuten geht deshalb nur mit API-Schlüssel. Der Knopf zum Neuladen im Widget prüft immer sofort.',
        'Every 15 minutes': 'Alle 15 Minuten',
        'IP Check: check IPv6': 'IP Check: IPv6 prüfen',
        'Also find and check the public IPv6 address.': 'Auch die öffentliche IPv6-Adresse ermitteln und prüfen.',
        'IP Check: reverse DNS': 'IP Check: Reverse DNS',
        'Look up the PTR record of the public addresses with the DNS resolver of the firewall.': 'Den PTR-Eintrag der öffentlichen Adressen über den DNS-Resolver der Firewall abfragen.',
        'Firewall Map: your location': 'Firewall Map: dein Standort',
        'Two-letter country code (for example DE) used as the start point of the connection arcs. Empty = detected automatically from the public address.': 'Ländercode mit zwei Buchstaben (zum Beispiel DE) als Startpunkt der Verbindungslinien. Leer = wird automatisch aus der öffentlichen Adresse ermittelt.',
        'Firewall Map: start view': 'Firewall Map: Startansicht',
        'View that JB Firewall Map shows when the dashboard is opened.': 'Ansicht, die JB Firewall Map beim Öffnen des Dashboards zeigt.',
        'Live connections': 'Live-Verbindungen',
        'Blocked': 'Blockiert',
        'Passed': 'Erlaubt',
        'Firewall Map: log entries': 'Firewall Map: Log-Einträge',
        'Number of firewall log entries evaluated for the Blocked and Passed views. More entries cover a longer period but take longer to read.': 'Anzahl der Firewall-Log-Einträge, die für die Ansichten „Blockiert“ und „Erlaubt“ ausgewertet werden. Mehr Einträge decken einen längeren Zeitraum ab, das Einlesen dauert aber länger.',
        '1,000 entries': '1.000 Einträge',
        '5,000 entries': '5.000 Einträge',
        '10,000 entries': '10.000 Einträge',
        '20,000 entries': '20.000 Einträge',
        'Uptime Monitor: targets': 'Uptime Monitor: Ziele',
        'One target per line, optionally with a name in front. An address or host name is pinged, host:port tests a TCP port and an http:// or https:// address checks a web page. Example:': 'Ein Ziel pro Zeile, auf Wunsch mit einem Namen davor. Eine Adresse oder ein Hostname wird angepingt, host:port prüft einen TCP-Port und eine Adresse mit http:// oder https:// prüft eine Webseite. Beispiel:',
        'Up to 20 targets, checked every minute.': 'Bis zu 20 Ziele, jede Minute geprüft.',
        'New Devices: watch the network': 'New Devices: Netzwerk beobachten',
        'Remember every device seen in the ARP and NDP tables and show devices that were never seen before in JB New Devices. Devices present on the first run are taken over as known.': 'Merkt sich jedes Gerät aus den ARP- und NDP-Tabellen und zeigt bisher unbekannte Geräte in JB New Devices. Geräte vom ersten Durchlauf gelten als bekannt.',
        'Internet Outages: record outages': 'Internet Outages: Ausfälle aufzeichnen',
        'Record every minute whether the monitored gateways are online and show internet outages in JB Internet Outages.': 'Hält jede Minute fest, ob die überwachten Gateways online sind, und zeigt Internet-Ausfälle in JB Internet Outages.',

        'Send by e-mail': 'Per E-Mail senden',
        'Send the report from Reporting: JB Weekly Report once a week by e-mail. It covers the last seven full days.': 'Sendet den Bericht aus Reporting: JB Weekly Report einmal pro Woche per E-Mail. Er umfasst die letzten sieben vollen Tage.',
        'Day': 'Tag',
        'Day of the week on which the report is sent.': 'Wochentag, an dem der Bericht gesendet wird.',
        'Monday': 'Montag',
        'Tuesday': 'Dienstag',
        'Wednesday': 'Mittwoch',
        'Thursday': 'Donnerstag',
        'Friday': 'Freitag',
        'Saturday': 'Samstag',
        'Sunday': 'Sonntag',
        'Time': 'Uhrzeit',
        'The e-mail goes out a few minutes after this hour. If the firewall is off or the mail server cannot be reached, it is tried again every hour for one day.': 'Die E-Mail geht wenige Minuten nach dieser Uhrzeit raus. Ist die Firewall aus oder der Mailserver nicht erreichbar, wird es einen Tag lang jede Stunde erneut versucht.',
        'Recipients': 'Empfänger',
        'One or more e-mail addresses, separated by commas. Up to ten are possible.': 'Eine oder mehrere E-Mail-Adressen, durch Kommas getrennt. Bis zu zehn sind möglich.',
        'Sender': 'Absender',
        'Leave empty to use the user name, if it is an e-mail address, or else the first recipient. Many mail providers only accept your own address here.': 'Leer lassen, um den Benutzernamen zu verwenden, wenn er eine E-Mail-Adresse ist, sonst den ersten Empfänger. Viele Anbieter akzeptieren hier nur deine eigene Adresse.',
        'Mail server': 'Mailserver',
        'SMTP server of your mail provider, for example smtp.example.com.': 'SMTP-Server deines Mail-Anbieters, zum Beispiel smtp.example.com.',
        'Port': 'Port',
        '587 for STARTTLS, 465 for TLS.': '587 für STARTTLS, 465 für TLS.',
        'Encryption': 'Verschlüsselung',
        'Without encryption the user name, the password and the report can be read on the way to the mail server.': 'Ohne Verschlüsselung können Benutzername, Passwort und Bericht auf dem Weg zum Mailserver mitgelesen werden.',
        'STARTTLS (usually port 587)': 'STARTTLS (meist Port 587)',
        'TLS (usually port 465)': 'TLS (meist Port 465)',
        'None (usually port 25)': 'Keine (meist Port 25)',
        'Check certificate': 'Zertifikat prüfen',
        'Only turn this off for your own mail server with a self-signed certificate.': 'Nur ausschalten, wenn du einen eigenen Mailserver mit selbst signiertem Zertifikat hast.',
        'User name': 'Benutzername',
        'Leave empty if the mail server needs no login.': 'Leer lassen, wenn der Mailserver keine Anmeldung braucht.',
        'Password': 'Passwort',
        'Leave empty to keep the saved password. It is stored in the configuration of the firewall and never shown again. Providers with two-factor login usually need an app password.': 'Leer lassen, um das gespeicherte Passwort zu behalten. Es steht in der Konfiguration der Firewall und wird nie wieder angezeigt. Anbieter mit Zwei-Faktor-Anmeldung brauchen meist ein App-Passwort.',
        'Save and send now': 'Speichern und jetzt senden',
        'Open the report': 'Bericht öffnen',
        'Sends the current report once to all recipients, to check the settings. Press Save and apply afterwards to turn the weekly e-mail on or off.': 'Sendet den aktuellen Bericht einmal an alle Empfänger, um die Einstellungen zu prüfen. Klicke danach auf „Speichern und anwenden“, um die wöchentliche E-Mail ein- oder auszuschalten.',
        'Saving and sending …': 'Wird gespeichert und gesendet …',
        'The report has been sent.': 'Der Bericht wurde gesendet.',
        'Sent, but some recipients were refused.': 'Gesendet, aber einige Empfänger wurden abgelehnt.',
        'The e-mail could not be sent.': 'Die E-Mail konnte nicht gesendet werden.',
        'Please correct the marked fields first.': 'Bitte korrigiere zuerst die markierten Felder.',
        'The mail server did not accept the user name or password.': 'Der Mailserver hat Benutzername oder Passwort nicht angenommen.',
        'The mail server refused the recipient.': 'Der Mailserver hat den Empfänger abgelehnt.',
        'The mail server refused the sender address.': 'Der Mailserver hat die Absenderadresse abgelehnt.',
        'The mail server does not support the chosen encryption or login.': 'Der Mailserver unterstützt die gewählte Verschlüsselung oder Anmeldung nicht.',
        'The certificate of the mail server is not valid.': 'Das Zertifikat des Mailservers ist nicht gültig.',
        'The encrypted connection failed. Port and encryption probably do not match.': 'Die verschlüsselte Verbindung ist fehlgeschlagen. Vermutlich passen Port und Verschlüsselung nicht zusammen.',
        'The mail server cannot be reached.': 'Der Mailserver ist nicht erreichbar.',
        'Another e-mail is being sent right now.': 'Es wird gerade schon eine E-Mail gesendet.',
        'Please enter a recipient and a mail server first.': 'Bitte trage zuerst einen Empfänger und einen Mailserver ein.',

        'Logo (dark mode)': 'Logo (dunkler Modus)',
        'Top left in the header and on the login page. Ideal: landscape, about 390 × 96 px, transparent background.': 'Oben links in der Kopfzeile und auf der Anmeldeseite. Ideal: Querformat, etwa 390 × 96 px, durchsichtiger Hintergrund.',
        'Logo (light mode, optional)': 'Logo (heller Modus, optional)',
        'Only needed if the dark logo is hard to read on a light background. Empty = the dark mode logo is used.': 'Nur nötig, wenn das dunkle Logo auf hellem Hintergrund schlecht lesbar ist. Leer = das Logo für den dunklen Modus wird verwendet.',
        'Icon': 'Icon',
        'Collapsed sidebar, browser tab and app icon. Ideal: square, at least 192 × 192 px.': 'Eingeklappte Seitenleiste, Browser-Tab und App-Icon. Ideal: quadratisch, mindestens 192 × 192 px.',
        'Choose image': 'Bild auswählen',
        'Default': 'Standard',
        'Custom image': 'Eigenes Bild',
        'Same as logo (dark)': 'Wie Logo (dunkel)',
        'JimmyBones default': 'JimmyBones-Standard',
        'Please choose a PNG, JPG, WebP or GIF image.': 'Bitte wähle ein Bild im Format PNG, JPG, WebP oder GIF.',
        'The image is too large (max. 256 KB).': 'Das Bild ist zu groß (höchstens 256 KB).',
        'Save and apply': 'Speichern und anwenden',

        'Please enter a time in 24-hour HH:MM format, for example 20:00.': 'Bitte gib eine Uhrzeit im Format HH:MM ein, zum Beispiel 20:00.',
        'Please enter a time in 24-hour HH:MM format, for example 07:00.': 'Bitte gib eine Uhrzeit im Format HH:MM ein, zum Beispiel 07:00.',
        'Please enter a colour as #RRGGBB, for example #3b9eff.': 'Bitte gib eine Farbe als #RRGGBB ein, zum Beispiel #3b9eff.',
        'At most 40 characters, without < > " \\.': 'Höchstens 40 Zeichen, ohne < > " \\.',
        'Only PNG, JPG, WebP or GIF images are allowed.': 'Nur Bilder im Format PNG, JPG, WebP oder GIF sind erlaubt.',
        'The image file is corrupt.': 'Die Bilddatei ist beschädigt.',
        'The image is too large (max. %d KB).': 'Das Bild ist zu groß (höchstens %d KB).',
        'The file is not a valid image.': 'Die Datei ist kein gültiges Bild.',
        'Please enter the numeric server ID from speedtest.net or leave the field empty.': 'Bitte gib die Server-Nummer von speedtest.net ein oder lass das Feld leer.',
        'The API key may only contain letters, digits and dashes.': 'Der API-Schlüssel darf nur Buchstaben, Ziffern und Bindestriche enthalten.',
        'Please enter a two-letter country code such as DE, or leave the field empty.': 'Bitte gib einen Ländercode mit zwei Buchstaben wie DE ein oder lass das Feld leer.',
        'Please enter a host name or an IP address.': 'Bitte gib einen Hostnamen oder eine IP-Adresse ein.',
        'Please enter a port between 1 and 65535.': 'Bitte gib einen Port zwischen 1 und 65535 ein.',
        'Dark mode start and light mode start must be different times.': 'Beginn des dunklen und des hellen Modus müssen verschiedene Uhrzeiten sein.',
        'Please choose a custom colour.': 'Bitte wähle eine eigene Farbe.',
        'Checking every 15 minutes needs a proxycheck.io API key, because the free limit is 100 lookups per day.': 'Eine Prüfung alle 15 Minuten braucht einen API-Schlüssel von proxycheck.io, weil ohne Schlüssel nur 100 Abfragen pro Tag möglich sind.',
        'Line %d: "%s" is not an address, host name, host:port or web address.': 'Zeile %d: „%s“ ist keine Adresse, kein Hostname, kein host:port und keine Webadresse.',
        'Up to 20 targets are possible.': 'Bis zu 20 Ziele sind möglich.',
        '"%s" is not an e-mail address.': '„%s“ ist keine E-Mail-Adresse.',
        'Up to 10 recipients are possible.': 'Bis zu 10 Empfänger sind möglich.',
        'Please enter at least one recipient.': 'Bitte trage mindestens einen Empfänger ein.',
        'Please enter the mail server.': 'Bitte trage den Mailserver ein.'
    };
    const PATTERNS = Object.keys(DE).filter(k => /%[ds]/.test(k)).map(k => [
        new RegExp('^' + k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/%d/g, '(\\d+)').replace(/%s/g, '(.*?)') + '$'), DE[k]
    ]);
    const ATTRS = ['title', 'aria-label', 'placeholder'];

    function german() {
        return window.jbLocale ? window.jbLocale.getLang() === 'de' : /^de/i.test(document.documentElement.lang || '');
    }

    function lookup(text) {
        if (Object.prototype.hasOwnProperty.call(DE, text)) {
            return DE[text];
        }
        for (const [re, out] of PATTERNS) {
            const m = text.match(re);
            if (m) {
                let i = 1;
                return out.replace(/%[ds]/g, () => m[i++]);
            }
        }
        return null;
    }

    function tr(text) {
        return (german() && lookup(text)) || text;
    }

    function swap(store, key, current, write) {
        const old = store[key];
        const source = old && current === old.shown ? old.source : current;
        const text = source.replace(/\s+/g, ' ').trim();
        const hit = text && german() ? lookup(text) : null;
        const shown = hit === null || !text ? source : source.match(/^\s*/)[0] + hit + source.match(/\s*$/)[0];
        if (shown !== source || old) {
            store[key] = { source, shown };
        }
        if (shown !== current) {
            write(shown);
        }
    }

    function translate(root) {
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
            const n = walker.currentNode;
            if (!n.parentElement.closest('script, style, textarea, code')) {
                swap(n, 'jbText', n.nodeValue, v => { n.nodeValue = v; });
            }
        }
        root.querySelectorAll('[title], [aria-label], [placeholder]').forEach(el => ATTRS.filter(a => el.hasAttribute(a)).forEach(a => {
            swap(el, 'jbAttr-' + a, el.getAttribute(a), v => el.setAttribute(a, v));
        }));
    }

    function source(el) {
        const n = el.firstChild;
        return n && n.jbText && n.jbText.shown === n.nodeValue ? n.jbText.source : el.textContent;
    }

    function start(root) {
        const all = () => {
            translate(root);
            const $selects = window.jQuery(root).find('select.selectpicker');
            if ($selects.length && $selects.selectpicker) {
                $selects.selectpicker('refresh');
            }
        };
        let queued = false;
        new MutationObserver(() => {
            if (!queued) {
                queued = true;
                Promise.resolve().then(() => {
                    queued = false;
                    translate(root);
                });
            }
        }).observe(root, { childList: true, subtree: true });
        document.addEventListener('jb-locale', all);
        translate(root);
        return all;
    }

    window.jbSettingsText = { tr, source, start };
})();
