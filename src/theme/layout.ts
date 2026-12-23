export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 48 } as const;

export const radii = { control: 12, card: 16, sheet: 28 } as const;

/** Smallest width and height, in dp, for anything that can be tapped. */
export const touchTarget = 48;

/** The margin leaves room for 7 calendar columns of `touchTarget` on a 360 dp wide phone. */
export const dialogLayout = { margin: 12, padding: spacing.lg, maxWidth: 400 } as const;
