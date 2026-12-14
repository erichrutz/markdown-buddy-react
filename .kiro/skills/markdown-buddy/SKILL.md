---
name: markdown-buddy
description: Write Markdown documents that render and present well in MarkDown Buddy, the browser-based Markdown viewer and slide presenter. Use when creating or rewriting .md files, documentation, specs, READMEs, meeting notes or slide decks meant to be read or presented in MarkDown Buddy, or when adding Mermaid or PlantUML diagrams, tables, frontmatter or links between Markdown files.
license: MIT
compatibility: Output is plain Markdown (.md or .markdown). No tools or network access needed.
metadata:
  author: Erich Rutz
  version: "1.0.0"
  renderer: marked (GFM) + highlight.js + Mermaid 11 + PlantUML + DOMPurify
---

# Writing Markdown for MarkDown Buddy

MarkDown Buddy renders GitHub-flavored Markdown with `marked` (`gfm: true`, `breaks: true`), highlights code with highlight.js, draws Mermaid diagrams locally and PlantUML diagrams through plantuml.com, sanitizes the HTML with DOMPurify, and turns every section of a document into 16:9 slides. Follow the rules below so a document looks right both in the reader and in presentation mode.

## Workflow

1. Decide the purpose: reading document, slide deck, or both. Most documents should work for both.
2. Start from the structure in [assets/document-template.md](assets/document-template.md) when writing a new document.
3. Write the content following the rules below.
4. For every Mermaid block, check it against [references/mermaid.md](references/mermaid.md). A Mermaid block that fails the app's checks is silently removed, so this step is not optional.
5. Run the checklist at the end of this file before you finish.

## Frontmatter

- Optional. If used, it must start on the very first line with `---` and end with `---`.
- It is shown as a Key/Value table above the document, so keep it short and human-readable.
- Supported YAML: `key: value`, quoted values, `key: >` (folded), `key: |` (literal, line breaks kept), and `key:` followed by `- item` lines. Nested maps are flattened into one cell, so avoid them.
- `author:` is used in the slide footer placeholder `{author}`. Add it when the document will be presented.

```yaml
---
title: Release 2.6 overview
author: Team Platform
date: 2026-12-14
tags:
  - release
  - roadmap
---
```

## Headings and slide structure

- Use exactly one `#` H1 as the document title, directly after the frontmatter.
- `#`, `##` and `###` each start a new section, and each section becomes at least one slide. `####` to `######` stay inside the current section.
- Content before the first heading becomes a separate "Metadata" slide. Put nothing but frontmatter before the H1.
- A heading with no body of its own becomes a title-only slide. Use this on purpose for chapter dividers, not by accident.
- Keep a section to roughly one screen: a short intro sentence, up to about 6 to 8 bullets, or one table, or one diagram. Long sections are split across several slides automatically and the text is scaled down, which reads worse than a deliberate split. Prefer another `###` section.
- Write headings as short, specific slide titles (up to about 60 characters). They also appear in the outline and the slide header.
- Horizontal rules (`---`) are ignored on slides. Do not use them to separate slides; use headings.

## Paragraphs and line breaks

- `breaks: true` is on: **every single newline inside a paragraph becomes a visible line break.** Never hard-wrap prose at a fixed column. Write each paragraph on one line, and separate paragraphs with a blank line.
- Use a newline inside a paragraph only where a visible break is wanted (addresses, short stanzas).

## Lists

- Use `-` for bullets and `1.` for numbered steps. Indent nested items by 2 spaces (bullets) or 3 spaces (numbered).
- Build mode in presentations reveals list items one at a time, so one idea per bullet, starting with the key word.
- Task list checkboxes (`- [ ]`, `- [x]`) are stripped by the sanitizer; only the text remains. For status, use a table with a Status column or emoji such as ✅ ⬜ ⏳ ❌ at the start of the item.

## Tables

