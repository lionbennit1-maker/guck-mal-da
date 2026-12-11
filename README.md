# Guck mal da! – Prototyp (Web-App/PWA)

Lern- und Reise-App für Kinder (4–14) mit Storch-Maskottchen, nach dem Businessplan.

## Funktionen
- Storch benennen (Onboarding), Storch begleitet durch alle Seiten
- 📷 Kamera: Foto machen → Storch „erkennt“ den Ort (Prototyp: über Standort im Umkreis von 400 m, sonst Auswahl aus der Liste)
- Kindgerechte Erklärung + 🔊 Vorlesen (Sprachausgabe des Geräts), Quiz mit Federn als Belohnung
- 🗺️ Karte (OpenStreetMap) mit Route vom fotografierten Ort zu den übrigen Sehenswürdigkeiten
- 🌍 Drehbarer Globus mit entdeckten Städten
- 🪶 Federladen: Outfits für den Storch, freischaltbares Spiel (Storchen-Memory)
- Farbdesign passt sich der Stadt an (Kiel, Hamburg, Berlin, Paris = Beispiel für kostenpflichtiges Land)

## Starten (lokal)
```
cd "Guck Mal!" && python3 -m http.server 8080
```
Dann im Browser `http://localhost:8080` öffnen.

## Auf dem iPhone als App
Kamera und Standort funktionieren auf dem iPhone nur über **HTTPS**. Ordner auf einen kostenlosen Hoster legen (z. B. GitHub Pages, Netlify Drop oder Vercel), Seite in **Safari** öffnen → Teilen → **„Zum Home-Bildschirm“**. Dann startet sie im Vollbild mit eigenem Symbol.

## Supabase (Spielstand in der Cloud)
1. Projekt auf supabase.com anlegen.
2. `supabase/schema.sql` im SQL-Editor ausführen.
3. Authentication → Providers → **Anonymous** einschalten.
4. In `config.js` Projekt-URL und `anon public` Key eintragen.
Ohne Eintrag läuft alles lokal im Browser-Speicher.

Datenschutz (Kinder): kein Konto, keine E-Mail, keine Standorte oder Fotos gespeichert; nur Spielstand unter anonymer ID.
