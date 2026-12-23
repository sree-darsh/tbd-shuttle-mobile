# Step 3: Design system

Every screen takes its colours, spacing and text styles from `src/theme/`. Screens and components should not contain their own colour codes or font sizes.

## Colours

The palette comes from the bus app reference design: blue hero, white sheet, bright blue buttons and a green destination marker.

| Token | Value | Use |
| --- | --- | --- |
| `primary` | `#126FC8` | Header, hero area, origin marker, selected text |
| `onPrimary` | `#FFFFFF` | Text on `primary` and `action` |
| `onPrimaryBorder` | White at 50% | Outlines on the hero |
| `action` | `#1F54FB` | Buttons |
| `tint` | `#D7EAFF` | Information panels, pressed cards |
| `surface` | `#FFFFFF` | Sheet, cards, inputs |
| `surfaceMuted` | `#F3F6FA` | Trips that cannot be booked |
| `border` | `#CDD5DF` | Card and input outlines |
| `text`, `textMuted` | `#0B1220`, `#4B5563` | Main and secondary text |
| `destination` | `#2EB843` | Destination marker only, too light for text |
| `error` | `#B91C1C` | Form and booking errors |

The reference fades its blues to lighter shades. White text on those is hard to read, so the app uses the deeper blues, which give at least 5:1 contrast with white.

## Layout and type

- `spacing`: 4, 8, 12, 16, 24 and 48
- `radii`: 12 for buttons, inputs and chips, 16 for cards, 28 for the sheet
- `touchTarget`: 48, the minimum height of buttons, inputs and chips
- `typography`: `display`, `title`, `body`, `bodyStrong`, `label` and `caption`, in the phone's own font

## Components

| Component | Use |
| --- | --- |
| `Screen` | Page layout: optional blue hero with a white sheet below |
| `AppText` | All text, with a `variant` and a `color` from the theme |
| `Button` | Main action, with disabled and busy states |
| `Chip` | One option in a row on the hero, such as a date |
| `RouteStops` | Origin and destination joined by a line |
| `RouteCard` | A route that can be selected |
| `TripCard` | Departure time, seats left and booking status |
| `FormField` | Labelled input with an error message |
| `LoadingView`, `EmptyView`, `ErrorView` | What to show when there is no content yet |
