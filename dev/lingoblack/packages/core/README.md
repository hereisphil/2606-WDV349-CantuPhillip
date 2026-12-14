# `@workspace/core`

Pure TypeScript **domain logic** for LingoBlack: answer checking, FSRS scheduling, response-time nudges, and the study-session state machine. No React, no DOM, no React Native, no I/O, and no clock: every function that needs the time takes `now`.

The web app, the Hono API (`apps/api`, #106) and the future mobile app call the same functions, so the rules never fork. Apps import `@workspace/core` only, **never `ts-fsrs` directly**.

## Product stance: not an Anki clone

LingoBlack is for everyday learners and schools. Beginners shouldn't have to pick among cryptic `Again / Hard / Good / Easy` buttons. The default is **assistive grading**: the app checks typed answers, tells a typo from a struggle, and nudges (never punishes) based on response time. FSRS does the scheduling math; this package is the **human interface** to it.

Power-user modes, Speed Review, classroom strict mode and exact-spelling strict mode are Going Beyond work (#133–#137, #147).

## Pipeline

```text
typed answer + elapsedMs (measured by the app, paused while the tab is hidden)
        │
        ▼
  Evaluator ─────────────► exact | near (accent / typo) | wrong
        │
        ▼
  outcomeChoices ────────► what the learner may pick   ◄── suggestOutcome (timing nudge)
        │
        ▼  learner confirms
  Rating Mapper ─────────► missed | tough | got_it | easy  →  FSRS rating 1–4
        │
        ▼
  FSRS-7 (ts-fsrs) ──────► new CardProgress + review log
```

The session reducer runs the whole loop for a queue of cards.

## Exports

| Import                                      | What it gives you                                                                                                                                                                      |
| ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@workspace/core/answer/evaluate`           | `evaluateAnswer` and the `Evaluation` type                                                                                                                                             |
| `@workspace/core/answer/choice`             | `evaluateChoice`: a multiple-choice pick, as an `Evaluation` (#135) |
| `@workspace/core/answer/listening`          | `evaluateDictation`: a heard word typed back, homophones near (#135) |
| `@workspace/core/answer/policy`             | `answerPolicy`, `AnswerPolicy`, `DEFAULT_POLICY`, `typosAllowed`: per-language leniency (#135)                                                                                         |
| `@workspace/core/answer/same-meaning`       | `sameMeaningTerms`: each word's other words in the course with the same shown meaning (ser and estar)                                                                                  |
| `@workspace/core/srs/outcome`               | `ReviewOutcome`, `GradingMode`, `Grading`, `outcomeChoices`, `applyOutcome`, `previewOutcomeDue`                                                                                       |
| `@workspace/core/srs/progress`              | `CardProgress`, `createProgress`, `isDue`, plus rating-level `applyRating` / `previewDue`                                                                                              |
| `@workspace/core/study/timing`              | `capElapsedMs`, `suggestOutcome`, `suggestFlipOutcome`, `defaultOutcome`, `attemptChoices`, `Attempt`, `speedReviewMs`, `TIME_UP_CHOICES`, `MAX_INFORMATIVE_MS`, `MAX_SPEED_REVIEW_MS` |
| `@workspace/core/study/exercise`            | `Exercise`, `EXERCISES`, `exerciseKind`, `exerciseAsks`, `exerciseAnswers`, `exerciseOtherWords`, `exerciseLanguage`, `pickExercise`, `ExerciseMaterials`                                               |
| `@workspace/core/random/seeded-random`      | `seededRandom`: a repeatable `Math.random` for tests and previews                                                                                                                      |
| `@workspace/core/study/course-progress`     | `summarizeCourseProgress`, `sessionCards`, `extraNewCards`, `StudyMode`, `isSeen`, `isMastered`, `isTricky` and their thresholds                                                       |
| `@workspace/core/study/history`             | `summarizeHistory`, `historyWindows`, `daysOfStudy`, `newWordsStartedOn`, `todayWindowStart`, `retentionStart`, `localDate`, `shiftDate`, `DAILY_GOAL_WORDS`                           |
| `@workspace/core/study/session-reducer`     | `startSession`, `startLearnSession`, `sessionReducer`, `sessionCounts`, `LEARN_BATCH_SIZE`, `SessionCard`, `SessionState`, `PausableState`, `SessionEvent`, `SessionReview`            |
| `@workspace/core/study/summary`             | `summarizeSession`: what a finished session adds up to, for the summary screen                                                                                                         |
| `@workspace/core/form/form-reducer`         | `createFormReducer`, `startForm`, `FormState`, `FormEvent`, `FieldErrors`, `Validate`                                                                                                  |
| `@workspace/core/form/saved-notice-reducer` | `savedNoticeReducer`, `startSavedNotice`: the "saved" notice of a form that is saved again and again (#244)                                                                            |

Apps should schedule through **outcomes** (`applyOutcome`), not ratings. The rating-level helpers stay exported for `srs/outcome` and tests.

### Evaluator — `answer/evaluate`

`evaluateAnswer(expected, typed, options?)` compares a typed answer with one or more accepted answers. `options.language` is the BCP 47 tag of the language the answer is written in, and picks its [answer policy](#answer-policy--answerpolicy); `options.policy` overrides it.

- **`exact`**: the same, ignoring case, extra spaces, punctuation, full- or half-width forms and invisible characters (`"  QUÉ  tal "` matches `"¿Qué tal?"`, `ＨＯＬＡ` matches `hola`).
- **`near`, `reason: "accent"`**: right apart from accents (`ano` for `año`), whatever the answer's length. Never silently exact, unless the language leaves its marks out of everyday writing (Arabic, Hebrew). œ, æ and ß, which Unicode never splits into a letter and an accent, count as spelled out (#288): `oeuf` for `œuf`, `aegis` for `ægis`, `strasse` for `Straße`, since most keyboards have no key for them and writers of French and German use the spelled-out form when they can't type them. ø, ł, đ and ı count as their plain letters (`lodz` for `łódź`). They all still count as one letter when the typos forgiven are decided: `œuf` is 3 letters, so none.
- **`near`, `reason: "typo"`**: a few typos, counted after ignoring accents with an in-house Damerau–Levenshtein (a swap of neighbouring letters is one typo). Letters are graphemes, and a Hangul syllable counts its jamo. By default none are forgiven for 1–3 letters, 1 for 4–7, and 2 for 8 or more.
- **`near`, `reason: "other-word"`**: none of the accepted answers is close, but the learner typed one of `otherWords`, a word right for the prompt that the card doesn't teach (#247). `estar` on ser's card, which asks for "to be". Accents may be wrong; typos are not forgiven. `matched` is that word.
- **`wrong`**: anything further off, or blank.

`matched` is the accepted answer, as written on the card, that the learner came closest to.

The session reducer passes the language: a `SUBMIT` carries the course's `languages`, and `exerciseLanguage` picks the learning language when the card asks for the word, the answer language when it asks for the meaning.

#### Contract

What every caller, the web app today and the mobile app later, can rely on. Changing any of it is a breaking change to `@workspace/core`.

**In**

| Argument             | Type                        | Notes                                                                                                                              |
| -------------------- | --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `expected`           | `string \| readonly string[]` | Every accepted answer, as written on the card. At least one, or `evaluateAnswer` throws a `RangeError`.                           |
| `typed`              | `string`                    | Exactly what the learner typed, untrimmed. Normalizing is the Evaluator's job, never the app's.                                    |
| `options.otherWords` | `readonly string[]`         | Words right for the prompt but not the card's (`exerciseOtherWords`). Default none.                                                |
| `options.language`   | BCP 47 tag                  | The answer's language (`exerciseLanguage`). Left out, the default policy applies, as before #135.                                 |
| `options.policy`     | `AnswerPolicy`              | Replaces the language's policy whole, for a setting or a strict mode. Spread `answerPolicy(language)` to change one knob.           |

**Out**: an `Evaluation`, one of `exact`, `near` (`accent`, `typo` or `other-word`) or `wrong`.

- **Pure.** No I/O, no clock, no randomness, no locale of the device: the same arguments give the same result on every platform.
- **Blank is wrong.** An answer that normalizes to nothing (spaces, punctuation) is `wrong`, whatever the options.
- **Exact means equal.** `exact` only when the typed answer and an accepted one normalize to the same text. A wrong accent is never `exact`, unless the policy's `accentMiss` is `ignored`.
- **`matched` is written as given.** On `exact` and `near` it is one of `expected`, or of `otherWords` for `other-word`, as passed in, never normalized, so the app can show the card's spelling.
- **`typos`** is 0 for `accent` and `other-word`, and from 1 to the policy's `typosAllowed` for `typo`.
- **The closest answer wins.** `exact` beats `near`, a missing accent beats a typo, fewer typos beat more, and the card's own answers beat `otherWords`, which only count when every accepted answer is `wrong`.
- **One union for every task.** `evaluateChoice` and `evaluateDictation` give the same `Evaluation`, so `outcomeChoices(evaluation, mode)` and the verdict copy cover them too.

**Using it from another app**

- Import from `@workspace/core/answer/evaluate` (and `answer/policy`, `answer/choice`, `answer/listening`), and `study/exercise` for `exerciseLanguage`. Nothing in them touches React, the DOM or React Native.
- Pass the course's `learningLanguage` and `answerLanguage` from the API with every answer; the policy is picked here, so no app keeps language rules of its own.
- The verdict copy is the app's: key it on `verdict` and `reason`, as `AnswerVerdict.tsx` does. A new `reason` would be a breaking change, since every app's copy has to handle it.
- The engine needs `String.prototype.normalize` and Unicode property escapes in regular expressions (`/\p{L}/u`). `Intl.Segmenter` is used when present. Without it, letters are code points, which gives the same verdicts for every fixture but Hindi, where a word's length in letters, and so the typos forgiven, can differ; a vowel sign is still never an accent. `languages.test.ts` runs every fixture both ways.

### Answer policy — `answer/policy`

`answerPolicy(language)` gives the rules for answers in one language, as plain data (`AnswerPolicy`), so the web app, the API and the mobile app share them and a strict mode (#147) can swap one knob. A language with no rules of its own, or none, gets `DEFAULT_POLICY`.

| Knob                 | Default                       | What it decides                                                                                                                                                  |
| -------------------- | ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `typos`              | 1 from 4 letters, 2 from 8    | Typos forgiven by the answer's length in letters. `typosAllowed(letters, policy)` reads it.                                                                     |
| `accentMiss`         | `near`                        | An answer right apart from its accents: `near` whatever its length, `ignored` (exact), or `typo`, each wrong accent counted as a typo.                           |
| `ignoredPunctuation` | none                          | Punctuation dropped outright, joining the letters around it. Any other punctuation breaks words, so `arc en ciel` is `arc-en-ciel` exactly.                      |
| `spaces`             | `words`                       | `ignored` where words are written without spaces: spaces and punctuation are dropped, never counted as typos.                                                    |
| `spelledOut`         | none beyond œ, æ, ß           | Letters writers spell out without the key. Typed that way, the answer is a missing accent, not typos.                                                            |

What each language changes:

| Language                                  | Rule                                                                                                                         |
| ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| English (`en`)                            | Apostrophes are ignored: `oclock` is `o'clock`, `Im sorry` is `I'm sorry`. A phone keyboard hides the key.                   |
| German (`de`)                             | ä, ö and ü may be spelled `ae`, `oe` and `ue`: `Maedchen` for `Mädchen` is a missing accent.                                 |
| Danish, Norwegian (`da`, `nb`, `nn`, `no`) | å and ø may be spelled `aa` and `oe`: `Koebenhavn` for `København`.                                                          |
| Arabic, Persian, Urdu, Hebrew, Yiddish    | `accentMiss: "ignored"`: vowel points and the hamza's seat are left out of everyday writing, so `مرحبا` is `مَرْحَبًا` exactly. |
| Japanese (`ja`)                           | Spaces ignored.                                                                                                              |
| Chinese (`zh`)                            | Spaces ignored, and no typos forgiven: a wrong character is a different word.                                                |

Rules every language shares:

- **Accents** are the marks over or under a letter that a missing key drops: Latin, Greek and Cyrillic accents, Arabic and Hebrew vowel points, the hamza on an alef, and Japanese voicing marks (`かっこう` for `がっこう` is a missing accent). The vowel signs of Indic and Southeast Asian scripts are part of the letter, not accents: `कताब` for `किताब` is wrong.
- **Letters** are graphemes, so `é` is one whether typed composed or decomposed. A Hangul syllable counts as its jamo: `사과` is 4 letters, so `사가`, one jamo off, is a typo, as one key off is in English, while `물` for `말` (3 letters) is another word.
- **Invisible characters** are dropped: soft hyphens, zero-width spaces and joiners, direction marks, and the Arabic tatweel.

Fixtures for Spanish, French, English, German, Korean, Japanese, Chinese, Arabic, Hebrew, Hindi, Polish, Danish and Turkish are in `src/answer/languages.test.ts`. Still open: whether a missing or wrong article (#311) or an infinitive without "to" (#312) is near.

### Choice and dictation — `answer/choice`, `answer/listening`

Tasks other than typing the answer give the same `Evaluation`, so `outcomeChoices`, the timing nudges and the dock need nothing new. No exercise uses them yet; they are ready for one.

- **`evaluateChoice(expected, picked, options?)`**: the learner picked one of the options shown. `exact` for an accepted answer, `near` with `reason: "other-word"` for one of `otherWords`, `wrong` otherwise. Never `near` for an accent or a typo: a pick is not a slip of the keyboard. The language's policy decides when two options are the same (`o'clock` and `oclock` in English).
- **`evaluateDictation(term, typed, options?)`**: the learner heard the word and typed it in its own language. Checked as a typed answer with the learning language's policy; a homophone in `homophones` (verre or vers for vert) is `near` with `reason: "other-word"`, since the ear can't tell it from the word.

### Same meaning — `answer/same-meaning`

A card that shows the meaning and asks for the word (#247) can have more than one right answer: "to be" is ser and estar, "time" is tiempo and hora. `sameMeaningTerms(courseCards)` gives each card the other words in the course that accept its first answer, the meaning the card shows. The API sends them with each study card, and they become the Evaluator's `otherWords`.

### Rating Mapper — `srs/outcome`

Outcomes are stable codes; `apps/web` maps them to localized labels.

| Outcome  | FSRS rating | Typical label                                     |
| -------- | ----------- | ------------------------------------------------- |
| `missed` | 1           | "Missed it"                                       |
| `tough`  | 2           | "I wasn't sure"                                   |
| `got_it` | 3           | "Got it" / "Just a typo — I knew it"              |
| `easy`   | 4           | "Easy"                                            |
| `known`  | 4           | "I already know it" (a new word, from the prompt) |

`outcomeChoices(evaluation, mode)` lists what the learner may pick, worst to best. The mode is the learner's grading setting (#133), `GradingMode`; `assistive` if not given.

| Answer                       | `assistive` (default)               | `simple`           | `full`   |
| ---------------------------- | ----------------------------------- | ------------------ | -------- |
| exact                        | `got_it`, `easy`                    | `got_it`           | all four |
| near                         | `tough` (struggle), `got_it` (typo) | `missed`, `got_it` | all four |
| wrong                        | `missed`                            | `missed`           | all four |
| revealed or flipped (`null`) | all four                            | `missed`, `got_it` | all four |

- **`assistive`** lets the answer narrow the choices: the learner never confirms what the Evaluator already settled.
- **`simple`** is pass or fail. FSRS schedules well from Again and Good alone, so nothing is lost but the extra buttons. A near answer is still the learner's call, as missed or got it.
- **`full`** always offers all four, even after a wrong answer. It is for learners who want to grade every card themselves.

`Grading` is a mode with a desired retention, as a session uses them; `DEFAULT_GRADING` is `assistive` at 0.9.

`known` is never one of these choices: it comes from the prompt, before any answer, and only for a word the learner has never reviewed (`canMarkKnown(progress)`). It schedules like `easy`, about 54 days out, so a word the learner knows comes back once as a check. It is logged as its own outcome, so history can tell "knew it on sight" from "typed it easily" (#158). The dock's four are typed `AnswerOutcome`; `ReviewOutcome` adds `known`.

`applyOutcome(progress, outcome, now, { desiredRetention })` returns `{ progress, log }`; the log includes the outcome. `previewOutcomeDue(progress, now, { desiredRetention })` gives the next due date for each outcome, for hints like "see this again in 5 days". Both schedule at 0.9 when no desired retention is given.

### FSRS scheduling — `srs/progress`

`CardProgress` is plain JSON (UTC ISO timestamps), so the same value works in React state, TanStack Query, HTTP and a D1 row. `@workspace/schemas/srs/progress` validates it at the HTTP boundary. Persist all eleven fields:

| Field            | Meaning                                          |
| ---------------- | ------------------------------------------------ |
| `cardId`         | The card this progress is for                    |
| `state`          | `new`, `learning`, `review` or `relearning`      |
| `due`            | When it should next be reviewed                  |
| `lastReview`     | `null` until the first review                    |
| `stability`      | Days until recall probability falls to 90%       |
| `stabilityFast`  | FSRS-7's short-term stability                    |
| `difficulty`     | 1 (easy) to 10 (hard); 0 before the first review |
| `reps`, `lapses` | Reviews, and times forgotten after being learned |
| `learningStep`   | Position in the learning or relearning steps     |
| `scheduledDays`  | Days between `lastReview` and `due` (fractional) |

The scheduler is ts-fsrs v6's **FSRS-7** preset with 90% desired retention, built synchronously so a reducer never awaits. A test checks it schedules exactly like `DefaultScheduler()`. Other details:

- **Desired retention** is the learner's choice (#133): the chance of remembering a word when it comes due. `applyRating` and `previewDue` take `{ desiredRetention }`, and `schedulerFor(r)` builds one scheduler per value, from 0.7 to 0.99. FSRS-7 is steep here: a third "got it" in a row is due in about 481 days at 0.85, 100 at 0.9 and 10 at 0.95. The API schedules with the learner's saved value, so the web app's due hints and the saved schedule agree.

- **Fuzz is on**: intervals of 2.5+ days shift slightly so cards learned together don't come due together. It's seeded by card ID and review count, so the same review always gives the same result.
- **Clock skew**: a review dated before the card's last review is treated as happening at the last one. The API should still stamp reviews with the server's time (#112).
- **Review logs** record the card _before_ the review, for undo and future parameter training.
- FSRS-7 is bold with first reviews: a brand-new card rated `got_it` is due in about 4.8 days, `easy` in about 54. See the note in #51.

### Silent timing — `study/timing`

- `capElapsedMs(ms)` drops broken measurements (negative, `NaN`, infinite) and caps long gaps at 30 s. Store the result as a review's `durationMs`.
- `suggestOutcome({ evaluation, elapsedMs, progress })` returns an outcome to pre-highlight, or `null`. A quick exact answer suggests `easy` (never on a first review); a quick near answer suggests `got_it`, a slow one `tough`. "Quick" is 2 s plus 0.3 s per character. Timing never lowers a grade on its own.
- `suggestFlipOutcome({ answer, elapsedMs })` does the same for a flip card, where nothing was typed. It uses the same "quick" for the answer the learner had to think of. From twice that it suggests `tough` ("I think so"), from four times `missed` ("No, I didn't"). Otherwise it returns `null` and the default, `got_it`, stands. An everyday session has no visible countdown: that is Speed Review, below.
- `defaultOutcome(attempt, elapsedMs, progress, mode)` is the outcome Enter confirms. The timing nudge when there is one, else `got_it` for a right answer or a flip (never `easy`) and `missed` for a wrong answer, a reveal or a time-up. `null` on a near answer with no nudge: only the learner knows which it was. In `simple` mode a nudge to `tough` or `easy` becomes `got_it`, the only pass it offers.
- `attemptChoices(attempt, mode)` is the outcomes the learner may pick: `outcomeChoices(evaluation, mode)` for a typed answer, `outcomeChoices(null, mode)` for a flip, and only `missed` (`TIME_UP_CHOICES`) for a time-up, in any mode.

**Speed Review (#134)** is the opt-in session with a countdown. `speedReviewMs(card)` is a card's time: 5 s plus 0.4 s a letter of `exerciseAnswers(card)[0]` for a typed card, 4 s plus 0.15 s a letter for a flip card, and 2 s more for `listening-flip`, rounded up to whole seconds and never over `MAX_SPEED_REVIEW_MS` (20 s, under the 30 s past which a time says nothing). When it runs out, the app sends `TIME_UP` (below).

Measuring the time, and stopping it while the tab is hidden or the session paused, are app concerns.

### Exercises: `study/exercise`

A session can test one word in more than one way (#245). Every exercise ends in the same outcomes, Rating Mapper and FSRS, so a word has one memory whichever way it was tested.

| Exercise         | Kind  | The learner…                                                    | Answer (`exerciseAnswers`) |
| ---------------- | ----- | --------------------------------------------------------------- | -------------------------- |
| `meaning-typed`  | typed | sees the word, types its meaning                                | `answers`                  |
| `listening-flip` | flip  | hears the word, thinks of its meaning, flips (#246)             | `answers`                  |
| `term-typed`     | typed | sees the meaning, types the word (#247)                         | `[term]`                   |
| `picture-flip`   | flip  | sees a picture of the meaning, thinks of the word, flips (#248) | `[term]`                   |

- **Typed**: `SUBMIT` checks the answer with the Evaluator, or `REVEAL` skips it, as before.
- **Flip**: `FLIP` turns the card over with nothing to check (`evaluation: null`), so the learner may pick any of the four outcomes. `suggestFlipOutcome` moves the default down after a slow flip.

The reducer ignores `SUBMIT` and `REVEAL` on a flip card and `FLIP` on a typed card. A missed card comes back as the same exercise.

When the meaning is the prompt, another word can be right too: "to be" is ser and estar. `exerciseOtherWords` gives `term-typed` and `picture-flip` cards their `sameMeaning` words, which the reducer passes to the Evaluator as `otherWords`, so estar on ser's card is `near` (`reason: "other-word"`), never wrong.

`pickExercise(progress, materials, random)` says how to test a word, before the session starts:

- A word not in `review` is tested as `meaning-typed`, as it always was. That is a new word, and one in learning or relearning: the learner has not answered it right since they last missed it.
- A word in `review` gets any exercise it has, each as likely: `meaning-typed` and `term-typed` always, `listening-flip` with `audio`, `picture-flip` with `meaningPicture`, which the web app sets for a card with a `meaningImage`.
- `random` is like `Math.random`. Pass `seededRandom(seed)` so tests and previews pick the same way every time.

### Study session — `study/session-reducer`

```ts
// apps/web — the React wrapper is one line
const [session, dispatch] = useReducer(sessionReducer, cards, startSession)
```

```text
meet ──NEXT / KNOW──▶ meet (next new word), or prompt (practice the batch)
                      ▲
                      └──── the batch's last word settled, more batches left

prompt ──SUBMIT / REVEAL / FLIP / TIME_UP──▶ answered ──RESOLVE──▶ prompt (next card)
   │                                                    └──▶ complete ──RESTART──▶ prompt
   └──KNOW (new word only)──▶ prompt (next card) or complete

meet / prompt / answered ──PAUSE──▶ paused ──RESUME──▶ the same state, as it was
```

- `startSession(cards)` is a review or practice session: every card is tested, in order.
- `startLearnSession(cards, { random })` teaches before it tests (#241). It splits the new words into batches of `LEARN_BATCH_SIZE` (5). Each batch is met first (`meet`, course order), then practiced (`prompt`, shuffled with the `random` it is given, so the reducer stays pure). The next batch starts once every word in the round is settled.
- `NEXT` moves on from a word being met. Meeting saves nothing: a word's first practice is its first review, so its first FSRS rating comes from real recall. `meet` carries `batchSize`, so the app can say "New word 2 of 5".
- `KNOW` works from `meet` too, and the word leaves the practice that follows.
- `sessionCounts(state)` gives `{ settled, total }` for the progress bar. A word being met counts once, in its practice.

- Cards are generic: core needs `progress`, `exercise`, `term` and `answers`; apps add the mnemonic, audio and so on.
- `SUBMIT` evaluates the typed answer against `exerciseAnswers(card)`; `REVEAL` skips evaluation. `FLIP` does the same for a flip card. All three cap `elapsedMs`.
- `KNOW` is "I already know it": it settles the card on screen as `known` with no answer and moves on. It is ignored unless `canMarkKnown` allows the card, so a word already in review, or missed earlier in the session, never takes it.
- `RESOLVE` and `KNOW` take the learner's `grading`, `DEFAULT_GRADING` if left out. `RESOLVE` ignores outcomes `outcomeChoices` doesn't allow in its mode. A `missed` card goes to the back of the queue until it is no longer missed.
- `TIME_UP` is Speed Review's countdown running out (#134). It turns the card over like `REVEAL` (`answer` and `evaluation` are `null`), with `timeUp: true`, so `RESOLVE` takes only `missed` and the card comes back. It works on a flip card too. Its `elapsedMs` is capped like the others.
- `PAUSE` (#134) hides the card from `meet`, `prompt` or `answered`: `{ status: "paused", resume }` keeps that state whole, and `RESUME` returns it unchanged, the same object. Paused, every other event is ignored, so nothing can be answered, and `sessionCounts` counts the paused state's words. The app renders `resume` under a blur while paused.
- `reviews` keeps every review (including each miss) with its `durationMs` and `exercise`, ready for `POST /api/reviews`.
- Derive, don't store: the current card is `queue[0]`, and choices and suggestions are computed from `evaluation` during render.
- Any other `status × event` pair leaves the state unchanged; the tests cover every pair.

### A form sent to a server: `form/form-reducer`

The state machine behind `/signin` and `/signup` (#108), and any later form that is checked and then sent.

```ts
const reducer = createFormReducer<"email" | "password">(validate)
const [form, dispatch] = useReducer(
  reducer,
  { email: "", password: "" },
  startForm
)
```

| Status       | Means                                                               | Leaves on                           |
| ------------ | ------------------------------------------------------------------- | ----------------------------------- |
| `idle`       | Being filled in. `fieldErrors` holds what the last submit got wrong | `SUBMITTED`                         |
| `submitting` | Valid and on its way. The app sends `fields` now                    | `SUBMIT_SUCCEEDED`, `SUBMIT_FAILED` |
| `error`      | The server refused, with its stable `code`                          | `FIELD_CHANGED`, `SUBMITTED`        |
| `success`    | Done. Nothing changes it                                            | Never                               |

- `validate` comes from the app (a Zod schema's verdict, messages by field), so no schema and no copy live in core.
- `SUBMITTED` validates. An invalid form stays `idle` with every field's errors. Typing in a field clears that field's errors.
- `SUBMITTED` while `submitting` returns the same state, so the app can tell a second submit from a first and send nothing.
- The app starts the request from its submit handler by asking the reducer what the submit does. No effect watches `status` (`docs/state-management.md`).

### Course progress and session cards — `study/course-progress`

Two questions, one set of rules: where does a learner stand in a course, and which cards does a session hold?

| Word      | Rule                                                                                       | Constant                             |
| --------- | ------------------------------------------------------------------------------------------ | ------------------------------------ |
| seen      | Reviewed at least once (`state` is not `new`)                                              |                                      |
| due       | Seen, and `due` has passed                                                                 |                                      |
| mastered  | In `review` with stability of 21 days or more                                              | `MASTERED_STABILITY_DAYS`            |
| tricky    | Forgotten 3 times or more, and not mastered                                                | `TRICKY_LAPSES`                      |
| new today | Unseen, up to the learner's new words a day (10 unless set) less the words first met today | `dailyLimit`, `DAILY_NEW_CARD_LIMIT` |

`summarizeCourseProgress(cardCount, progress, now, daily)` returns the dashboard's counts: `dueCount`, `newAvailable`, `masteredCount`, `learningCount`, `unseenCount`, `trickyCount`, `lastReviewedAt`, `nextReviewAt` (when the next word not due yet comes due). Mastered, learning and unseen always add up to the course. `isCourseFinished(summary)` is true once every word is started (#179).

`sessionCards(cards, mode, { now, extra, ...daily })` returns one session's cards in study order:

| `mode`     | Cards                                      | Order                |
| ---------- | ------------------------------------------ | -------------------- |
| `review`   | Seen and due                               | Most overdue first   |
| `learn`    | Unseen, up to the daily limit plus `extra` | Course order         |
| `practice` | Tricky                                     | Most forgotten first |

A test holds the two together: a session always has exactly as many cards as its count says. The three thresholds are product decisions in one place; change the constant and every client follows.

Both take `daily`: the learner's new words a day (`dailyLimit`, 5 to 20 from Learning Settings, #249) and how many words they already met for the first time today in that course (`newStartedToday`). They give only what is left of the daily limit. `extraNewCards(unseen)` is how many words a "learn more" button offers past it: `EXTRA_NEW_CARDS` (5), or the words left in the course when fewer.

### Study history — `study/history`

What the dashboard shows about past study, from the review log. Days are calendar days in the learner's time zone, so every function that needs a day takes `timeZone` as well as `now`.

- `localDate(instant, timeZone)` is the date there, `"YYYY-MM-DD"`. It builds one `Intl.DateTimeFormat` per zone and keeps it (#182): building one per call made 3,000 dates take 262 ms instead of 4 (measured in Bun on 2026-12-02), against Workers Free's 10 ms of CPU. `shiftDate(date, days)` moves along the calendar.
- `daysOfStudy(studyDates, today)` follows REDESIGN.md section 5.7: any study counts, one day off is forgiven and not counted, two in a row end the count, and today is never a miss before it ends.
- `summarizeHistory({ seen, firstSightings, recalls, studyDates, now, timeZone })` gives the last 7 days (different words per day, from `seen`), days of study, retention (from `recalls`: reviews of words already met that were not missed, since `retentionStart(now)`, 30 days; `null` before any) and new words this month (from `firstSightings`). The API sends each card once per quarter hour, never once per review (#182). `historyWindows(now)` says where each of the three inputs must start.
- `newWordsStartedOn(firstSightings, date, timeZone)` counts first sightings on a date, by course, for the daily limit. Its first sightings start at `todayWindowStart(now)`.
- `DAILY_GOAL_WORDS` is 50, one goal for everyone until learners can set their own.

## Development

```bash
bun run test --filter=@workspace/core
```

ESLint blocks React, React DOM, React Native and `@workspace/ui` imports in `src/`.

## History

Earlier scaffolding shipped a hand-rolled SuperMemo **SM-2** `gradeCard()`. It was premature and removed in #130, then this package was rebuilt around `ts-fsrs` in #132.
