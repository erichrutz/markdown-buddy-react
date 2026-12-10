import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  CircularProgress,
  Chip,
  Typography,
  Divider,
} from '@mui/material';
import { MarkdownFile } from '../types';
import { FileSystemService } from '../services/fileSystemService';
import { analyzeMarkdown, FileAnalysis, ImageStatus, DiagramInfo } from '../utils/fileAnalysis';
import { relativeToFolder } from '../utils/filePathClipboard';

interface FileInfoDialogProps {
  open: boolean;
  file: MarkdownFile | null;
  folderName?: string | null;
  onClose: () => void;
}

interface LoadedInfo {
  analysis: FileAnalysis;
  size: number;
  lastModified: number;
}

const STATUS_COLOR: Record<ImageStatus, 'success' | 'error' | 'info' | 'default'> = {
  local: 'success',
  missing: 'error',
  external: 'info',
  embedded: 'default',
};

const Row: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <Box sx={{ display: 'flex', gap: 2, py: 0.5, fontSize: 14 }}>
    <Box sx={{ width: 170, flexShrink: 0, color: 'text.secondary' }}>{label}</Box>
    <Box sx={{ flex: 1, minWidth: 0, wordBreak: 'break-word' }}>{children}</Box>
  </Box>
);

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <Box sx={{ mb: 2 }}>
    <Typography
      variant="overline"
      sx={{ display: 'block', color: 'text.secondary', fontWeight: 600, letterSpacing: '.08em', mb: 0.5 }}
    >
      {title}
    </Typography>
    {children}
  </Box>
);

function formatKinds(info: DiagramInfo, otherLabel: string): string {
  return Object.entries(info.kinds)
    .sort((a, b) => b[1] - a[1])
    .map(([kind, n]) => `${kind === 'other' ? otherLabel : kind} (${n})`)
    .join(', ');
}

