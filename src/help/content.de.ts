import { HelpContent } from './types';

export const helpDe: HelpContent = {
  PAGE: {
    title: 'Hilfe',
    intro: {
      message:
        'Ordner öffnen, lesen, **mit einem Klick präsentieren** – Ihre Dateien **verlassen dabei Ihren Rechner nicht**.',
      text: 'Markdown Buddy zeigt ganze Ordner mit Markdown-Dateien an: mit Diagrammen, Volltextsuche, Markierungen und Notizen und einem Präsentationsmodus.',
      audience: 'alle, die Markdown-Dokumente lesen, durchsuchen oder vorstellen',
      time: 'ca. 5 Minuten – oder direkt zur Lösung springen',
      points: [
        { text: '**Jede Überschrift wird zu einer Folie** – ein gut gegliedertes Dokument ist schon eine fertige Präsentation.' },
        { text: '**Shift gedrückt halten und Text ziehen** markiert ihn; ein Klick auf die {Markierung} öffnet die Notiz dazu.' },
        { text: 'Notizen liegen **nur in diesem Browser** – mit „Alle kopieren“ sichern Sie sie dauerhaft.' },
      ],
      entries: [
        { ico: '👋', label: 'Ich bin neu hier', sub: 'Erste Schritte in vier Schritten', to: 'erste-schritte' },
        { ico: '🎬', label: 'Ich will präsentieren', sub: 'Vom Dokument zur Folie', to: 'praesentieren' },
        { ico: '🖍️', label: 'Ich will mir Notizen machen', sub: 'Markieren und kommentieren', to: 'notizen' },
        { ico: '🛠️', label: 'Etwas klappt nicht', sub: 'Problemlöser', to: 'probleme' },
      ],
    },
    next: {
      text: 'Öffnen Sie einen Ordner mit Ihren Dokumenten und probieren Sie die Suche aus: `Strg/⌘ + Shift + F`.',
      links: [
        { to: 'weitergeben', label: 'Dokument weitergeben' },
        { to: 'kuerzel', label: 'Alle Tastenkürzel' },
      ],
    },
  },

  SECTIONS: [
    {
      type: 'howto',
      id: 'erste-schritte',
      title: 'Erste Schritte',
      desc: 'Haken Sie die Schritte ab, während Sie sie ausprobieren – der Fortschritt bleibt gespeichert.',
      steps: [
        {
          id: 's-ordner',
          title: 'Ordner öffnen',
          text: 'Klicken Sie oben in der Seitenleiste auf den Ordner-Kasten und dann auf **„Ordner öffnen…“** – oder drücken Sie `Strg/⌘ + O`. Einzelne Dateien öffnen Sie mit **„Dateien öffnen…“** oder ziehen sie ins Fenster.',
          result: 'Der Browser fragt nach Zugriff auf den Ordner. Danach steht unter **DATEIEN** der Dateibaum.',
          trouble: { label: 'Der Browser will die Dateien „hochladen“', to: 'p-hochladen' },
        },
        {
          id: 's-dokument',
          title: 'Dokument auswählen',
          text: 'Klicken Sie im Dateibaum auf eine Markdown-Datei. Über das Feld **„Dateien filtern…“** finden Sie Dateien nach ihrem Namen. Ein Rechtsklick auf eine Datei kopiert Name oder Pfad oder zeigt die **Datei-Info**.',
          result: 'Das Dokument in der Ansicht **Lesen**, mit Diagrammen und Bildern. Unter **GLIEDERUNG** stehen seine Überschriften.',
          trouble: { label: 'Bilder fehlen', to: 'p-bilder' },
        },
        {
          id: 's-navigieren',
          title: 'Im Dokument navigieren',
          text: 'Ein Klick auf eine Überschrift in der {Gliederung} springt dorthin. In der Werkzeugleiste passen Sie Zoom und Textbreite an und wechseln die Ansicht:',
          list: [
            '**Lesen** – das gerenderte Dokument',
            '**Quelltext** – das Markdown mit Zeilennummern und Kopierknopf',
            '**Folien vorbereiten** – Abschnitte für die Präsentation auswählen',
          ],
          result: 'Metadaten am Anfang einer Datei erscheinen zugeklappt als {Seiteneigenschaften}.',
        },
        {
          id: 's-suche',
          title: 'Alle Dateien durchsuchen',
          text: 'Klappen Sie in der Seitenleiste **SUCHE** auf oder drücken Sie `Strg/⌘ + Shift + F`, und tippen Sie mindestens zwei Zeichen. Ein Klick auf einen Treffer öffnet die Datei an dieser Stelle.',
          result: 'Die Fundstelle ist für einige Sekunden orange hervorgehoben.',
        },
      ],
      done: 'Geschafft! Als Nächstes: ein Dokument präsentieren.',
    },
    {
      type: 'howto',
      id: 'praesentieren',
      title: 'Ein Dokument präsentieren',
      desc: 'Aus jedem {Abschnitt} wird eine Folie im Format 16:9. Der Text passt sich der Folie an, lange Abschnitte werden auf mehrere Folien verteilt.',
      steps: [
        {
          id: 's-abschnitte',
          title: 'Abschnitte auswählen (optional)',
          text: 'Wechseln Sie in die Ansicht **Folien vorbereiten**. Dort überspringen Sie Abschnitte, die Sie nicht zeigen wollen, oder starten mit ▶ ab einem bestimmten Abschnitt.',
          result: 'Oben in der Werkzeugleiste steht, wie viele Abschnitte gezeigt werden.',
        },
        {
          id: 's-starten',
          title: 'Präsentation starten',
          text: 'Klicken Sie auf **Präsentieren**. Über den Pfeil daneben wählen Sie **„Vom Anfang“** oder **„Ab aktuellem Abschnitt“**. Auch ▶ neben einer Überschrift in der Gliederung startet dort.',
          result: 'Die Folien im Vollbild, sofern der Browser es erlaubt.',
        },
        {
          id: 's-steuern',
          title: 'Durch die Folien schalten',
          text: 'Steuern Sie die Präsentation mit der Tastatur:',
          list: [
            '`↓`, `Leertaste` oder `Bild ↓` – nächster Schritt',
            '`→` / `←` – nächster / vorheriger Abschnitt',
            '`B` – {Build-Modus}: Listenpunkte einzeln einblenden',
            '`P` – Laserpointer · `D` – helle/dunkle Folien · `S` – Steuerung zeigen',
          ],
          result: 'Ihre Markierungen aus der Leseansicht erscheinen auch auf den Folien.',
        },
        {
          id: 's-beenden',
          title: 'Präsentation beenden',
          text: 'Drücken Sie `Esc`.',
          result: 'Wieder das Dokument.',
        },
      ],
      done: 'Fertig. Tipp: Mit `S` blenden Sie während der Präsentation die Steuerung ein.',
    },
    {
      type: 'howto',
      id: 'notizen',
      title: 'Markieren und Notizen machen',
      steps: [
        {
          id: 's-markieren',
          title: 'Text markieren',
          text: 'Halten Sie in der Ansicht **Lesen** die **Shift-Taste** gedrückt und ziehen Sie über den Text. Ohne Shift bleibt es eine normale Auswahl zum Kopieren.',
          result: 'Der Text ist gelb hinterlegt.',
          trouble: { label: 'Es wird nichts markiert', to: 'p-marker' },
        },
        {
          id: 's-notiz',
          title: 'Notiz anfügen',
          text: 'Klicken Sie auf die Markierung und schreiben Sie Ihre Notiz. **Fertig** oder `Strg/⌘ + Enter` schließt das Feld; gespeichert wird beim Tippen.',
          result: 'Markierungen mit Notiz sind zusätzlich unterstrichen.',
        },
        {
          id: 's-ueberblick',
          title: 'Alle Notizen im Blick',
          text: 'Der Knopf **Notizen** in der Werkzeugleiste öffnet rechts das Notizen-Panel: eine {Dokumentnotiz} und alle Markierungen, nach Überschrift gruppiert. In der Seitenleiste zeigt **NOTIZEN** die Notizen aller Dokumente im Ordner – ein Klick springt an die Stelle.',
        },
        {
          id: 's-sichern',
          title: 'Notizen sichern',
          text: 'Klicken Sie im Notizen-Panel auf **„Alle kopieren“**.',
          result: 'Dokumentnotiz, Markierungen und Notizen als Markdown in der Zwischenablage – bereit für eine Datei, ein Wiki oder ein Ticket.',
          trouble: { label: 'Meine Notizen sind weg', to: 'p-notizen-weg' },
        },
      ],
    },
    {
      type: 'troubleshoot',
      id: 'probleme',
      title: 'Etwas klappt nicht?',
      nav: 'Problemlöser',
      desc: 'Beschreiben Sie, was Sie sehen – oder wählen Sie eine Kategorie.',
      placeholder: 'Was sehen Sie? z. B. „Bild“, „Notizen“, „PlantUML“',
      items: [
        {
          id: 'p-bilder',
          cat: 'Anzeige',
          symptom: 'Ein Bild wird nicht angezeigt',
          sub: 'Statt des Bildes erscheint ein leerer Rahmen oder nur der Alternativtext',
          cause: 'Der Pfad zum Bild stimmt nicht, oder das Bild liegt außerhalb des geöffneten Ordners. Pfade gelten **relativ zur Markdown-Datei**.',
          steps: [
            'Rechtsklick auf die Datei im Dateibaum → **Datei-Info…**. Unter „Bilder“ steht jedes Bild mit Status: Lokal, Fehlt, Extern oder Eingebettet.',
            'Bei „Fehlt“: Pfad in der Datei korrigieren oder den übergeordneten Ordner öffnen, der auch die Bilder enthält.',
          ],
          keywords: ['Grafik', 'Bild', 'png', 'svg', 'Pfad'],
        },
        {
          id: 'p-aenderungen',
          cat: 'Anzeige',
          symptom: 'Änderungen an einer Datei erscheinen nicht',
          sub: 'Sie haben die Datei im Editor gespeichert, sehen aber den alten Stand',
          cause: 'In **Chrome und Edge** liest Markdown Buddy die Datei bei „Laden“ neu. **Firefox und Safari** lesen Dateien nur beim Öffnen des Ordners.',
          steps: [
            'Chrome/Edge: in der Werkzeugleiste auf **Laden** klicken oder `Strg/⌘ + R` drücken.',
            'Firefox/Safari: den Ordner erneut öffnen.',
          ],
          keywords: ['aktualisieren', 'neu laden', 'alt', 'Cache'],
        },
        {
          id: 'p-plantuml',
          cat: 'Diagramme',
          symptom: 'Ein PlantUML-Diagramm erscheint nicht',
          sub: 'Statt des Diagramms steht der Quelltext oder eine Fehlermeldung',
          cause: 'PlantUML-Diagramme werden von einem {PlantUML-Server} im Internet gezeichnet. Ohne Verbindung zum Server oder bei einem Fehler im Diagramm bleibt die Stelle leer.',
          steps: [
            'Internetverbindung prüfen.',
            'Den Diagramm-Quelltext in der Ansicht **Quelltext** auf Tippfehler prüfen.',
            'Eigenen Server eintragen: **Einstellungen → Diagrams → PlantUML Server**.',
          ],
          who: 'Für vertrauliche Inhalte besser **Mermaid** verwenden – Mermaid-Diagramme werden lokal im Browser gezeichnet.',
          keywords: ['uml', 'Diagramm', 'Server', 'offline'],
        },
        {
          id: 'p-mermaid',
          cat: 'Diagramme',
          symptom: 'Ein Mermaid-Diagramm zeigt einen Fehler',
          cause: 'Der Diagramm-Code im Codeblock `mermaid` enthält einen Syntaxfehler.',
          fix: 'Prüfen Sie den Codeblock in der Ansicht **Quelltext**. Häufig fehlen Anführungszeichen um Beschriftungen mit Sonderzeichen.',
          keywords: ['Diagramm', 'Syntax', 'flowchart'],
        },
        {
          id: 'p-notizen-weg',
          cat: 'Notizen',
          symptom: 'Meine Markierungen und Notizen sind weg',
          cause: 'Notizen werden nur im Speicher dieses Browsers abgelegt, je Dateipfad. Sie fehlen, wenn die Browserdaten gelöscht wurden, Sie einen anderen Browser oder Rechner nutzen oder die Datei umbenannt bzw. verschoben wurde.',
          fix: 'Verlorene Notizen lassen sich nicht wiederherstellen. Sichern Sie wichtige Notizen regelmäßig mit **„Alle kopieren“** im Notizen-Panel.',
          keywords: ['verloren', 'gelöscht', 'Markierung', 'Notiz'],
        },
        {
          id: 'p-nicht-gefunden',
          cat: 'Notizen',
          symptom: 'Eine Markierung ist als „nicht mehr gefunden“ gekennzeichnet',
          cause: 'Das Dokument wurde geändert, und der markierte Text steht nicht mehr so darin.',
          fix: 'Die Notiz bleibt erhalten. Lesen Sie sie im Notizen-Panel und löschen Sie die Markierung, wenn sie nicht mehr gebraucht wird.',
          keywords: ['detached', 'Markierung'],
        },
        {
          id: 'p-marker',
          cat: 'Notizen',
          symptom: 'Shift + Ziehen markiert keinen Text',
          cause: 'Markieren geht nur in der Ansicht **Lesen**. Ältere Browser unterstützen die dafür nötige Technik nicht.',
          fix: 'Wechseln Sie in die Ansicht **Lesen**. Hilft das nicht, nutzen Sie eine aktuelle Version von Chrome, Edge, Firefox oder Safari.',
          keywords: ['Marker', 'Highlight', 'gelb'],
        },
        {
          id: 'p-hochladen',
          cat: 'Ordner & Dateien',
          symptom: 'Der Browser fragt, ob er Dateien „hochladen“ darf',
          sub: 'Meist in Firefox und Safari',
          cause: 'Diese Browser öffnen Ordner über den üblichen Hochlade-Dialog. Die Dateien werden dabei **nur gelesen, nicht hochgeladen** – Markdown Buddy läuft vollständig im Browser.',
          fix: 'Bestätigen Sie den Dialog. Für das Neuladen geänderter Dateien siehe „Änderungen an einer Datei erscheinen nicht“.',
          keywords: ['Upload', 'Berechtigung', 'Datenschutz'],
        },
        {
          id: 'p-link',
          cat: 'Ordner & Dateien',
          symptom: 'Ein Link auf eine andere Markdown-Datei öffnet nichts',
          sub: 'Hinweis „Nicht geladen — Datei oder Ordner öffnen“',
          cause: 'Die verlinkte Datei liegt nicht im geöffneten Ordner.',
          fix: 'Öffnen Sie einen Ordner, der beide Dateien enthält, oder öffnen Sie die verlinkte Datei zusätzlich mit **„Dateien öffnen…“**.',
          keywords: ['Verweis', 'Link', 'md'],
        },
        {
          id: 'p-pfad',
          cat: 'Ordner & Dateien',
          symptom: 'Ich finde keinen absoluten Pfad zum Kopieren',
          cause: 'Browser geben den Speicherort eines geöffneten Ordners aus Sicherheitsgründen nicht preis.',
          fix: 'Rechtsklick auf die Datei → **„Relativen Pfad kopieren“** liefert den Pfad ab dem geöffneten Ordner.',
          keywords: ['Pfad', 'Dateipfad', 'kopieren'],
        },
        {
          id: 'p-kuerzel',
          cat: 'Bedienung',
          symptom: 'Tastenkürzel reagieren nicht',
          cause: 'Der Cursor steht in einem Eingabefeld, oder die Kürzel sind ausgeschaltet.',
          fix: 'Klicken Sie ins Dokument und versuchen Sie es erneut. Eingeschaltet werden die Kürzel unter **Einstellungen → Keyboard**.',
          keywords: ['Tastatur', 'Shortcut', 'Taste'],
        },
      ],
    },
    {
      type: 'decision',
      id: 'weitergeben',
      title: 'Wie gebe ich ein Dokument weiter?',
      nav: 'Weitergeben',
      desc: 'Ein, zwei Fragen – dann wissen Sie, welcher Weg passt.',
      start: 'was',
      resultLabel: 'So geht’s',
      nodes: {
        was: {
          q: 'Was möchten Sie weitergeben?',
          options: [
            { label: 'Das Dokument zum Lesen', sub: 'als Datei, z. B. per Mail', to: 'r-pdf' },
            { label: 'Ich stelle es live vor', sub: 'im Termin oder per Bildschirmfreigabe', to: 'live' },
            { label: 'Meine Notizen dazu', to: 'r-notizen' },
            { label: 'Nur wo die Datei liegt', sub: 'Name oder Pfad', to: 'r-pfad' },
          ],
        },
        live: {
          q: 'Brauchen Sie alle Abschnitte?',
          options: [
            { label: 'Ja, alles', to: 'r-alles' },
            { label: 'Nein, nur einen Teil', to: 'r-auswahl' },
          ],
        },
      },
      results: {
        'r-pdf': {
          title: 'Als PDF exportieren',
          text: 'Klicken Sie in der Werkzeugleiste auf **PDF** oder drücken Sie `Strg/⌘ + P`. Diagramme werden mit exportiert.',
        },
        'r-alles': {
          title: 'Vom Anfang präsentieren',
          text: 'Klicken Sie auf **Präsentieren**. Mit `P` haben Sie einen Laserpointer für die Bildschirmfreigabe.',
          go: { label: 'Anleitung Präsentieren', to: 'praesentieren' },
        },
        'r-auswahl': {
          title: 'Abschnitte auswählen und präsentieren',
          text: 'In der Ansicht **Folien vorbereiten** überspringen Sie, was Sie nicht zeigen wollen, und starten mit ▶ ab einem Abschnitt.',
          go: { label: 'Anleitung Präsentieren', to: 's-abschnitte' },
        },
        'r-notizen': {
          title: 'Notizen kopieren',
          text: 'Im Notizen-Panel auf **„Alle kopieren“** klicken – Sie erhalten Dokumentnotiz, Markierungen und Notizen als Markdown zum Einfügen.',
          go: { label: 'Anleitung Notizen', to: 's-sichern' },
        },
        'r-pfad': {
          title: 'Name oder Pfad kopieren',
          text: 'Rechtsklick auf die Datei im Dateibaum → **„Dateinamen kopieren“** oder **„Relativen Pfad kopieren“**.',
        },
      },
    },
    {
      type: 'faq',
      id: 'fragen',
      title: 'Häufige Fragen',
      nav: 'Fragen',
      items: [
        {
          id: 'f-upload',
          q: 'Werden meine Dateien irgendwohin hochgeladen?',
          a: 'Nein. Markdown Buddy ist eine Webseite, die Ihre Dateien nur im Browser liest. **Einzige Ausnahme:** Der Quelltext von PlantUML-Diagrammen wird zum Zeichnen an den {PlantUML-Server} geschickt.',
        },
        {
          id: 'f-browser',
          q: 'Welchen Browser soll ich nutzen?',
          a: 'Am besten **Chrome oder Edge**: Dort liest „Laden“ immer den aktuellen Stand von der Festplatte. Firefox und Safari funktionieren auch, lesen Dateien aber nur beim Öffnen des Ordners.',
        },
        {
          id: 'f-bearbeiten',
          q: 'Kann ich Dateien in Markdown Buddy bearbeiten?',
          a: 'Nein, Markdown Buddy zeigt Dateien nur an. Bearbeiten Sie sie in Ihrem Editor; in Chrome und Edge holt **Laden** danach den neuen Stand.',
        },
        {
          id: 'f-eigenschaften',
          q: 'Was sind die „Seiteneigenschaften“ über manchen Dokumenten?',
          a: 'Das ist das {Frontmatter} der Datei – Metadaten wie Titel, Tags oder Datum. Ein Klick klappt sie auf; Pfade zu anderen Markdown-Dateien sind dort anklickbar.',
        },
        {
          id: 'f-sprache',
          q: 'Wie stelle ich die Sprache um?',
          a: 'Unter **Einstellungen → Behavior → Language**.',
        },
        {
          id: 'f-folien',
          q: 'Wie wird aus meinem Dokument eine gute Präsentation?',
          a: 'Gliedern Sie mit Überschriften der Ebenen 1 bis 3 – jede wird zu einer Folie. Kurze Absätze und Listen wirken am besten; mit dem {Build-Modus} erscheinen Listenpunkte nacheinander.',
        },
      ],
    },
    {
      type: 'shortcuts',
      id: 'kuerzel',
      title: 'Tastenkürzel',
      nav: 'Tastenkürzel',
      desc: '`Strg` unter Windows und Linux, `⌘` auf dem Mac.',
      groups: [
        {
          title: 'In der App',
          rows: [
            ['Strg/⌘ + O', 'Ordner öffnen'],
            ['Strg/⌘ + Shift + O', 'Dateien öffnen'],
            ['Strg/⌘ + Shift + F', 'In allen Dateien suchen'],
            ['Strg/⌘ + R', 'Aktuelle Datei neu laden'],
            ['Strg/⌘ + P', 'Als PDF exportieren'],
            ['Strg/⌘ + Shift + K', 'Alle Ordner einklappen'],
            ['Strg/⌘ + + / − / 0', 'Vergrößern / verkleinern / Zoom zurücksetzen'],
            ['F1 / ?', 'Diese Hilfe öffnen'],
          ],
        },
        {
          title: 'Beim Präsentieren',
          rows: [
            ['↓ / Leertaste / Bild ↓', 'Nächster Schritt'],
            ['↑ / Bild ↑', 'Vorheriger Schritt'],
            ['→ / ←', 'Nächster / vorheriger Abschnitt'],
            ['B', 'Build-Modus an/aus'],
            ['P', 'Laserpointer an/aus'],
            ['D', 'Helle/dunkle Folien'],
            ['S', 'Steuerung zeigen/verbergen'],
            ['Esc', 'Präsentation beenden'],
          ],
        },
      ],
    },
    {
      type: 'glossary',
      id: 'begriffe',
      title: 'Begriffe einfach erklärt',
      nav: 'Begriffe',
    },
  ],

  GLOSSARY: {
    Abschnitt: {
      def: 'Ein Teil des Dokuments ab einer Überschrift der Ebene 1 bis 3 bis zur nächsten. Beim Präsentieren wird jeder Abschnitt zu einer Folie.',
    },
    'Build-Modus': {
      long: 'Taste B beim Präsentieren',
      def: 'Listenpunkte erscheinen nacheinander statt alle auf einmal – so lenken Sie die Aufmerksamkeit Punkt für Punkt.',
    },
    Dokumentnotiz: {
      def: 'Eine freie Notiz zum ganzen Dokument, oben im Notizen-Panel – unabhängig von einzelnen Markierungen.',
    },
    Frontmatter: {
      long: 'YAML-Block am Dateianfang',
      def: 'Metadaten zwischen zwei Zeilen `---` ganz oben in der Datei, z. B. Titel, Tags oder Datum. Markdown Buddy zeigt sie als Seiteneigenschaften.',
    },
    Gliederung: {
      def: 'Die Liste der Überschriften des geöffneten Dokuments in der Seitenleiste. Ein Klick springt hin, ▶ präsentiert ab dort.',
    },
    Markierung: {
      def: 'Gelb hervorgehobener Text, den Sie mit Shift + Ziehen anlegen. Eine Markierung kann eine Notiz tragen und wird nur in diesem Browser gespeichert.',
    },
    'PlantUML-Server': {
      long: 'standardmäßig plantuml.com',
      def: 'Ein Dienst im Internet, der PlantUML-Diagramme zeichnet. Dafür wird der Diagramm-Quelltext dorthin geschickt; die Adresse lässt sich in den Einstellungen ändern.',
    },
    Seiteneigenschaften: {
      def: 'Der aufklappbare Kasten über einem Dokument mit dessen Frontmatter: Tags als Chips, Datumswerte, Pfade und Links.',
    },
  },
};