- GFM pipe tables with a header row and a `|---|---|` separator are fully supported, including alignment (`:---`, `:---:`, `---:`).
- Keep tables to about 6 columns and short cell text so they fit on a 16:9 slide. Use `<br>` inside a cell for a line break.
- Inline Markdown (bold, code, links) works inside cells. Escape a literal pipe as `\|`.

## Code blocks

- Always use fenced blocks with a language tag: ` ```ts `, ` ```python `, ` ```bash `, ` ```json `, ` ```yaml `, ` ```sql `, ` ```diff ` and other highlight.js names. An unknown or missing tag renders as plain monospace text.
- Keep code on slides short (up to about 15 lines). Put long listings in their own `###` section or link to the source file.
- Use inline code for file names, commands, keys and identifiers.

## Diagrams

- **Mermaid** (` ```mermaid `) is rendered locally and is the default choice. The app applies extra validation before rendering; read [references/mermaid.md](references/mermaid.md) and use its templates.
- **PlantUML** (` ```plantuml ` or ` ```puml `) is sent to the public plantuml.com server. Use it only for non-confidential content, and only when Mermaid cannot express the diagram. Wrap it in `@startuml` / `@enduml`. Remote `!include` files (such as C4-PlantUML) may fail.
- Put one diagram per section when the document will be presented, with at most one sentence of text around it.
- Diagrams follow the light or dark theme automatically. Do not hard-code colors or themes.

## Links and images

- Link other Markdown files with relative paths: `[Setup guide](./setup.md)`, `[API](../api/README.md)`. Links ending in `.md` or `.markdown` open inside the app. Paths are resolved relative to the current file.
- External links (`https://...`) open in a new tab by default.
- Images: use relative paths to files inside the opened folder (`![Architecture](./img/architecture.png)`). Supported formats: png, jpg, jpeg, gif, svg, bmp, webp. Always write meaningful alt text.
- Avoid spaces in file names of linked documents and images. If unavoidable, encode them as `%20`.
- Do not use anchor links to headings (`#section`); they are not resolved inside the app. Readers navigate with the outline.

## Inline HTML and unsupported syntax

The sanitizer allows only a fixed set of tags. Stick to Markdown and use HTML only where listed.

Allowed inline HTML: `<br>`, `<sub>`, `<sup>`, `<kbd>`, `<u>`, `<ins>`, `<del>`. Everything else should be written in Markdown.

| Avoid | What happens | Write instead |
|---|---|---|
| `<mark>`, `<details>`, `<summary>`, `<font>`, `<center>` | Tag is removed, text stays without styling | Markdown: `**bold**`, `*italic*`, `~~strike~~`, `` `code` ``, or a separate section |
| `<input>`, `<form>`, `<button>`, `<script>`, `<style>` | Removed together with their contents | Plain text or a table |
| GitHub alerts (`> [!NOTE]`) | Shown as a normal blockquote with the literal `[!NOTE]` | `> **Note:** text` |
| Footnotes (`[^1]`) | Not rendered | A short note in parentheses |
| Math (`$...$`, `$$...$$`) | Not rendered | Unicode symbols (→, ≤, ×) or a code block |
| Emoji shortcodes (`:rocket:`) | Stay as text | Emoji characters (🚀 ✅) |

## File conventions

- Extension `.md` (or `.markdown`); other extensions do not appear in the file tree.
- Use lowercase file names with hyphens, such as `release-notes.md`. A `README.md` per folder works well as an entry point.
- Do not put documents in `node_modules`, `.git`, `dist`, `build` or similar folders; MarkDown Buddy skips them.
- UTF-8 encoding.

## Final checklist

- Frontmatter (if any) starts on line 1 and uses only flat keys or simple lists; `author:` set for decks.
- Exactly one H1, nothing but frontmatter above it.
- No hard-wrapped paragraphs.
- Each `#`/`##`/`###` section fits roughly on one slide.
- Every code block has a language tag.
- Every Mermaid block passes the rules in [references/mermaid.md](references/mermaid.md).
- No task-list checkboxes, GitHub alerts, footnotes, math or unsupported HTML.
- Relative links and image paths point to files that exist.
