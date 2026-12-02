export type SpeakerId = 'guru' | 'kavin' | 'yazhini' | 'arjun' | 'meera';

export interface StoryDialogue {
  speaker: SpeakerId;
  text: string;
  emphasis?: string;
}

export type InteractiveWidgetId =
  | 'rasi-ownership'
  | 'saturn-transit-overlap'
  | 'narrow-lane'
  | 'planetary-bottles'
  | 'rahu-ketu-axis'
  | 'seven-murugans'
  | 'name-planet-explorer'
  | 'class1-quiz'
  | 'sani-lagna-lens'
  | 'bhava-12-wheel'
  | 'class2-planet-decoder'
  | 'class2-quiz'
  | 'bhava-name-clues'
  | 'rahu-ketu-names'
  | 'vakyam-vs-thirukkanidham'
  | 'class3-quiz';

export interface StoryTakeaway {
  title: string;
  points: string[];
}

export interface StoryIllustration {
  src: string;
  alt: string;
  caption?: string;
  aspect?: 'landscape' | 'portrait' | 'wide';
}

export type StoryPageKind = 'cover' | 'cast' | 'toc' | 'story' | 'backcover';

export interface StoryPage {
  id: string;
  kind: StoryPageKind;
  chapterId: string;
  kicker?: string;
  title: string;
  subtitle?: string;
  illustration?: StoryIllustration;
  narrative?: string[];
  dialogues?: StoryDialogue[];
  widget?: InteractiveWidgetId;
  takeaway?: StoryTakeaway;
  pageNumberLabel?: string;
}

export interface StoryClassModule {
  id: string;
  numberLabel: string;
  title: string;
  subtitle: string;
  summary: string;
  topics: string[];
  pages: StoryPage[];
}

export interface CharacterProfile {
  id: SpeakerId;
  nameTa: string;
  roleTa: string;
  descriptionTa: string;
  bubbleBg: string;
  bubbleBorder: string;
  nameColor: string;
  avatarBg: string;
}

export interface StorybookManifest {
  title: string;
  subtitle: string;
  kicker: string;
  coverImage: string;
  guruAvatar: string;
  backCover: {
    kicker: string;
    title: string;
    subtitle?: string;
    narrative?: string[];
  };
  characters: Record<SpeakerId, CharacterProfile>;
  characterOrder: SpeakerId[];
  classOrder: string[];
  plannedTotalClasses?: number;
}

export interface StorybookPayload {
  manifest: StorybookManifest;
  classes: StoryClassModule[];
  source: string;
}
