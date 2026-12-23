export const colors = {
  /** The header, and the top of the hero's gradient. Dark, so the title stands out. */
  heroStart: '#143A6B',
  /** The bottom of the hero's gradient. The lightest blue that white text is readable on. */
  heroEnd: '#2470C6',
  /** Buttons, links and selected states. Between the two hero blues, so they match it. */
  primary: '#1D66B8',
  onPrimary: '#FFFFFF',
  onPrimaryBorder: 'rgba(255, 255, 255, 0.5)',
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
