import { useCallback, useState, useEffect, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { ThemeProvider } from '@mui/material/styles';
import { CssBaseline, Box, Snackbar } from '@mui/material';
import { createAppTheme } from './theme/theme';
import { getSurfaceTokens, getStageTokens, getSurroundTokens, BRAND } from './theme/designTokens';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Sidebar } from './components/Sidebar';
import { Toolbar } from './components/Toolbar';
import { MarkdownViewer } from './components/MarkdownViewer';
import { SectionsView } from './components/SectionsView';
import { RawViewer } from './components/RawViewer';
import { NotesPanel } from './components/NotesPanel';
import { NotePopover } from './components/NotePopover';
import { notesToMarkdown } from './services/notesStore';
import { PresentationMode } from './components/PresentationMode';
import { Pointer } from './components/Pointer';
import { HelpView, HelpJumpRequest } from './components/help/HelpView';
import { getHelpContent, ShowMe } from './help';
import { CoachMark, CoachState } from './components/help/CoachMark';
import { CoachTarget, coachTargetAvailable } from './help/coachTargets';
import { PDFExportDialog } from './components/PDFExportDialog';
import { SettingsDialog } from './components/SettingsDialog';
import { AboutDialog } from './components/AboutDialog';
import { useFileSystem } from './hooks/useFileSystem';
import { useMarkdown } from './hooks/useMarkdown';
import { useSession } from './hooks/useSession';
import { useSettings } from './hooks/useSettings';
import { useOpenedFiles } from './hooks/useOpenedFiles';
import { useKeyboardShortcuts, createDefaultShortcuts } from './hooks/useKeyboardShortcuts';
import { usePDFExport } from './hooks/usePDFExport';
import { useFileChangeDetection } from './hooks/useFileChangeDetection';
import { useTextMarker } from './hooks/useTextMarker';
import { usePresentationConfig } from './hooks/usePresentationConfig';
import { parseSectionsFromHTML, extractOutline, Section, OutlineEntry } from './utils/sectionParser';
import { PDFExportOptions } from './services/pdfExportService';
import { MarkdownService } from './services/markdownService';
import { FileSystemService } from './services/fileSystemService';
import { ViewMode } from './components/Toolbar';
import { useFullTextSearch } from './hooks/useFullTextSearch';
import { SearchHitTarget } from './components/SearchPanel';
import { locateHit } from './utils/fullTextSearch';
import { NoteGroup } from './components/NotesOverview';
import { listStoredNotes } from './services/notesStore';
import './i18n/i18n';
import './styles/markdown.css';

