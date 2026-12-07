/** Declarations split out of story.ts to keep it under 400 lines; behaviour unchanged. */
import { ASSET_BASE } from './story.lib1';
import type { AssetId, AudienceId, AssetFile } from './story.lib1';

export interface Piece {
  id: AssetId;
  num: number;
  title: string;
  short: string;
  audience: AudienceId;
  alsoReaches?: string;
  channel: string;
  languages: string;
  /** The real files (spec §11). The first is what the tile opens. */
  files: AssetFile[];
  thumb: string;
  /** Release slot from the plan. */
  release: string;
  destination: string;
}

export const PIECES: Piece[] = [
  {
    id: 'article',
    num: 1,
    title: 'Web article',
    short: 'Web article',
    audience: 'families',
    alsoReaches: 'Everyone who searches',
    channel: 'Website',
    languages: 'EN · ES',
    files: [
      { label: 'English (HTML)', file: '01_web-article_EN.html' },
      { label: 'Spanish (HTML)', file: '01_web-article_ES.html' },
      { label: 'English (PDF)', file: '01_web-article_EN.pdf' },
      { label: 'Spanish (PDF)', file: '01_web-article_ES.pdf' },
    ],
    thumb: 'thumb_01.png',
    release: 'Thu 8:00 AM',
    destination: 'Website',
  },
  {
    id: 'video',
    num: 2,
    title: '60-second video',
    short: 'Video',
    audience: 'families',
    alsoReaches: 'Business owners',
    channel: 'Facebook, Instagram, YouTube, website',
    languages: 'EN · ES captions',
    files: [
      { label: '16:9 video (MP4)', file: '02_video_60s_EN.mp4' },
      { label: '4:5 cut, captioned (MP4)', file: '02_video_60s_EN_1080x1350.mp4' },
      { label: 'English captions (SRT)', file: '02_video_60s_EN.srt' },
      { label: 'Spanish captions (SRT)', file: '02_video_60s_ES.srt' },
    ],
    thumb: 'thumb_02.png',
    release: 'Thu 12:00 PM',
    destination: 'Social scheduler',
  },
  {
    id: 'social',
    num: 3,
    title: 'Social post set',
    short: 'Social set',
    audience: 'families',
    alsoReaches: 'Business owners and preparers (LinkedIn)',
    channel: 'LinkedIn, Facebook, Instagram, X',
    languages: 'EN · ES',
    files: [
      { label: 'LinkedIn 1200×627', file: '03_social_linkedin_1200x627.png' },
      { label: 'Facebook 1200×630', file: '03_social_facebook_1200x630.png' },
      { label: 'Instagram card 1', file: '03_social_instagram_1080x1350_1.png' },
      { label: 'Instagram card 2', file: '03_social_instagram_1080x1350_2.png' },
      { label: 'Instagram card 3', file: '03_social_instagram_1080x1350_3.png' },
      { label: 'X 1600×900', file: '03_social_x_1600x900.png' },
      { label: 'Copy and alt text (DOCX)', file: '03_social_copy_EN-ES.docx' },
    ],
    thumb: 'thumb_03.png',
    release: 'Wed 10:00 AM (LinkedIn) · Thu 12:00 PM',
    destination: 'Social scheduler',
  },
  {
    id: 'email',
    num: 4,
    title: 'Citizen email · 2 segments',
    short: 'Citizen email',
    audience: 'families',
    alsoReaches: 'Business owners (business segment)',
    channel: 'Email list',
    languages: 'EN · ES',
    files: [
      { label: 'Individuals, English', file: '04_email_individuals_EN.html' },
      { label: 'Individuals, Spanish', file: '04_email_individuals_ES.html' },
      { label: 'Businesses, English', file: '04_email_business_EN.html' },
      { label: 'Businesses, Spanish', file: '04_email_business_ES.html' },
      { label: 'Individuals, English (PDF)', file: '04_email_individuals_EN.pdf' },
      { label: 'Businesses, English (PDF)', file: '04_email_business_EN.pdf' },
    ],
    thumb: 'thumb_04.png',
    release: 'Wed 10:00 AM (business) · Thu 10:00 AM',
    destination: 'Email list',
  },
  {
    id: 'mailer',
    num: 5,
    title: 'Postal mailer · 6 × 11',
    short: 'Postal mailer',
    audience: 'families',
    alsoReaches: 'Paper filers',
    channel: 'Mail',
    languages: 'EN · ES',
    files: [
      { label: 'English, print-ready (PDF)', file: '05_mailer_6x11_EN.pdf' },
      { label: 'Spanish, print-ready (PDF)', file: '05_mailer_6x11_ES.pdf' },
    ],
    thumb: 'thumb_05.png',
    release: 'Thu 5:00 PM print cutoff',
    destination: 'Print vendor',
  },
  {
    id: 'bulletin',
    num: 6,
    title: 'Tax preparer bulletin',
    short: 'Preparer bulletin',
    audience: 'preparers',
    channel: 'Practitioner email list',
    languages: 'EN',
    files: [
      { label: '2 pages (PDF)', file: '06_preparer-bulletin_EN.pdf' },
      { label: 'Email version (HTML)', file: '06_preparer-bulletin_EN.html' },
    ],
    thumb: 'thumb_06.png',
    release: 'Tue 9:00 AM',
    destination: 'Practitioner email list',
  },
  {
    id: 'onepager',
    num: 7,
    title: 'Legislator one-pager',
    short: 'One-pager',
    audience: 'legislators',
    channel: 'Legislative liaison',
    languages: 'EN',
    files: [{ label: '1 page (PDF)', file: '07_legislator-onepager_EN.pdf' }],
    thumb: 'thumb_07.png',
    release: 'Before session',
    destination: 'Legislative liaison',
  },
];

