export const colors = {
  /** Hero areas and selected states. */
  primary: '#126FC8',
  onPrimary: '#FFFFFF',
  onPrimaryBorder: 'rgba(255, 255, 255, 0.5)',
  /** Behind the menu tabs. Darker than the hero, so white text on it stays readable. */
  heroTrack: 'rgba(11, 18, 32, 0.25)',
  /** Buttons only, so the thing to tap always stands out. */
  action: '#1F54FB',
  /** Light blue panels on a white surface. */
  tint: '#D7EAFF',
  surface: '#FFFFFF',
  border: '#CDD5DF',
  /** Dims the page behind a dialog. */
  backdrop: 'rgba(11, 18, 32, 0.6)',
  text: '#0B1220',
  textMuted: '#4B5563',
  destination: '#2EB843',
  error: '#B91C1C',
  /** Trip statuses: the strong shade for text and outlines, the soft one behind it. */
  full: '#B91C1C',
  fullSoft: '#FEE2E2',
  departed: '#92400E',
  departedSoft: '#FEF3C7',
  cancelledSoft: '#F3F4F6',
} as const;
