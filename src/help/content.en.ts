import { HelpContent } from './types';

export const helpEn: HelpContent = {
  PAGE: {
    title: 'Help',
    intro: {
      message:
        'Open a folder, read, **present with one click** – your files **never leave your computer**.',
      text: 'Markdown Buddy shows whole folders of Markdown files: with diagrams, full-text search, highlights and notes, and a presentation mode.',
      audience: 'everyone who reads, searches or presents Markdown documents',
      time: 'about 5 minutes – or jump straight to the answer',
      points: [
        { text: '**Every heading becomes a slide** – a well-structured document already is a finished presentation.' },
        { text: '**Hold Shift and drag across text** to highlight it; clicking a {Highlight} opens its note.' },
        { text: 'Notes are stored **only in this browser** – use “Copy all” to keep them for good.' },
      ],
      entries: [
        { ico: '👋', label: 'I’m new here', sub: 'Getting started in four steps', to: 'erste-schritte' },
        { ico: '🎬', label: 'I want to present', sub: 'From document to slides', to: 'praesentieren' },
        { ico: '🖍️', label: 'I want to take notes', sub: 'Highlight and comment', to: 'notizen' },
        { ico: '🛠️', label: 'Something doesn’t work', sub: 'Troubleshooter', to: 'probleme' },
      ],
    },
    next: {
      text: 'Open a folder with your documents and try the search: `Ctrl/⌘ + Shift + F`.',
      links: [
        { to: 'weitergeben', label: 'Share a document' },
        { to: 'kuerzel', label: 'All keyboard shortcuts' },
      ],
    },
  },

  SECTIONS: [
    {
      type: 'howto',
      id: 'erste-schritte',
      title: 'Getting started',
      desc: 'Tick off the steps as you try them – your progress is saved.',
      steps: [
        {
          id: 's-ordner',
          title: 'Open a folder',
          text: 'Click the folder box at the top of the sidebar, then **“Open folder…”** – or press `Ctrl/⌘ + O`. Open single files with **“Open files…”** or drop them onto the window.',
          result: 'The browser asks for access to the folder. Then the file tree appears under **FILES**.',
          trouble: { label: 'The browser wants to “upload” the files', to: 'p-hochladen' },
        },
        {
          id: 's-dokument',
          title: 'Choose a document',
          text: 'Click a Markdown file in the tree. The **filter field** finds files by name. Right-click a file to copy its name or path, or to show **File info**.',
          result: 'The document in the **Read** view, with diagrams and images. Its headings are listed under **OUTLINE**.',
          trouble: { label: 'Images are missing', to: 'p-bilder' },
        },
        {
          id: 's-navigieren',
          title: 'Navigate the document',
          text: 'Click a heading in the {Outline} to jump there. The toolbar adjusts zoom and text width and switches the view:',
          list: [
            '**Read** – the rendered document',
            '**Source** – the Markdown with line numbers and a copy button',
            '**Prepare slides** – choose sections for the presentation',
          ],
          result: 'Metadata at the top of a file appears collapsed as {Page properties}.',
        },
        {
          id: 's-suche',
          title: 'Search all files',
          text: 'Expand **SEARCH** in the sidebar or press `Ctrl/⌘ + Shift + F`, and type at least two characters. Click a hit to open the file at that spot.',
          result: 'The match is highlighted in orange for a few seconds.',
        },
      ],
      done: 'Done! Next up: present a document.',
    },
    {
      type: 'howto',
      id: 'praesentieren',
      title: 'Present a document',
      desc: 'Every {Section} becomes a 16:9 slide. Text adapts to the slide; long sections are split across several slides.',
      steps: [
        {
          id: 's-abschnitte',
          title: 'Choose sections (optional)',
          text: 'Switch to the **Prepare slides** view. Skip sections you don’t want to show, or start from a specific section with ▶.',
          result: 'The toolbar shows how many sections will be presented.',
        },
        {
          id: 's-starten',
          title: 'Start the presentation',
          text: 'Click **Present**. The arrow next to it offers **“From the beginning”** or **“From current section”**. ▶ next to a heading in the outline also starts there.',
          result: 'The slides in full screen, if the browser allows it.',
        },
        {
          id: 's-steuern',
          title: 'Move through the slides',
          text: 'Control the presentation with the keyboard:',
          list: [
            '`↓`, `Space` or `Page Down` – next step',
            '`→` / `←` – next / previous section',
            '`B` – {Build mode}: reveal list items one by one',
            '`P` – laser pointer · `D` – light/dark slides · `S` – show controls',
          ],
          result: 'Your highlights from the Read view also appear on the slides.',
        },
        {
          id: 's-beenden',
          title: 'End the presentation',
          text: 'Press `Esc`.',
          result: 'Back to the document.',
        },
      ],
      done: 'Done. Tip: press `S` during the presentation to show the controls.',
    },
    {
      type: 'howto',
      id: 'notizen',
      title: 'Highlight and take notes',
      steps: [
        {
          id: 's-markieren',
          title: 'Highlight text',
          text: 'In the **Read** view, hold **Shift** and drag across the text. Without Shift it stays a normal selection for copying.',
          result: 'The text has a yellow background.',
          trouble: { label: 'Nothing gets highlighted', to: 'p-marker' },
        },
        {
          id: 's-notiz',
          title: 'Add a note',
          text: 'Click the highlight and type your note. **Done** or `Ctrl/⌘ + Enter` closes the field; it saves as you type.',
          result: 'Highlights with a note are also underlined.',
        },
        {
          id: 's-ueberblick',
          title: 'See all notes',
          text: 'The **Notes** button in the toolbar opens the notes panel on the right: a {Document note} and all highlights, grouped by heading. In the sidebar, **NOTES** lists the notes of every document in the folder – click one to jump there.',
        },
        {
          id: 's-sichern',
          title: 'Keep your notes',
          text: 'Click **“Copy all”** in the notes panel.',
          result: 'Document note, highlights and notes as Markdown on the clipboard – ready for a file, a wiki or a ticket.',
          trouble: { label: 'My notes are gone', to: 'p-notizen-weg' },
        },
      ],
    },
    {
      type: 'troubleshoot',
      id: 'probleme',
      title: 'Something doesn’t work?',
      nav: 'Troubleshooter',
      desc: 'Describe what you see – or pick a category.',
      placeholder: 'What do you see? e.g. “image”, “notes”, “PlantUML”',
      items: [
        {
          id: 'p-bilder',
          cat: 'Display',
          symptom: 'An image is not shown',
          sub: 'An empty frame or only the alt text appears',
          cause: 'The image path is wrong, or the image is outside the opened folder. Paths are **relative to the Markdown file**.',
          steps: [
            'Right-click the file in the tree → **File info…**. Under “Images” every image is listed with its status: local, missing, external or embedded.',
            'If “missing”: fix the path in the file, or open the parent folder that also contains the images.',
          ],
          keywords: ['picture', 'image', 'png', 'svg', 'path'],
        },
        {
          id: 'p-aenderungen',
          cat: 'Display',
          symptom: 'Changes to a file don’t show up',
          sub: 'You saved the file in your editor but still see the old version',
          cause: 'In **Chrome and Edge**, Markdown Buddy re-reads the file on “Reload”. **Firefox and Safari** read files only when the folder is opened.',
          steps: [
            'Chrome/Edge: click **Reload** in the toolbar or press `Ctrl/⌘ + R`.',
            'Firefox/Safari: open the folder again.',
          ],
          keywords: ['refresh', 'reload', 'old', 'cache'],
        },
        {
          id: 'p-plantuml',
          cat: 'Diagrams',
          symptom: 'A PlantUML diagram doesn’t appear',
          sub: 'The source or an error message shows instead of the diagram',
          cause: 'PlantUML diagrams are drawn by a {PlantUML server} on the internet. Without a connection to the server, or with an error in the diagram, the spot stays empty.',
          steps: [
            'Check your internet connection.',
            'Check the diagram source for typos in the **Source** view.',
            'Use your own server: **Settings → Diagrams → PlantUML Server**.',
          ],
          who: 'For confidential content prefer **Mermaid** – Mermaid diagrams are drawn locally in the browser.',
          keywords: ['uml', 'diagram', 'server', 'offline'],
        },
        {
          id: 'p-mermaid',
          cat: 'Diagrams',
          symptom: 'A Mermaid diagram shows an error',
          cause: 'The code in the `mermaid` code block has a syntax error.',
          fix: 'Check the code block in the **Source** view. Often labels with special characters are missing quotes.',
          keywords: ['diagram', 'syntax', 'flowchart'],
        },
        {
          id: 'p-notizen-weg',
          cat: 'Notes',
          symptom: 'My highlights and notes are gone',
          cause: 'Notes are stored only in this browser’s storage, per file path. They are missing if browser data was cleared, you use another browser or computer, or the file was renamed or moved.',
          fix: 'Lost notes can’t be restored. Back up important notes regularly with **“Copy all”** in the notes panel.',
          keywords: ['lost', 'deleted', 'highlight', 'note'],
        },
        {
          id: 'p-nicht-gefunden',
          cat: 'Notes',
          symptom: 'A highlight is marked as “no longer found”',
          cause: 'The document was changed, and the highlighted text is no longer in it as it was.',
          fix: 'The note is kept. Read it in the notes panel and delete the highlight once you no longer need it.',
          keywords: ['detached', 'highlight'],
        },
        {
          id: 'p-marker',
          cat: 'Notes',
          symptom: 'Shift + drag doesn’t highlight text',
          cause: 'Highlighting works only in the **Read** view. Older browsers lack the technology it needs.',
          fix: 'Switch to the **Read** view. If that doesn’t help, use a current version of Chrome, Edge, Firefox or Safari.',
          keywords: ['marker', 'highlight', 'yellow'],
        },
        {
          id: 'p-hochladen',
          cat: 'Folders & files',
          symptom: 'The browser asks whether it may “upload” files',
          sub: 'Mostly in Firefox and Safari',
          cause: 'These browsers open folders through the usual upload dialog. The files are **only read, not uploaded** – Markdown Buddy runs entirely in the browser.',
          fix: 'Confirm the dialog. To reload changed files, see “Changes to a file don’t show up”.',
          keywords: ['upload', 'permission', 'privacy'],
        },
        {
          id: 'p-link',
          cat: 'Folders & files',
          symptom: 'A link to another Markdown file opens nothing',
          sub: 'A “not loaded” hint appears',
          cause: 'The linked file is not in the opened folder.',
          fix: 'Open a folder that contains both files, or also open the linked file with **“Open files…”**.',
          keywords: ['reference', 'link', 'md'],
        },
        {
          id: 'p-pfad',
          cat: 'Folders & files',
          symptom: 'I can’t find an absolute path to copy',
          cause: 'For security reasons browsers don’t reveal where an opened folder is stored.',
          fix: 'Right-click the file → **“Copy relative path”** gives the path from the opened folder.',
          keywords: ['path', 'file path', 'copy'],
        },
        {
          id: 'p-kuerzel',
          cat: 'Usage',
          symptom: 'Keyboard shortcuts don’t respond',
          cause: 'The cursor is in an input field, or shortcuts are turned off.',
          fix: 'Click into the document and try again. Shortcuts are turned on under **Settings → Keyboard**.',
          keywords: ['keyboard', 'shortcut', 'key'],
        },
      ],
    },
    {
      type: 'decision',
      id: 'weitergeben',
      title: 'How do I share a document?',
      nav: 'Sharing',
      desc: 'One or two questions – then you know which way fits.',
      start: 'was',
      resultLabel: 'How to do it',
      nodes: {
        was: {
          q: 'What do you want to share?',
          options: [
            { label: 'The document for reading', sub: 'as a file, e.g. by mail', to: 'r-pdf' },
            { label: 'I present it live', sub: 'in a meeting or via screen sharing', to: 'live' },
            { label: 'My notes on it', to: 'r-notizen' },
            { label: 'Just where the file is', sub: 'name or path', to: 'r-pfad' },
          ],
        },
        live: {
          q: 'Do you need all sections?',
          options: [
            { label: 'Yes, everything', to: 'r-alles' },
            { label: 'No, only some', to: 'r-auswahl' },
          ],
        },
      },
      results: {
        'r-pdf': {
          title: 'Export as PDF',
          text: 'Click **PDF** in the toolbar or press `Ctrl/⌘ + P`. Diagrams are exported too.',
        },
        'r-alles': {
          title: 'Present from the beginning',
          text: 'Click **Present**. Press `P` for a laser pointer during screen sharing.',
          go: { label: 'Presenting guide', to: 'praesentieren' },
        },
        'r-auswahl': {
          title: 'Choose sections and present',
          text: 'In the **Prepare slides** view, skip what you don’t want to show and start from a section with ▶.',
          go: { label: 'Presenting guide', to: 's-abschnitte' },
        },
        'r-notizen': {
          title: 'Copy your notes',
          text: 'Click **“Copy all”** in the notes panel – you get the document note, highlights and notes as Markdown to paste.',
          go: { label: 'Notes guide', to: 's-sichern' },
        },
        'r-pfad': {
          title: 'Copy name or path',
          text: 'Right-click the file in the tree → **“Copy file name”** or **“Copy relative path”**.',
        },
      },
    },
    {
      type: 'faq',
      id: 'fragen',
      title: 'Frequently asked questions',
      nav: 'FAQ',
      items: [
        {
          id: 'f-upload',
          q: 'Are my files uploaded anywhere?',
          a: 'No. Markdown Buddy is a web page that reads your files only in the browser. **One exception:** the source of PlantUML diagrams is sent to the {PlantUML server} to be drawn.',
        },
        {
          id: 'f-browser',
          q: 'Which browser should I use?',
          a: '**Chrome or Edge** work best: there “Reload” always reads the current version from disk. Firefox and Safari work too, but read files only when the folder is opened.',
        },
        {
          id: 'f-bearbeiten',
          q: 'Can I edit files in Markdown Buddy?',
          a: 'No, Markdown Buddy only displays files. Edit them in your editor; in Chrome and Edge **Reload** then fetches the new version.',
        },
        {
          id: 'f-eigenschaften',
          q: 'What are the “Page properties” above some documents?',
          a: 'That’s the file’s {Frontmatter} – metadata such as title, tags or date. Click to expand; paths to other Markdown files are clickable there.',
        },
        {
          id: 'f-sprache',
          q: 'How do I change the language?',
          a: 'Under **Settings → Behavior → Language**.',
        },
        {
          id: 'f-folien',
          q: 'How does my document become a good presentation?',
          a: 'Structure it with level 1 to 3 headings – each becomes a slide. Short paragraphs and lists work best; with {Build mode} list items appear one after another.',
        },
      ],
    },
    {
      type: 'shortcuts',
      id: 'kuerzel',
      title: 'Keyboard shortcuts',
      nav: 'Shortcuts',
      desc: '`Ctrl` on Windows and Linux, `⌘` on the Mac.',
      groups: [
        {
          title: 'In the app',
          rows: [
            ['Ctrl/⌘ + O', 'Open folder'],
            ['Ctrl/⌘ + Shift + O', 'Open files'],
            ['Ctrl/⌘ + Shift + F', 'Search all files'],
            ['Ctrl/⌘ + R', 'Reload current file'],
            ['Ctrl/⌘ + P', 'Export as PDF'],
            ['Ctrl/⌘ + Shift + K', 'Collapse all folders'],
            ['Ctrl/⌘ + + / − / 0', 'Zoom in / out / reset'],
            ['F1 / ?', 'Open this help'],
          ],
        },
        {
          title: 'While presenting',
          rows: [
            ['↓ / Space / Page Down', 'Next step'],
            ['↑ / Page Up', 'Previous step'],
            ['→ / ←', 'Next / previous section'],
            ['B', 'Build mode on/off'],
            ['P', 'Laser pointer on/off'],
            ['D', 'Light/dark slides'],
            ['S', 'Show/hide controls'],
            ['Esc', 'End presentation'],
          ],
        },
      ],
    },
    {
      type: 'glossary',
      id: 'begriffe',
      title: 'Terms explained',
      nav: 'Terms',
    },
  ],

  GLOSSARY: {
    'Build mode': {
      long: 'key B while presenting',
      def: 'List items appear one after another instead of all at once – so you guide attention point by point.',
    },
    'Document note': {
      def: 'A free-form note on the whole document, at the top of the notes panel – independent of individual highlights.',
    },
    Frontmatter: {
      long: 'YAML block at the top of a file',
      def: 'Metadata between two `---` lines at the very top of the file, e.g. title, tags or date. Markdown Buddy shows it as page properties.',
    },
    Highlight: {
      def: 'Text with a yellow background that you create with Shift + drag. A highlight can carry a note and is stored only in this browser.',
    },
    Outline: {
      def: 'The list of headings of the open document in the sidebar. Click to jump there; ▶ presents from there.',
    },
    'Page properties': {
      def: 'The collapsible box above a document with its frontmatter: tags as chips, dates, paths and links.',
    },
    'PlantUML server': {
      long: 'plantuml.com by default',
      def: 'An internet service that draws PlantUML diagrams. The diagram source is sent there; the address can be changed in the settings.',
    },
    Section: {
      def: 'A part of the document from a level 1 to 3 heading up to the next one. When presenting, every section becomes a slide.',
    },
  },
};