export const piece = (id: AssetId): Piece => PIECES.find((p) => p.id === id)!;

export const assetUrl = (file: string) => `${ASSET_BASE}/${file}`;

/** The Spanish file a preview switches to (spec §5.2: EN and ES). Chinese is a toggle only (§16). */
export const SPANISH_FILE: Partial<Record<AssetId, string>> = {
  article: '01_web-article_ES.html',
  email: '04_email_individuals_ES.html',
  mailer: '05_mailer_6x11_ES.pdf',
  video: '02_video_60s_ES.vtt',
  social: '03_social_copy_EN-ES.docx',
};

/** The one-pager before the rewrite is accepted. */
export const ONEPAGER_DRAFT_FILE = '07_legislator-onepager_EN_draft-flagged.pdf';

/** The four checks every piece passes once the rewrite is in. */
export const PIECE_CHECKS = ['Sourced', 'Taxpayer-first', 'Grade 7', 'Accessible'] as const;

/** Turn 4's one flag — on the legislator one-pager. */
export const ONEPAGER_FLAG = {
  rule: 'Taxpayer-first lead',
  before: 'The Comptroller has delivered a modern tax system for Maryland, replacing a mainframe that served the state for more than 30 years.',
  after: 'Every filer in your district can now file, pay and track their Maryland taxes in one free, secure place.',
  why: 'Public materials lead with what people can now do, not with the office or the officeholder. That rule applies all year and gets a closer read in election season. The rewrite keeps every fact and puts the constituent first.',
} as const;

export const PACKAGE_BADGE = '7 pieces · 4 audiences · 2 languages · 1 record';

/** Mailer preview images (trimmed PNGs the asset build exports). */
export const MAILER_PREVIEW = { front: '05_mailer_front_EN.png', back: '05_mailer_back_EN.png' };

/** The citizen email's two segments, for the preview toggle. */
export const EMAIL_SEGMENTS = [
  {
    id: 'individuals',
    label: 'Individuals',
    file: '04_email_individuals_EN.html',
    subjects: ['Your Maryland taxes, now in one place.', 'Get ready for filing season with Maryland Tax Connect.'],
    preheader: 'File, pay, and track your balance in one free, secure portal.',
  },
  {
    id: 'business',
    label: 'Businesses',
    file: '04_email_business_EN.html',
    subjects: ['See your business tax balance in real time.', 'Maryland Tax Connect: faster filing for your business.'],
    preheader: 'One account for filing and payments, with your balance in real time.',
  },
] as const;
