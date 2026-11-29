export type MjVolumeId = 'intro' | 'class1' | 'class2' | 'appendix';

export type MjBookTheme = 'parchment' | 'midnight';

export interface MjBookPage {
  id: string;
  pageNumber: number;
  chapterNumber?: number;
  volume: MjVolumeId;
  sectionTag: string;
  titleTamil: string;
  titleEnglish?: string;
  kind:
    | 'frontmatter'
    | 'toc'
    | 'theory'
    | 'practice'
    | 'recap'
    | 'glossary'
    | 'exam'
    | 'answers'
    | 'certificate'
    | 'backcover';
  htmlContent: string;
}

export interface MjChapterMeta {
  chapterNumber: number;
  volume: MjVolumeId;
  titleTamil: string;
  titleEnglish: string;
  startPageIndex: number;
}