function App() {
  const { t, i18n } = useTranslation();
  const {
    settings,
    updateAppearanceSettings,
    updateBehaviorSettings,
    updateViewSettings,
    updateDiagramSettings,
    updateExportSettings,
    updateKeyboardSettings,
    updatePerformanceSettings,
    resetSettings,
    exportSettings,
    importSettings,
    getEffectiveTheme
  } = useSettings();

  const theme = createAppTheme(getEffectiveTheme(), settings.appearance);
  const isDark = getEffectiveTheme() === 'dark';
  const tokens = getSurfaceTokens(getEffectiveTheme());

  const {
    allFiles,
    directoryTree,
    folderName,
    loading: fileLoading,
    error: fileError,
    selectDirectory
  } = useFileSystem();

  const {
    expandedFolders,
    saveExpandedFolders,
    saveCurrentFile,
  } = useSession();

  const {
    openedEntries,
    openedSectionOpen,
    setOpenedSectionOpen,
    addFiles: addOpenedFiles,
    removeFile: removeOpenedFile,
    clearAll: clearOpenedFiles,
    requestPermission,
    getFileById: getOpenedFileById,
  } = useOpenedFiles();

  // Combine folder files with opened files for markdown rendering
  const combinedAllFiles = useMemo(() => {
    const opened = openedEntries.filter(e => !e.needsPermission).map(e => e.file);
    return [...allFiles, ...opened];
  }, [allFiles, openedEntries]);

  const {
    currentFile,
    content: markdownSource,
    renderedHtml,
    stats,
    loading: markdownLoading,
    error: markdownError,
    loadFile,
    processInternalLinks,
    processMermaidDiagrams,
    processPlantUMLDiagrams
  } = useMarkdown(getEffectiveTheme(), combinedAllFiles, {
    openLinksInNewTab: settings.behavior.openLinksInNewTab,
    plantUMLServer: settings.diagrams.plantUMLServer,
  });

  // Drag & drop state
  const [dragOver, setDragOver] = useState(false);
  const dragCounterRef = useRef(0);

  // Toast state
  const [toast, setToast] = useState<string | null>(null);

  // Dialog states
  const [helpOpen, setHelpOpen] = useState(false);
  const [helpJump, setHelpJump] = useState<HelpJumpRequest | null>(null);
  const [helpActiveId, setHelpActiveId] = useState<string | null>(null);
  const [showPDFExport, setShowPDFExport] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showAbout, setShowAbout] = useState(false);

  // View & presentation state
  const [view, setView] = useState<ViewMode>('doc');
  const [zoom, setZoom] = useState(settings.view.zoom);
  const [docWidth, setDocWidth] = useState(settings.view.docWidth);
  const [docPointer, setDocPointer] = useState(settings.view.docPointer);
  const [presenting, setPresenting] = useState(false);
  const [presIndex, setPresIndex] = useState(0);
  const [presPointer, setPresPointer] = useState(settings.view.presPointer);
  const [presTheme, setPresTheme] = useState<'light' | 'dark'>(settings.view.presTheme);
  const [skipped, setSkipped] = useState<number[]>([]);

  // Sidebar state
  const [sidebarWidth, setSidebarWidth] = useState(300);
  const [filesSectionOpen, setFilesSectionOpen] = useState(true);
  const [outlineSectionOpen, setOutlineSectionOpen] = useState(true);
  const [searchSectionOpen, setSearchSectionOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocusSignal, setSearchFocusSignal] = useState(0);
  const [notesSectionOpen, setNotesSectionOpen] = useState(false);
  const [activeOutlineId, setActiveOutlineId] = useState<string | null>(null);
  const [sortDescending, setSortDescending] = useState(false);
  const sidebarDragging = useRef(false);

  const handleSidebarResizeMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    sidebarDragging.current = true;
    const onMove = (ev: globalThis.MouseEvent) => {
      if (!sidebarDragging.current) return;
      setSidebarWidth(Math.max(200, Math.min(600, ev.clientX)));
    };
    const onUp = () => {
      sidebarDragging.current = false;
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  }, []);

  // Persist view state
  useEffect(() => {
    updateViewSettings({ zoom, docWidth, docPointer, presPointer, presTheme });
  }, [zoom, docWidth, docPointer, presPointer, presTheme, updateViewSettings]);

  const {
    marks, markCount, scratchpad, addMark, markIdAtPoint, removeMark, removeMarkAtPoint, setNote,
    setScratchpad, clearMarks, reanchorDoc, scrollToMark, markRect, reanchorStage, clearStage, getNotes,
  } = useTextMarker(currentFile?.path ?? null);

  // Notes panel and note editor
  const [notesOpen, setNotesOpen] = useState(false);
  const [noteEditor, setNoteEditor] = useState<{ id: string; top: number; left: number } | null>(null);
  const editedMark = noteEditor ? marks.find(m => m.id === noteEditor.id) ?? null : null;
  useEffect(() => { setNoteEditor(null); }, [currentFile?.path]);
  const { exportToPDF, generateDefaultFilename } = usePDFExport();
  const { resetChangeState } = useFileChangeDetection(currentFile);

  // Parse sections from rendered HTML
  const sections: Section[] = useMemo(() => {
    if (!renderedHtml) return [];
    return parseSectionsFromHTML(renderedHtml);
  }, [renderedHtml]);

  const outline: OutlineEntry[] = useMemo(() => extractOutline(sections), [sections]);

  // Set initial active outline when outline changes
  useEffect(() => {
    if (outline.length > 0 && (!activeOutlineId || !outline.find(o => o.id === activeOutlineId))) {
      setActiveOutlineId(outline[0]?.id ?? null);
    }
  }, [outline, activeOutlineId]);

  const stageTokens = useMemo(() => getStageTokens(presTheme), [presTheme]);
  const surroundTokens = useMemo(() => getSurroundTokens(presTheme), [presTheme]);

  // Breadcrumb from file path
  const breadcrumb = useMemo(() => {
    if (!currentFile) return '';
    if (currentFile.path.startsWith('@opened/')) {
      return t('sidebar.openedFiles');
    }
    const parts = currentFile.path.split('/');
    parts.pop();
    return parts.join(' / ') || folderName || 'Document Store';
  }, [currentFile, folderName, t]);

  // Document title (first h1)
  const documentTitle = useMemo(() => {
    if (sections.length === 0) return '';
    const first = sections.find(s => s.level === 1);
    return first?.title || sections[0]?.title || '';
  }, [sections]);

  // Presentation config
  const presConfig = usePresentationConfig();

  // Author from frontmatter
  const author = useMemo(() => {
    const content = currentFile?.content;
    if (!content) return '';
    const fm = content.match(/^\uFEFF?---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/);
    if (!fm) return '';
    const authorLine = (fm[1] ?? '')
      .split(/\r?\n/)
      .find(l => /^author\s*:/i.test(l));
    if (!authorLine) return '';
    return authorLine
      .replace(/^author\s*:/i, '')
      .trim()
      .replace(/^["']|["']$/g, '');
  }, [currentFile]);

  // Stats with sections count
  const headerStats = useMemo(() => {
    if (!stats) return null;
    return { ...stats, sections: sections.length };
  }, [stats, sections]);

  // Current section title for present menu
  const currentSectionTitle = useMemo(() => {
    if (!activeOutlineId || outline.length === 0) return '';
    const entry = outline.find(o => o.id === activeOutlineId);
    return entry?.label || outline[0]?.label || '';
  }, [activeOutlineId, outline]);

  // Included sections count (total minus skipped)
  const includedSections = sections.length - skipped.length;

  // Event handlers
  const handleFileSelect = useCallback((file: any) => {
    setHelpOpen(false);
    loadFile(file);
    saveCurrentFile(file.path);
  }, [loadFile, saveCurrentFile]);

  // --- Full-text search ---
  const fullTextSearch = useFullTextSearch(combinedAllFiles);
  const { ensureIndex: ensureSearchIndex, updateDocument: updateSearchDocument } = fullTextSearch;
  const pendingSearchJump = useRef<SearchHitTarget | null>(null);
  const searchHighlightTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (searchSectionOpen) ensureSearchIndex();
  }, [searchSectionOpen, ensureSearchIndex]);

  // Keep the index in step with the freshly loaded text of the open file.
  useEffect(() => {
    if (currentFile && markdownSource) updateSearchDocument(currentFile.path, markdownSource);
  }, [currentFile, markdownSource, updateSearchDocument]);

  const openSearch = useCallback(() => {
    setSearchSectionOpen(true);
    setSearchFocusSignal(n => n + 1);
  }, []);

  /** Scroll to and briefly highlight a search hit in the rendered document. */
  const revealSearchHit = useCallback((container: HTMLElement, target: SearchHitTarget) => {
    const range = locateHit(container, target.query, target.hit, target.total);
    if (!range) return;
    // Hits inside the collapsed page properties: expand them first.
    let el: HTMLElement | null = range.startContainer.parentElement;
    while (el && el !== container) {
      if (el instanceof HTMLDetailsElement && !el.open) el.open = true;
      el = el.parentElement;
    }
    range.startContainer.parentElement?.scrollIntoView({ behavior: 'smooth', block: 'center' });

    if (searchHighlightTimer.current) clearTimeout(searchHighlightTimer.current);
    const highlights = typeof CSS !== 'undefined' ? (CSS as any).highlights : undefined;
    if (highlights && typeof Highlight !== 'undefined') {
      highlights.set('md-search-hit', new Highlight(range));
      searchHighlightTimer.current = setTimeout(() => highlights.delete('md-search-hit'), 4000);
    } else {
      const sel = window.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(range);
    }
  }, []);

  const handleSearchHitClick = useCallback((target: SearchHitTarget) => {
    const file = combinedAllFiles.find(f => f.path === target.path);
    if (!file) return;
    const container = document.querySelector<HTMLElement>('.markdown-content');
    if (view === 'doc' && currentFile?.path === target.path && !markdownLoading && container) {
      revealSearchHit(container, target);
      return;
    }
    // Otherwise jump once the document has been (re)rendered.
    pendingSearchJump.current = target;
    setView('doc');
    if (currentFile?.path !== target.path) handleFileSelect(file);
  }, [combinedAllFiles, currentFile, markdownLoading, view, revealSearchHit, handleFileSelect]);

  // After the document is rendered: re-anchor highlights, then perform a
  // pending jump to a full-text search hit in this file.
  const currentPathRef = useRef<string | null>(null);
  currentPathRef.current = currentFile?.path ?? null;
  // Pending jump to a highlight (or the document note) of another file,
  // requested from the notes section of the sidebar.
  const pendingNoteJump = useRef<{ path: string; markId: string | null; el: HTMLElement } | null>(null);
  const openNoteRef = useRef<(markId: string | null, el: HTMLElement) => void>(() => {});

  const handleDocRendered = useCallback((container: HTMLElement | null) => {
    reanchorDoc(container);
    const target = pendingSearchJump.current;
    if (container && target && target.path === currentPathRef.current) {
      pendingSearchJump.current = null;
      revealSearchHit(container, target);
    }
    const note = pendingNoteJump.current;
    if (container && note && note.path === currentPathRef.current) {
      pendingNoteJump.current = null;
      // Let React publish the re-anchored marks first.
      requestAnimationFrame(() => openNoteRef.current(note.markId, note.el));
    }
  }, [reanchorDoc, revealSearchHit]);

  const handleCollapseAll = useCallback(() => {
    saveExpandedFolders([]);
  }, [saveExpandedFolders]);

  const handleExpandAll = useCallback(() => {
    const allPaths: string[] = [];
    const collect = (nodes: any[]) => {
      for (const n of nodes) {
        if (n.type === 'directory') {
          allPaths.push(n.path);
          if (n.children) collect(n.children);
        }
      }
    };
    collect(directoryTree);
    saveExpandedFolders(allPaths);
  }, [directoryTree, saveExpandedFolders]);

  const handleInternalLinkClick = useCallback((container: HTMLElement) => {
    const allFilesMap = new Map(allFiles.map(file => [file.path, file]));
    processInternalLinks(container, allFilesMap, handleFileSelect);
  }, [processInternalLinks, allFiles, handleFileSelect]);

  const handleMermaidProcess = useCallback((container: HTMLElement) => {
    if (!settings.diagrams.enableMermaid) return;
    processMermaidDiagrams(container);
  }, [processMermaidDiagrams, settings.diagrams.enableMermaid]);

  const handlePlantUMLProcess = useCallback(async (container: HTMLElement) => {
    if (!settings.diagrams.enablePlantUML) return;
    await processPlantUMLDiagrams(container);
  }, [processPlantUMLDiagrams, settings.diagrams.enablePlantUML]);

  const handlePDFExport = useCallback(async (options: PDFExportOptions) => {
    if (!currentFile) return;
    const contentElement = document.querySelector('.markdown-content') as HTMLElement;
    if (!contentElement) throw new Error('Content element not found');
    await exportToPDF(contentElement, currentFile, options);
  }, [currentFile, exportToPDF]);

  const handleShowPDFExport = useCallback(() => {
    if (currentFile) setShowPDFExport(true);
  }, [currentFile]);

  const handleRefresh = useCallback(async () => {
    if (currentFile) {
      await loadFile(currentFile, true);
      resetChangeState();
    }
  }, [currentFile, loadFile, resetChangeState]);

  const handleToggleTheme = useCallback(() => {
    updateAppearanceSettings({ theme: isDark ? 'light' : 'dark' });
  }, [isDark, updateAppearanceSettings]);

  // Opened files handlers
  const handleOpenFiles = useCallback(async () => {
    try {
      const files = await FileSystemService.pickFiles();
      if (files.length === 0) return;
      const { added, names, entries: newEntries } = addOpenedFiles(files);
      if (added === 1) {
        setToast(t('ui.addedToOpened', { name: names[0] }));
      } else if (added > 1) {
        setToast(t('ui.addedMultipleToOpened', { count: added }));
      }
      // Select the first newly added file
      const firstNew = newEntries[0];
      if (firstNew) {
        handleFileSelect(firstNew.file);
      }
    } catch (e) {
      if ((e as Error).name !== 'AbortError') {
        console.error('Failed to open files:', e);
      }
    }
  }, [addOpenedFiles, handleFileSelect, t]);

  const handleRemoveOpenedFile = useCallback((id: string) => {
    const selectNextId = removeOpenedFile(id, currentFile);
    if (selectNextId) {
      const nextFile = getOpenedFileById(selectNextId);
      if (nextFile) handleFileSelect(nextFile);
    }
  }, [removeOpenedFile, currentFile, getOpenedFileById, handleFileSelect]);

  const handleClearOpenedFiles = useCallback(() => {
    clearOpenedFiles();
  }, [clearOpenedFiles]);

  const handleRequestPermission = useCallback(async (id: string) => {
    const file = await requestPermission(id);
    if (file) handleFileSelect(file);
  }, [requestPermission, handleFileSelect]);

  // Drag & drop handlers
  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!e.dataTransfer.types.includes('Files')) return;
    dragCounterRef.current++;
    if (dragCounterRef.current === 1) setDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounterRef.current--;
    if (dragCounterRef.current === 0) setDragOver(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounterRef.current = 0;
    setDragOver(false);

    const droppedFiles = Array.from(e.dataTransfer.files);
    if (droppedFiles.length === 0) return;

    const mdFiles = await FileSystemService.processDroppedFiles(droppedFiles);
    if (mdFiles.length === 0) {
      setToast(t('ui.onlyMarkdownFiles'));
      return;
    }

    const { added, names, entries: newEntries } = addOpenedFiles(mdFiles);
    if (added === 1) {
      setToast(t('ui.addedToOpened', { name: names[0] }));
    } else if (added > 1) {
      setToast(t('ui.addedMultipleToOpened', { count: added }));
    }
    const firstNew = newEntries[0];
    if (firstNew) {
      handleFileSelect(firstNew.file);
    }
  }, [addOpenedFiles, handleFileSelect, t]);

  // Zoom
  const zoomIn = useCallback(() => setZoom(z => Math.min(z + 10, 200)), []);
  const zoomOut = useCallback(() => setZoom(z => Math.max(z - 10, 50)), []);
  const zoomReset = useCallback(() => setZoom(100), []);

  // Outline click: scroll to heading
  const handleOutlineClick = useCallback((id: string) => {
    setActiveOutlineId(id);
    const idx = outline.findIndex(o => o.id === id);
    if (idx < 0) return;
    const root = document.querySelector('.markdown-content');
    if (!root) return;
    const headings = root.querySelectorAll('h1, h2, h3');
    const target = headings[idx] as HTMLElement | undefined;
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [outline]);

  // Presentation
  const startPresent = useCallback((fromIndex = 0) => {
    setPresIndex(fromIndex);
    setPresenting(true);
    try {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } catch { /* fullscreen API unavailable */ }
  }, []);

  const stopPresent = useCallback(() => {
    try {
      if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
    } catch { /* fullscreen API unavailable */ }
    setPresenting(false);
    clearStage();
  }, [clearStage]);

  const handleToggleSkip = useCallback((i: number) => {
    setSkipped(prev => prev.includes(i) ? prev.filter(x => x !== i) : [...prev, i]);
  }, []);

  // Present from current outline section
  const handlePresentFromCurrent = useCallback(() => {
    if (!activeOutlineId || outline.length === 0) {
      startPresent(0);
      return;
    }
    const idx = outline.findIndex(o => o.id === activeOutlineId);
    startPresent(idx >= 0 ? idx : 0);
  }, [activeOutlineId, outline, startPresent]);

  // Marking requires Shift; a plain selection stays a normal selection for copying.
  const handleDocMouseUp = useCallback((x: number, y: number, shiftKey: boolean) => {
    setTimeout(() => {
      const sel = window.getSelection();
      if (sel && !sel.isCollapsed) {
        if (!shiftKey) return;
        const el = document.querySelector('.markdown-content') as HTMLElement;
        if (!el) return;
        addMark(el);
      } else {
        // Plain click on a highlight opens its note.
        const id = markIdAtPoint(x, y);
        if (id) setNoteEditor({ id, top: y + 14, left: x });
      }
    }, 10);
  }, [addMark, markIdAtPoint]);

  const handleOpenMarkFromPanel = useCallback((id: string, entry: HTMLElement) => {
    const show = () => {
      if (scrollToMark(id)) {
        const r = markRect(id);
        if (r) { setNoteEditor({ id, top: r.bottom + 8, left: r.left }); return; }
      }
      // Detached or not rendered: open next to the list entry (left of the
      // notes panel on the right, right of the sidebar on the left).
      const b = entry.getBoundingClientRect();
      const left = b.left > window.innerWidth / 2 ? Math.max(8, b.left - 352) : b.right + 8;
      setNoteEditor({ id, top: b.top, left });
    };
    if (view !== 'doc') {
      setView('doc');
      setTimeout(show, 400);
    } else {
      show();
    }
  }, [view, scrollToMark, markRect]);

  /** Open a highlight's note in the current document, or the notes panel for the document note. */
  openNoteRef.current = (markId: string | null, el: HTMLElement) => {
    if (markId) handleOpenMarkFromPanel(markId, el);
    else setNotesOpen(true);
  };

  // Highlights and notes of all documents in the folder, for the sidebar.
  const noteGroups = useMemo<NoteGroup[]>(() => {
    const byPath = new Map(combinedAllFiles.filter(f => f.type === 'markdown').map(f => [f.path, f]));
    const groups: NoteGroup[] = [];
    for (const { fileKey, notes } of listStoredNotes()) {
      const file = byPath.get(fileKey);
      if (!file || fileKey === currentFile?.path) continue;
      groups.push({
        path: fileKey,
        name: file.name,
        scratchpad: notes.scratchpad,
        marks: [...notes.marks]
          .sort((a, b) => a.anchor.start - b.anchor.start)
          .map(m => ({ id: m.id, text: m.anchor.text, note: m.note, heading: m.heading })),
      });
    }
    // The open document: use the live state (it also knows detached highlights).
    if (currentFile && byPath.has(currentFile.path) && (marks.length > 0 || scratchpad.trim())) {
      groups.push({ path: currentFile.path, name: currentFile.name, scratchpad, marks });
    }
    return groups.sort((a, b) => a.path.localeCompare(b.path));
    // notesSectionOpen: re-read the storage whenever the section is opened.
  }, [combinedAllFiles, currentFile, marks, scratchpad, notesSectionOpen]);

  const handleNoteOpen = useCallback((path: string, markId: string | null, el: HTMLElement) => {
    if (currentFile?.path === path) {
      openNoteRef.current(markId, el);
      return;
    }
    const file = combinedAllFiles.find(f => f.path === path);
    if (!file) return;
    pendingNoteJump.current = { path, markId, el };
    setView('doc');
    handleFileSelect(file);
  }, [currentFile, combinedAllFiles, handleFileSelect]);

  const handleCopyNotes = useCallback(async () => {
    if (!currentFile) return;
    const markdown = notesToMarkdown(
      currentFile.name,
      currentFile.path.startsWith('@opened/') ? '' : currentFile.path,
      getNotes(),
      new Set(marks.filter(m => m.detached).map(m => m.id)),
      {
        title: t('notes.exportTitle'),
        exported: t('notes.exported'),
        documentNote: t('notes.documentNote'),
        highlights: t('notes.highlights'),
        noHeading: t('notes.noHeading'),
        detached: t('notes.detached'),
      },
      new Date().toLocaleString(i18n.language),
    );
    try {
      await navigator.clipboard.writeText(markdown);
      setToast(t('notes.copied'));
    } catch {
      setToast(t('notes.copyFailed'));
    }
  }, [currentFile, getNotes, marks, t, i18n.language]);

  const handleClearAllMarks = useCallback(() => {
    if (window.confirm(t('notes.confirmClear', { count: markCount }))) {
      setNoteEditor(null);
      clearMarks();
    }
  }, [clearMarks, markCount, t]);

  // --- Help ---
  const helpContent = useMemo(() => getHelpContent(i18n.language), [i18n.language]);
  const helpOutline = useMemo(
    () => helpContent.SECTIONS.map(s => ({ id: s.id, label: s.nav ?? s.title })),
    [helpContent],
  );
  const openHelp = useCallback((to?: string) => {
    setHelpOpen(true);
    setHelpJump(to ? { to, seq: Date.now() } : null);
  }, []);
  const closeHelp = useCallback(() => {
    setHelpOpen(false);
    setHelpJump(null);
  }, []);

  // "Zeig's mir": leave the help and point at an element of the app.
  const [coach, setCoach] = useState<CoachState | null>(null);
  const hasFolderOrFiles = !!folderName || openedEntries.length > 0;
  const showMeAvailable = useCallback(
    (target: CoachTarget) => coachTargetAvailable(target, { hasFolder: hasFolderOrFiles, hasFile: !!currentFile }),
    [hasFolderOrFiles, currentFile],
  );
  const handleShowMe = useCallback((show: ShowMe, returnTo: string) => {
    // Make sure the element is on screen once the help is gone.
    if (show.target === 'files') setFilesSectionOpen(true);
    if (show.target === 'search') setSearchSectionOpen(true);
    if (show.target === 'outline') setOutlineSectionOpen(true);
    if (show.target === 'notes-section') setNotesSectionOpen(true);
    if (show.target === 'document') setView('doc');
    closeHelp();
    setCoach({ show, returnTo });
  }, [closeHelp]);
  const closeCoach = useCallback(() => setCoach(null), []);
  const coachBackToHelp = useCallback((returnTo: string) => {
    setCoach(null);
    openHelp(returnTo);
  }, [openHelp]);

  // Opening another document (search hit, note, link) leaves the help.
  const helpFilePath = useRef(currentFile?.path);
  useEffect(() => {
    if (currentFile?.path !== helpFilePath.current) {
      helpFilePath.current = currentFile?.path;
      setHelpOpen(false);
    }
  }, [currentFile]);

  // Keyboard shortcuts
  const shortcuts = createDefaultShortcuts({
    toggleSidebar: () => {},
    toggleFocusMode: () => {},
    exitFocusMode: () => {},
    selectDirectory,
    openFiles: handleOpenFiles,
    collapseAll: handleCollapseAll,
    showHelp: () => openHelp(),
    showShortcuts: () => openHelp('kuerzel'),
    exportPDF: handleShowPDFExport,
    refresh: handleRefresh,
    showSettings: () => setShowSettings(true),
    zoomIn,
    zoomOut,
    zoomReset,
    searchAll: openSearch,
  });

  useKeyboardShortcuts({ shortcuts, enabled: !presenting && settings.keyboard.enableShortcuts });

  // Set data-theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', getEffectiveTheme());
  }, [getEffectiveTheme]);

  // Cleanup
  useEffect(() => {
    return () => { MarkdownService.cleanup(); };
  }, []);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <ErrorBoundary>
        <Box
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          sx={{
            display: 'flex',
            height: '100vh',
            overflow: 'hidden',
            background: tokens.canvas,
            color: tokens.fg1,
            fontFamily: "'Noto Sans', Arial, sans-serif",
            WebkitFontSmoothing: 'antialiased',
            '& *, & *::before, & *::after': { boxSizing: 'border-box' },
            position: 'relative',
          }}>
          {/* Drag & drop overlay */}
          {dragOver && (
            <Box sx={{
              position: 'absolute', inset: 8, zIndex: 100,
              border: `2px dashed ${BRAND.ACCENT}`,
              background: `rgba(2, 132, 199, 0.06)`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              pointerEvents: 'none',
            }}>
              <Box sx={{
                background: tokens.chrome, border: `1px solid ${tokens.border}`,
                boxShadow: '0 8px 24px rgba(17,24,39,.12)',
                px: 3, py: 1.5, fontSize: 15, fontWeight: 600,
                color: tokens.selFg,
              }}>
                {t('ui.dropToAdd')}
              </Box>
            </Box>
          )}
          {/* Sidebar */}
          <Sidebar
            tokens={tokens}
            isDark={isDark}
            width={sidebarWidth}
            folderName={folderName}
            onSelectDirectory={selectDirectory}
            onOpenFiles={handleOpenFiles}
            directoryTree={directoryTree}
            selectedFile={currentFile}
            expandedFolders={expandedFolders}
            loading={fileLoading}
            onFileSelect={handleFileSelect}
            onExpandedChange={saveExpandedFolders}
            onCollapseAll={handleCollapseAll}
            onExpandAll={handleExpandAll}
            openedEntries={openedEntries}
            openedSectionOpen={openedSectionOpen}
            onToggleOpenedSection={() => setOpenedSectionOpen(o => !o)}
            onRemoveOpenedFile={handleRemoveOpenedFile}
            onClearOpenedFiles={handleClearOpenedFiles}
            onRequestPermission={handleRequestPermission}
            outline={outline}
            activeOutlineId={activeOutlineId}
            onOutlineClick={handleOutlineClick}
            onPresentFromSection={startPresent}
            onToggleTheme={handleToggleTheme}
            onShowHelp={() => (helpOpen ? closeHelp() : openHelp())}
            helpOpen={helpOpen}
            helpOutline={helpOpen ? helpOutline : undefined}
            activeHelpId={helpActiveId}
            onHelpOutlineClick={(id) => setHelpJump({ to: id, seq: Date.now() })}
            onShowSettings={() => setShowSettings(true)}
            onShowAbout={() => setShowAbout(true)}
            filesSectionOpen={filesSectionOpen}
            outlineSectionOpen={outlineSectionOpen}
            onToggleFilesSection={() => setFilesSectionOpen(o => !o)}
            onToggleOutlineSection={() => setOutlineSectionOpen(o => !o)}
            sortDescending={sortDescending}
            onSortChange={setSortDescending}
            searchSectionOpen={searchSectionOpen}
            onToggleSearchSection={() => setSearchSectionOpen(o => !o)}
            searchQuery={searchQuery}
            onSearchQueryChange={setSearchQuery}
            searchDocuments={fullTextSearch.documents}
            searchStatus={fullTextSearch.status}
            searchFocusSignal={searchFocusSignal}
            onRebuildSearchIndex={fullTextSearch.rebuild}
            onSearchHitClick={handleSearchHitClick}
            notesSectionOpen={notesSectionOpen}
            onToggleNotesSection={() => setNotesSectionOpen(o => !o)}
            noteGroups={noteGroups}
            onNoteOpen={handleNoteOpen}
          />

          {/* Sidebar resize handle */}
          <Box
            onMouseDown={handleSidebarResizeMouseDown}
            sx={{
              width: 5, flexShrink: 0, cursor: 'col-resize',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'transparent', zIndex: 17,
              '&:hover': { background: tokens.hover },
            }}
          />

          {/* Main column */}
          {helpOpen ? (
            <HelpView
              tokens={tokens}
              content={helpContent}
              onClose={closeHelp}
              jumpRequest={helpJump}
              onActiveSectionChange={setHelpActiveId}
              onShowMe={handleShowMe}
              showMeAvailable={showMeAvailable}
            />
          ) : (
          <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            {/* Toolbar */}
            <Toolbar
              tokens={tokens}
              fileName={currentFile?.name || ''}
              breadcrumb={breadcrumb}
              stats={headerStats}
              hasCurrentFile={!!currentFile}
              view={view}
              onViewChange={setView}
              zoom={zoom}
              onZoomIn={zoomIn}
              onZoomOut={zoomOut}
              onZoomReset={zoomReset}
              docWidth={docWidth}
              onDocWidthChange={setDocWidth}
              docPointer={docPointer}
              onToggleDocPointer={() => setDocPointer(p => !p)}
              notesOpen={notesOpen}
              onToggleNotes={() => setNotesOpen(o => !o)}
              noteCount={markCount + (scratchpad.trim() ? 1 : 0)}
              onReload={handleRefresh}
              onExportPDF={handleShowPDFExport}
              onPresentFromStart={() => startPresent(0)}
              onPresentFromCurrent={handlePresentFromCurrent}
              onChooseSections={() => setView('slides')}
              includedSections={includedSections}
              totalSections={sections.length}
              currentSectionTitle={currentSectionTitle}
            />

            {/* Document, source or sections view, plus the notes panel */}
            <Box sx={{ flex: 1, minHeight: 0, display: 'flex' }}>
            {view === 'doc' ? (
              <MarkdownViewer
                file={currentFile}
                content={renderedHtml}
                loading={markdownLoading}
                error={markdownError || fileError}
                tokens={tokens}
                isDark={isDark}
                zoom={zoom}
                docWidth={docWidth}
                docPointer={docPointer}
                wordWrap={settings.appearance.wordWrap}
                outline={outline}
                onInternalLinkClick={handleInternalLinkClick}
                onMermaidProcess={handleMermaidProcess}
                onPlantUMLProcess={handlePlantUMLProcess}
                onDocMouseUp={handleDocMouseUp}
                onRendered={handleDocRendered}
                onShowHelp={() => openHelp('erste-schritte')}
              />
            ) : view === 'raw' ? (
              <RawViewer
                source={markdownSource}
                tokens={tokens}
                isDark={isDark}
                zoom={zoom}
                wordWrap={settings.appearance.wordWrap}
              />
            ) : (
              <SectionsView
                tokens={tokens}
                sections={sections}
                skipped={skipped}
                onToggleSkip={handleToggleSkip}
                onPresentFrom={startPresent}
              />
            )}
            {notesOpen && currentFile && (
              <NotesPanel
                tokens={tokens}
                marks={marks}
                scratchpad={scratchpad}
                onScratchpadChange={setScratchpad}
                onOpenMark={handleOpenMarkFromPanel}
                onCopyAll={handleCopyNotes}
                onClearAll={handleClearAllMarks}
                onClose={() => setNotesOpen(false)}
              />
            )}
            </Box>
          </Box>
          )}

          <NotePopover
            tokens={tokens}
            mark={editedMark}
            position={noteEditor}
            onNoteChange={setNote}
            onDelete={(id) => { setNoteEditor(null); removeMark(id); }}
            onClose={() => setNoteEditor(null)}
          />

          {/* Presentation mode overlay */}
          {presenting && (
            <PresentationMode
              sections={sections}
              presIndex={presIndex}
              onPresIndexChange={setPresIndex}
              pointer={presPointer}
              onTogglePointer={() => setPresPointer(p => !p)}
              presTheme={presTheme}
              onTogglePresTheme={() => setPresTheme(t => t === 'dark' ? 'light' : 'dark')}
              onStop={stopPresent}
              pc={stageTokens}
              surround={surroundTokens}
              fileName={currentFile?.name || ''}
              documentTitle={documentTitle}
              skipped={skipped}
              headerTemplate={presConfig.header}
              footerTemplate={presConfig.footer}
              presDefaults={presConfig.defaults}
              author={author}
              onReanchorMarks={reanchorStage}
              onRemoveMarkAtPoint={removeMarkAtPoint}
              onMermaidProcess={handleMermaidProcess}
              onPlantUMLProcess={handlePlantUMLProcess}
            />
          )}

          {/* Pointers */}
          {presenting && <Pointer active={presPointer} zIndex={60} />}
          {!presenting && <Pointer active={docPointer} zIndex={40} />}

          <CoachMark
            tokens={tokens}
            isDark={isDark}
            glossary={helpContent.GLOSSARY}
            coach={coach}
            onClose={closeCoach}
            onBackToHelp={coachBackToHelp}
          />

          {/* Dialogs */}
          <PDFExportDialog
            open={showPDFExport}
            onClose={() => setShowPDFExport(false)}
            onExport={handlePDFExport}
            defaultFilename={currentFile ? generateDefaultFilename(currentFile) : 'document.pdf'}
            defaultFormat={settings.export.defaultFormat}
            defaultOrientation={settings.export.defaultOrientation}
          />

          <SettingsDialog
            open={showSettings}
            onClose={() => setShowSettings(false)}
            settings={settings}
            onUpdateSettings={() => {}}
            onUpdateAppearanceSettings={updateAppearanceSettings}
            onUpdateBehaviorSettings={updateBehaviorSettings}
            onUpdateDiagramSettings={updateDiagramSettings}
            onUpdateExportSettings={updateExportSettings}
            onUpdateKeyboardSettings={updateKeyboardSettings}
            onUpdatePerformanceSettings={updatePerformanceSettings}
            onResetSettings={resetSettings}
            onExportSettings={exportSettings}
            onImportSettings={importSettings}
          />

          <AboutDialog
            open={showAbout}
            onClose={() => setShowAbout(false)}
          />

          {/* Toast notifications */}
          <Snackbar
            open={!!toast}
            autoHideDuration={3000}
            onClose={() => setToast(null)}
            message={toast}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
          />
        </Box>
      </ErrorBoundary>
    </ThemeProvider>
  );
}

export default App;
