# Geschützter KvK-Bericht – Kingshot (Testlauf)

Statische Website für GitHub Pages, **passwortgeschützt**. Standardsprache Englisch, umschaltbar auf Deutsch, Koreanisch, Spanisch, Niederländisch, Portugiesisch und Arabisch (mit Rechts-nach-links-Darstellung).

## Wie der Schutz funktioniert

Alle Berichtsdaten und Texte liegen nur verschlüsselt in `data.enc.js` (AES-256-GCM, Schlüssel per PBKDF2-SHA256 mit 600 000 Runden aus dem Passwort). Erst nach Eingabe des richtigen Passworts entschlüsselt der Browser die Daten. Wer die Dateien direkt abruft, sieht nur unlesbaren Zeichensalat.

Das Passwort steht **nicht** in diesem Repository. Teile es nur direkt mit den Leuten, die den Bericht sehen sollen.

## Dateien

| Datei | Inhalt |
|---|---|
| `index.html` | die Seite mit Passwortabfrage |
| `gate.js` | Passwortabfrage und Entschlüsselung |
| `data.enc.js` | verschlüsselte Daten und Texte |
| `app.js` | Darstellung nach dem Entsperren, inkl. Schlachtplan |
| `style.css` | Aussehen |
| `.nojekyll` | sorgt dafür, dass GitHub die Dateien unverändert ausliefert |

## Wichtig beim Umstieg von der ungeschützten Version

Die alten Dateien `data.js` und `i18n.js` enthielten die Daten im Klartext. Auch wenn du sie löschst, bleiben sie im Verlauf (Commits) eines öffentlichen Repositorys einsehbar. Deshalb:

1. Altes Repository löschen: **Settings → General → ganz unten «Delete this repository»**.
2. Neues Repository mit **demselben Namen** anlegen (Public) – dann bleibt die Adresse gleich.
3. **Add file → Upload files**, alle Dateien aus diesem ZIP hochladen (alle direkt im Hauptverzeichnis), **Commit changes**.
4. **Settings → Pages**: Source «Deploy from a branch», Branch `main`, Ordner `/ (root)`, **Save**.

## Register «Battle plan» (Testversion)

- Start 19:00 UTC, pro Allianz 5 Minuten: alle Teilnehmer greifen gemeinsam eine Allianz an, dann die nächste.
- Zeitstrahl, Wellen mit Zuteilung «Zielstadt → Angreifer», und «My orders»: Name wählen, dann sieht jeder seine Ziele pro Welle – in UTC und in der eigenen Ortszeit.
- Zuteilung: stärkste Angreifer auf die stärksten Städte; Städte ab 8 Mio. bekommen zwei, ab 20 Mio. drei Angreifer; bis zu zwei Märsche pro Person und Welle.
- In der Testversion sind die fünf Farm-Allianzen erfunden und die Teilnehmer eine Beispielauswahl. Für den Ernstfall: Teilnehmerliste aus der Abstimmung und Gegnerdaten an Claude schicken → neue `data.enc.js`.

## Bedienung

- Passwort eingeben, **Open**. Mit «Remember on this device» merkt sich der Browser das Passwort; sonst nur bis der Tab geschlossen wird.
- **Lock** oben rechts sperrt die Seite wieder und löscht das gemerkte Passwort.
- Sprache: Menü auf der Sperrseite oder oben rechts. Direktlinks: `?lang=de`, `?lang=ko`, `?lang=es`, `?lang=nl`, `?lang=pt`, `?lang=ar`.

## Daten aktualisieren oder Passwort ändern

Neue Daten oder ein neues Passwort bedeuten eine neue `data.enc.js` (von Claude erzeugt). Einfach hochladen und die alte ersetzen.

## Aktualisieren und Versionsnummern

Bei jedem Update **alle Dateien** hochladen und überschreiben. `index.html` lädt die Skripte mit einer Versionsnummer (`?v=5`); dadurch holen Handys und Browser nach einem Update automatisch die neuen Dateien statt alte aus dem Zwischenspeicher.

---

## English

Password-protected static site in 7 languages (English default; German, Korean, Spanish, Dutch, Portuguese, Arabic with right-to-left layout). All report data and texts are only stored encrypted in `data.enc.js` (AES-256-GCM, key derived from the password with PBKDF2-SHA256, 600,000 iterations); the browser decrypts them after the correct password is entered. The password is not stored in this repository – share it directly. *Remember on this device* keeps it in the browser; **Lock** removes it again.