export const FileInfoDialog: React.FC<FileInfoDialogProps> = ({ open, file, folderName, onClose }) => {
  const { t, i18n } = useTranslation();
  const [info, setInfo] = useState<LoadedInfo | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !file) return;
    let cancelled = false;
    setInfo(null);
    setError(null);
    (async () => {
      try {
        const fresh = await FileSystemService.getFreshFile(file);
        const content = await FileSystemService.readFileContent(fresh);
        const analysis = analyzeMarkdown(content, file.path, FileSystemService.getAllFiles().keys());
        if (!cancelled) setInfo({ analysis, size: fresh.size, lastModified: fresh.lastModified });
      } catch (e) {
        console.error('File info: could not read file', e);
        if (!cancelled) setError(t('fileInfo.readError'));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open, file, t]);

  const nf = new Intl.NumberFormat(i18n.language);
  const a = info?.analysis;
  const headingTotal = a ? a.headings.reduce((s, n) => s + n, 0) : 0;
  const imageCounts = a
    ? a.images.reduce<Record<ImageStatus, number>>(
        (acc, img) => ({ ...acc, [img.status]: acc[img.status] + 1 }),
        { local: 0, missing: 0, external: 0, embedded: 0 },
      )
    : null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth scroll="paper">
      <DialogTitle sx={{ pb: 1 }}>
        {t('fileInfo.title')}
        {file && (
          <Typography variant="body2" color="text.secondary" sx={{ wordBreak: 'break-all' }}>
            {file.name}
          </Typography>
        )}
      </DialogTitle>
      <DialogContent dividers>
        {error && <Typography color="error">{error}</Typography>}
        {!error && !a && (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress size={28} />
          </Box>
        )}
        {file && info && a && imageCounts && (
          <>
            <Section title={t('fileInfo.general')}>
              <Row label={t('fileInfo.name')}>{file.name}</Row>
              <Row label={t('fileInfo.path')}>{relativeToFolder(file.path, folderName)}</Row>
              {folderName && <Row label={t('fileInfo.folder')}>{folderName}</Row>}
              <Row label={t('fileInfo.size')}>
                {FileSystemService.formatFileSize(info.size)}
                {info.size >= 1024 && ` (${nf.format(info.size)} Bytes)`}
              </Row>
              <Row label={t('fileInfo.modified')}>
                {new Date(info.lastModified).toLocaleString(i18n.language)}
              </Row>
              <Row label={t('fileInfo.frontMatter')}>{a.hasFrontMatter ? t('fileInfo.yes') : t('fileInfo.no')}</Row>
            </Section>

            <Divider sx={{ mb: 2 }} />

            <Section title={t('fileInfo.content')}>
              <Row label={t('fileInfo.lines')}>{nf.format(a.lines)}</Row>
              <Row label={t('fileInfo.words')}>{nf.format(a.words)}</Row>
              <Row label={t('fileInfo.characters')}>{nf.format(a.characters)}</Row>
              <Row label={t('fileInfo.readingTime')}>{t('fileInfo.minutes', { count: a.readingMinutes })}</Row>
              <Row label={t('fileInfo.headings')}>
                {headingTotal === 0
                  ? '0'
                  : `${headingTotal} (${a.headings
                      .map((n, i) => (n ? `H${i + 1}: ${n}` : null))
                      .filter(Boolean)
                      .join(', ')})`}
              </Row>
              <Row label={t('fileInfo.links')}>
                {t('fileInfo.linksDetail', {
                  internal: a.links.internal,
                  external: a.links.external,
                  anchors: a.links.anchors,
                })}
              </Row>
              <Row label={t('fileInfo.codeBlocks')}>
                {a.codeBlocks}
                {a.codeBlocks > 0 &&
                  ` (${Object.entries(a.codeLanguages)
                    .sort((x, y) => y[1] - x[1])
                    .map(([lang, n]) => `${lang}: ${n}`)
                    .join(', ')})`}
              </Row>
              <Row label={t('fileInfo.tables')}>{a.tables}</Row>
              {a.tasks.total > 0 && (
                <Row label={t('fileInfo.tasks')}>
                  {t('fileInfo.tasksDetail', { done: a.tasks.done, total: a.tasks.total })}
                </Row>
              )}
            </Section>

            <Divider sx={{ mb: 2 }} />

            <Section title={t('fileInfo.diagrams')}>
              <Row label="Mermaid">
                {a.mermaid.count === 0 ? t('fileInfo.none') : `${a.mermaid.count} – ${formatKinds(a.mermaid, t('fileInfo.other'))}`}
              </Row>
              <Row label="PlantUML">
                {a.plantuml.count === 0 ? t('fileInfo.none') : `${a.plantuml.count} – ${formatKinds(a.plantuml, t('fileInfo.other'))}`}
              </Row>
              {a.plantuml.count > 0 && (
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                  {t('fileInfo.plantumlHint')}
                </Typography>
              )}
            </Section>

            <Divider sx={{ mb: 2 }} />

            <Section title={t('fileInfo.images')}>
              <Row label={t('fileInfo.imagesTotal')}>
                {a.images.length === 0 ? (
                  t('fileInfo.none')
                ) : (
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
                    {(Object.keys(imageCounts) as ImageStatus[])
                      .filter((s) => imageCounts[s] > 0)
                      .map((s) => (
                        <Chip
                          key={s}
                          size="small"
                          color={STATUS_COLOR[s]}
                          variant="outlined"
                          label={`${t(`fileInfo.imageStatus.${s}`)}: ${imageCounts[s]}`}
                        />
                      ))}
                  </Box>
                )}
              </Row>
              {a.images.length > 0 && (
                <Box
                  component="ul"
                  sx={{ listStyle: 'none', m: 0, mt: 1, p: 0, maxHeight: 220, overflow: 'auto', fontSize: 13 }}
                >
                  {a.images.map((img, i) => (
                    <Box
                      component="li"
                      key={i}
                      sx={{ display: 'flex', alignItems: 'center', gap: 1, py: 0.5, borderTop: i ? 1 : 0, borderColor: 'divider' }}
                    >
                      <Chip
                        size="small"
                        color={STATUS_COLOR[img.status]}
                        label={t(`fileInfo.imageStatus.${img.status}`)}
                        sx={{ flexShrink: 0, minWidth: 80 }}
                      />
                      <Box
                        title={img.alt || undefined}
                        sx={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontFamily: 'monospace' }}
                      >
                        {img.src}
                      </Box>
                    </Box>
                  ))}
                </Box>
              )}
              {imageCounts.external > 0 && (
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
                  {t('fileInfo.externalHint')}
                </Typography>
              )}
            </Section>
          </>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{t('fileInfo.close')}</Button>
      </DialogActions>
    </Dialog>
  );
};
