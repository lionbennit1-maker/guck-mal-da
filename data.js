// Inhalte des Prototyps: Städte, Sehenswürdigkeiten, Quizfragen, Outfits
window.GMD_DATA = {
  cities: [
    {
      id: "kiel", name: "Kiel", country: "Deutschland", lat: 54.3233, lon: 10.1228,
      theme: { primary: "#1f6fb2", accent: "#ffd23f", bg: "#e6f3ff" }, outfit: "kapitaen",
      sights: [
        { id: "kiel-rathaus", name: "Kieler Rathaus", lat: 54.3197, lon: 10.1323, emoji: "🏛️",
          story: "Der Rathausturm ist 106 Meter hoch! Er sieht aus wie der Turm in Venedig. Von oben kannst du bis zum Meer gucken.",
          quiz: [
            { q: "Wie hoch ist der Rathausturm ungefähr?", a: ["10 Meter", "106 Meter", "1000 Meter"], c: 1 },
            { q: "Welche Stadt hat einen ähnlichen Turm?", a: ["Venedig", "Paris", "Rom"], c: 0 } ] },
        { id: "kiel-hoernbruecke", name: "Hörnbrücke", lat: 54.3149, lon: 10.1339, emoji: "🌉",
          story: "Die Hörnbrücke kann sich zusammenklappen wie ein Zollstock! So passen große Schiffe durch.",
          quiz: [
            { q: "Wie öffnet sich die Hörnbrücke?", a: ["Sie klappt zusammen", "Sie schwimmt weg", "Gar nicht"], c: 0 },
            { q: "Warum öffnet sie sich?", a: ["Damit Schiffe durchkommen", "Zum Spaß", "Für Vögel"], c: 0 } ] },
        { id: "kiel-schifffahrtsmuseum", name: "Schifffahrtsmuseum", lat: 54.3260, lon: 10.1430, emoji: "⚓",
          story: "Früher war hier eine Fischhalle. Heute kannst du alte Schiffe anschauen und lernen, wie Seeleute gelebt haben.",
          quiz: [
            { q: "Was war das Museum früher?", a: ["Eine Schule", "Eine Fischhalle", "Ein Bahnhof"], c: 1 } ] },
        { id: "kiel-kiellinie", name: "Kiellinie", lat: 54.3330, lon: 10.1490, emoji: "⛵",
          story: "An der Kiellinie startet jedes Jahr die Kieler Woche, eines der größten Segelfeste der Welt.",
          quiz: [
            { q: "Welches große Fest gibt es in Kiel?", a: ["Kieler Woche", "Oktoberfest", "Karneval"], c: 0 } ] }
      ]
    },
    {
      id: "hamburg", name: "Hamburg", country: "Deutschland", lat: 53.5511, lon: 9.9937,
      theme: { primary: "#c8102e", accent: "#ffffff", bg: "#fff0f0" }, outfit: "matrose",
      sights: [
        { id: "hh-elphi", name: "Elbphilharmonie", lat: 53.5413, lon: 9.9841, emoji: "🎵",
          story: "Die Elbphilharmonie sieht aus wie eine Welle aus Glas. Drinnen spielen Orchester Musik für tausende Menschen.",
          quiz: [
            { q: "Wie sieht das Dach aus?", a: ["Wie eine Welle", "Wie ein Würfel", "Wie ein Hut"], c: 0 },
            { q: "Was macht man drinnen?", a: ["Schwimmen", "Musik hören", "Einkaufen"], c: 1 } ] },
        { id: "hh-michel", name: "Michel", lat: 53.5482, lon: 9.9790, emoji: "⛪",
          story: "Der Michel ist die berühmteste Kirche Hamburgs. Jeden Tag bläst ein Türmer vom Turm Trompete!",
          quiz: [
            { q: "Was macht der Türmer?", a: ["Er singt", "Er bläst Trompete", "Er läutet nie"], c: 1 } ] },
        { id: "hh-miniatur", name: "Miniatur Wunderland", lat: 53.5437, lon: 9.9888, emoji: "🚂",
          story: "Hier gibt es die größte Modelleisenbahn der Welt – mit winzigen Zügen, Flughäfen und Bergen.",
          quiz: [
            { q: "Was gibt es im Miniatur Wunderland?", a: ["Echte Elefanten", "Die größte Modelleisenbahn", "Ein Meer"], c: 1 } ] }
      ]
    },
    {
      id: "berlin", name: "Berlin", country: "Deutschland", lat: 52.52, lon: 13.405,
      theme: { primary: "#333333", accent: "#ffcc00", bg: "#f4f4f4" }, outfit: "baer",
      sights: [
        { id: "b-tor", name: "Brandenburger Tor", lat: 52.5163, lon: 13.3777, emoji: "🏛️",
          story: "Oben auf dem Tor fährt eine Göttin mit vier Pferden – das nennt man Quadriga.",
          quiz: [
            { q: "Wie viele Pferde hat die Quadriga?", a: ["Zwei", "Vier", "Sechs"], c: 1 } ] },
        { id: "b-fernsehturm", name: "Fernsehturm", lat: 52.5208, lon: 13.4094, emoji: "🗼",
          story: "Der Fernsehturm ist das höchste Bauwerk Deutschlands. In der Kugel oben dreht sich ein Restaurant!",
          quiz: [
            { q: "Was dreht sich oben in der Kugel?", a: ["Ein Restaurant", "Ein Karussell", "Nichts"], c: 0 } ] },
        { id: "b-naturkunde", name: "Naturkundemuseum", lat: 52.5302, lon: 13.3795, emoji: "🦕",
          story: "Hier steht eines der größten Dinosaurier-Skelette der Welt. Es ist so hoch wie ein Haus!",
          quiz: [
            { q: "Was steht im Naturkundemuseum?", a: ["Ein Dino-Skelett", "Ein Flugzeug", "Ein Schiff"], c: 0 } ] }
      ]
    },
    {
      id: "paris", name: "Paris", country: "Frankreich", lat: 48.8566, lon: 2.3522, premium: "4,95 €",
      theme: { primary: "#002395", accent: "#ed2939", bg: "#f0f3ff" }, outfit: "baskenmuetze",
      sights: [
        { id: "p-eiffel", name: "Eiffelturm", lat: 48.8584, lon: 2.2945, emoji: "🗼",
          story: "Der Eiffelturm ist aus Eisen und wird alle paar Jahre neu angemalt – mit 60 Tonnen Farbe!",
          quiz: [
            { q: "Woraus ist der Eiffelturm?", a: ["Holz", "Eisen", "Glas"], c: 1 } ] },
        { id: "p-louvre", name: "Louvre", lat: 48.8606, lon: 2.3376, emoji: "🖼️",
          story: "Im Louvre hängt die Mona Lisa. Vor dem Museum steht eine riesige Pyramide aus Glas.",
          quiz: [
            { q: "Welches berühmte Bild hängt im Louvre?", a: ["Mona Lisa", "Sternennacht", "Der Schrei"], c: 0 } ] }
      ]
    }
  ],
  outfits: [
    { id: "keins", name: "Ohne", price: 0 },
    { id: "kapitaen", name: "Kapitänsmütze", price: 10 },
    { id: "matrose", name: "Matrosenmütze", price: 15 },
    { id: "baer", name: "Berliner Bärenohren", price: 20 },
    { id: "baskenmuetze", name: "Baskenmütze", price: 25 },
    { id: "krone", name: "Goldene Krone", price: 60 }
  ],
  games: [
    { id: "memory", name: "Storchen-Memory", price: 20, emoji: "🃏" }
  ],
  rewards: { scan: 5, correct: 3 }
};
