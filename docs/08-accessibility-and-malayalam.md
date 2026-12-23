# Step 8: Accessibility and Malayalam

The booking flow can be completed with TalkBack or VoiceOver, in English or Malayalam, at any text size.

The brief asks for Flutter localisation. This is an Expo app, so it uses `expo-localization` for the phone's language, typed text in `src/lib/messages.ts`, and `Intl` for dates.

## Languages

- The toggle is beside the welcome text on the trips screen, and changes the whole app. Each language is written in its own script, and screen readers hear which language a tap changes to.
- The app starts in the phone's language if that is Malayalam, and otherwise in English. Once a pilgrim chooses, the choice is saved on the phone and used from then on.
- Labels, buttons, errors, dates and times all change at once, without losing what is on screen.
- Place names come from the server in English. `messages.ts` has the Malayalam names of the current stops. A new stop shows in English until its name is added there.
- The API refuses a booking with a code, such as `tripFull`, and the app turns it into text. See `src/lib/errorMessage.ts`.

To add text, add it to `en` in `messages.ts`. The typecheck fails until `ml` has it too.

## Screen readers

| When | What happens |
| --- | --- |
| A booking succeeds | Focus moves to the confirmation, which is read as one item: result, seats, name, phone and booking ID |
| A booking fails | The error is read out. Focus stays on the button, ready to try again |
| The form has a mistake | Focus moves to the first wrong field, which says its label and the error |

- `AlertText` is for messages that must be heard when they appear. The alert role alone does not make a phone read them.
- `moveScreenReaderTo` in `src/lib/screenReader.ts` moves the focus.

## Touch targets and text size

- Every control the app draws is at least 48 × 48 dp. On a 360 dp wide phone each calendar day is exactly 48 dp wide.
- When the days cannot have that much room, because the screen is narrower or the text larger, `DateField` shows them as a list of rows instead.
- The whole page scrolls, not only the trips, because with large text the blue area can fill the screen. Dialogs scroll too.
- Rows that do not fit side by side wrap.
- The tab bar labels stop growing at 2 times, which is Android's largest setting. iOS goes further, and the bar would then cover much of the page.
- The header title stops growing at 1.2 times on Android, where the header has a fixed height. iOS never scales it.

## TalkBack walkthrough

What a TalkBack user should hear on each step, taken from the labels and roles in the code. Swipe right moves to the next item and a double tap activates it.

1. Open the app and swipe to a route: "Pamba to Nilakkal, button". Double tap. It is now "selected".
2. Swipe to "Date, Thu, 15 Jan, button, opens a calendar". Double tap.
3. In "Choose a date", swipe to "Fri, 16 Jan, button". Double tap. The dialog closes.
4. Swipe to a trip: "3:00 pm, 10 of 40 seats left, Book, button". Double tap. Full and departed trips say so, and "disabled".
5. Fill in "Name", "Phone number" and "Number of seats", each read as an edit box.
6. Swipe to "Book seats, button". Double tap.
7. Without swiping, hear "Booking confirmed. 3 seats booked for Anand. Phone: 9876543210. Booking ID: BK1001".
8. Swipe to "Back to trips, button". Double tap.

## Known limits

- The walkthrough has not been tried on a phone yet. The tests check the labels, the focus requests and the announcements, but not the speech itself.
- The Malayalam text needs a review by a native speaker.
- Reading Malayalam aloud needs a Malayalam voice on the phone.
- Choosing a route or date opens a new screen, so the screen reader may start again from its top.

## Tests

- `__tests__/screen-reader.test.tsx`: the whole flow by role and label, focus after success and mistakes, announced errors, calendar size and the list of days
- `__tests__/language.test.tsx`: switching, remembering the choice, the phone's language and errors in Malayalam
- `__tests__/dates.test.ts`: Malayalam dates and times
