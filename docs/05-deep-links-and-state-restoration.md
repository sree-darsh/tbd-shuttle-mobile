# Step 5: Deep links and state restoration

A link can open the app on a route and date, and the app remembers the last ones between launches.

## Links

```text
tobshuttle://trips?route=LK-PMB&date=2026-12-27
```

| Parameter | Value |
| --- | --- |
| `route` | `LK-PMB` (Nilakkal to Pamba), `PMB-LK` (Pamba to Nilakkal) or `ERU-PMB` (Erumeli to Pamba) |
| `date` | A day as `YYYY-MM-DD`, from today up to 6 days ahead |

- Both are optional. The first route and today are used when they are missing.
- If the route is unknown or the date cannot be booked, the app shows the default instead and says so above the trips.
- The app also answers to `tbdshuttle://`. Both schemes are set in `app.json`, so changing them needs a new build.

## How it works

| Path | File | What it does |
| --- | --- | --- |
| `/` | `src/app/index.tsx` | Reads the saved selection and goes to `/trips` with it |
| `/trips` | `src/app/trips.tsx` | Shows the trips for the `route` and `date` in its URL |

- **The URL is the selection.** Picking a route or date opens `/trips` with new parameters, so links and taps work the same way.
- **Back:** each selection is its own screen, so the Android back button and the iOS back gesture return to the previous one. The header has no back arrow here, because picking a route feels like a filter, not a new page. This also works for a link opened while the app is running. Picking an earlier selection again moves it to the top of the history instead of adding it twice.
- **Restoring:** the selection on screen is saved with AsyncStorage. A saved date that has passed is dropped, but the route is kept. A deep link takes priority over the saved selection.
- **Late responses:** `useLoad` ties each result to the request that produced it. An older response that arrives late is ignored, and old trips are gone from the first render of a new selection.
- `RoutesProvider` loads the routes once, so changing the selection does not load them again.

## Testing a link by hand

Links with the app's own scheme need a development build (`npx expo run:android` or `npx expo run:ios`). Use a date within the next 6 days. The quotes matter, because `&` has a special meaning in the shell.

Android:

```bash
adb shell "am start -W -a android.intent.action.VIEW -d 'tobshuttle://trips?route=LK-PMB&date=2026-12-27'"
```

iOS simulator:

```bash
xcrun simctl openurl booted "tobshuttle://trips?route=LK-PMB&date=2026-12-27"
```

Expo Go does not know the app's scheme. Use the address `npm start` prints, followed by `/--/`:

```bash
adb shell "am start -W -a android.intent.action.VIEW -d 'exp://192.168.1.10:8081/--/trips?route=LK-PMB&date=2026-12-27'"
xcrun simctl openurl booted "exp://127.0.0.1:8081/--/trips?route=LK-PMB&date=2026-12-27"
```

Try each link with the app closed and with it already open. Then press back, and close and reopen the app from its icon.

## Known limits

- WhatsApp only makes `https://` links tappable. Sharing there needs a website domain set up with Android App Links and iOS Universal Links.
- If Android closed the app after a link opened it, reopening it from the recent apps list can deliver that link again, which takes priority over a later selection. Opening it from its icon restores the last selection.

## Tests

- `__tests__/deep-links.test.tsx`: links, back, restoring, and a slow response for an earlier selection
- `__tests__/useLoad.test.tsx`: earlier data is never returned for a new request, even for one render
