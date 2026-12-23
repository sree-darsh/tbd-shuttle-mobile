# Step 3: Design system

Every screen takes its colours, spacing and text styles from `src/theme/`. Screens and components should not contain their own colour codes or font sizes.

## Colours

The palette comes from the bus app reference design: blue hero, white sheet, blue buttons and a green destination marker.

| Token | Value | Use |
| --- | --- | --- |
| `heroStart`, `heroEnd` | `#1B4F91`, `#2470C6` | The hero's gradient, top to bottom. The header is `heroStart` |
| `primary` | `#1D66B8` | Buttons, links, origin marker, selected states, splash screen |
| `onPrimary` | `#FFFFFF` | Text on `primary` and the hero |
| `onPrimaryBorder` | White at 50% | Outlines on the hero |
| `tint` | `#D7EAFF` | Information panels, pressed cards |
| `surface` | `#FFFFFF` | Sheet, cards, inputs |
| `border` | `#CDD5DF` | Card and input outlines |
| `backdrop` | Dark at 60% | Dims the page behind a dialog |
| `text`, `textMuted` | `#0B1220`, `#4B5563` | Main and secondary text |
| `destination` | `#2EB843` | Destination marker only, too light for text |
| `error` | `#B91C1C` | Form and booking errors |
| `full`, `fullSoft` | `#B91C1C`, `#FEE2E2` | Full trips: red text and outline on light red |
| `departed`, `departedSoft` | `#92400E`, `#FEF3C7` | Departed trips: amber text and outline on light amber |
| `cancelledSoft` | `#F3F4F6` | Behind cancelled bookings |

The reference fades its blues to lighter shades. White text on those is hard to read, so the app uses the deeper blues, which give at least 4.9:1 contrast with white.

## Layout and type

- `spacing`: 4, 8, 12, 16, 24 and 48
- `radii`: 12 for buttons, and inputs, 16 for cards, 28 for the sheet
- `touchTarget`: 48, the minimum width and height of anything that can be tapped
- `dialogLayout`: the margin, padding and maximum width of dialogs
- `typography`: `hero`, `display`, `title`, `body`, `bodyStrong`, `label` and `caption`, in the phone's own font

## Components

| Component | Use |
| --- | --- |
| `Screen` | Page layout: optional blue hero with a white sheet below, scrolling together over an optional fixed `footer` |
| `AppText` | All text, with a `variant` and a `color` from the theme |
| `AlertText` | A message that screen readers read as soon as it appears |
| `Button` | Main action, with disabled and busy states, and a `danger` variant for cancelling |
| `Dialog` | Panel over a dimmed page |
| `TabBar` | Switches between the main screens, at the bottom, with icons from `expo-symbols` |
| `LanguageSwitch` | Toggle between English and Malayalam, beside the welcome text on the trips screen |
| `Icon` | A symbol from `expo-symbols` in a theme colour |
| `BookingCard` | One booking with its route, departure, seats and status, and a way to cancel it |
| `DateField` | The chosen day, with a calendar to change it |
| `Calendar` | Month grid where only the available days can be picked |
| `DayList` | The available days as rows, when the calendar does not fit |
| `RouteStops` | Origin and destination joined by a line |
| `RouteCard` | A route that can be selected |
| `TripCard` | Departure time, seats left and booking status |
| `FormField` | Labelled input with an error message |
| `LoadingView`, `EmptyView`, `ErrorView` | What to show when there is no content yet |

## Splash screen

- Installed builds show `assets/splash-bus.png` on the `primary` blue while the app starts. This is set in `app.json`, so changing it needs a new build.
- `SplashOverlay` then shows the same bus driving off, which takes about a second. Routes load behind it. With the phone's reduce motion setting on, the bus fades out instead.
- Expo Go shows the app icon instead of the first part, so only the animation is visible there.
