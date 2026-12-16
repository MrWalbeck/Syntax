# Verification notes

For the final release checks, see [the 1.5.0 checkpoint](VERIFICATION-1.5.0.md). For the fullscreen and media checks, see [the 1.4.0 checkpoint](VERIFICATION-1.4.0.md). For the lesson video release checks, see [the 1.3.0 checkpoint](VERIFICATION-1.3.0.md). For the original offline tutorial test, see [the 1.2.0 checkpoint](VERIFICATION-1.2.0.md). See [the 1.1.0 checkpoint](VERIFICATION-1.1.0.md) for the latest tests. The full three-size design matrix below describes the original 1.0.0 baseline.

The 30 screen pairs from `ui-reference/screens/` are captured in both themes at 360×640, 393×852 and 412×915. Each matrix row records the route state, measured width and observed errors/external requests. A capture is a render check, not a pixel-perfect match. Snapshot inputs can include realistic local preview data that is not included in the app's initial state. Dark is the default for a new user who has not chosen a theme. The light loading capture is a returning launch with Light selected and the local practice data temporarily held by the test; it omits the extra first-launch animation and credits by design.

| Reference | Main acceptance check | Expected differences from the mock |
|---|---|---|
| Loading | Logo, brief returning state, first introduction and credit | Real load speed; first launch is dark by default and draws the supplied SVG geometry, returning Light launch shows only a fading logo and loading bar |
| Welcome | Provided circular brand scene, first explanation, Next | Actual onboarding state is selectable |
| Welcome 2 | Illustrative lesson rows, text and navigation dots | Learning data example, not progress claimed for the user |
| Welcome 3 | Illustrative goal ring, study explanation, Get started | Same illustrative distinction |
| Setup | Name, level, goal, theme and Continue | No sample name is saved; dark default follows specification |
| Home | Greeting, goal ring, resume card, daily prompt, quick actions, tabs | Date, activity, tips and progress are real; more information is below the fold |
| Learn | Four units, lock and completion statuses, tab navigation | Real 18-lesson inventory, not sample labels and counts |
| Lesson | Concept, Examples, Practice, section progress and navigation | Summary tab and buttons added per specification; typography and illustrations vary by real content |
| Tree Visualizer | Sentence input, Parse, Tree/Brackets, interactive tree | Export/history buttons, node spacing and examples differ where needed |
| Tree Builder | Sentence, active groups, problem hints, check result | Real bottom-up grouping with a larger palette, not the mock's fixed fill-one-node exercise |
| Sentence Analysis | Input, tree and key information | Actual verb/object/complement fields, Analyze and exportable visualizer separate |
| Practice hub | Daily challenge, six practice entries and tabs | Actual question inventory and sentence-tool links |
| Quiz | Progress, stem, answer choices, action | Control shape varies by the seven question types |
| Results | Score ring, accuracy/time/XP and weak topics | Actual score and dynamic remediation actions |
| Flashcards | Front/back, progress and ratings | Due times and counts are live; deck selector and custom card action added |
| Glossary | Search, A-to-Z index and term list | Real larger lexicon with expandable examples and the cheat sheet |
| Notes | Notes/Bookmarks, editable entries and add button | Actual notes plus searchable list |
| Empty | Empty note state and add action | Icon/typography are close, not identical |
| Search | Query, cancel, filters and grouped results | Search includes tips as required and returns actual matching text |
| Progress | Completion ring, activity stats, topic bars and chart | Computed progress, monthly and calendar extensions |
| Achievements | Unlock count, progress, earned/locked badges | Real badge rules, descriptions and icons |
| Profile | Name, avatar, level, profile links and tabs | Editable profile and support/widget links |
| Settings | Appearance, goal, reminder, feedback and data | Touch controls differ from static examples; dialogs and validation work |
| Backup | Saved state, export/restore, snapshots and danger zone | Backup rows only appear when real previous snapshots exist |
| Support | Searchable accordion and support actions | FAQ expands to all 17 questions via its own control |
| Report | Category, text, consent copy and send action | Opens GitHub Issues; no report text or device details are sent by the app |
| Privacy | Data, backups, no collection and contact | Full offline policy and Terms are separate routes |
| About | Brand hero, exact role and developer initials | 112dp design size, real count/stat links and sharing extend below the fold |
| Widgets | Three size previews and how to add | System theme, actual widget sizes and refresh behavior depend on launcher |
| Error | Friendly text, Restart and Contact support | Same error component used by a render boundary; system rendering remains device-specific |

The browser flow covers new and returning launch, persistence, course unlock, notes/bookmarks, parsing and both tree export formats, Builder feedback, all 25 exam responses, flashcard scheduling, backup import validation/confirmation and About. Browser QA does not prove Android launcher widgets, reminders, native haptics, keyboard insets, the share chooser, display cutouts or performance on a low-memory physical phone.

To reproduce the browser checks, install Playwright Core in a temporary QA directory, copy these two `.mjs` files there so package resolution can find it, set `SYNTAX_PROJECT` to this project directory, set `CHROME_PATH` to a local Chrome executable and set `SYNTAX_QA_DIR` to your chosen output directory. Run `node matrix.mjs full 393x852` (and repeat for the other two sizes), `node flows.mjs`, `node launch.mjs` or `node formats.mjs`. The checks use local Chrome and do not access personal web accounts. Compiled Android packaging and signing are separate checks.

The debug app does not link to a nonexistent Play Store listing. The rating action explains the limit and points to optional, user-reviewed email feedback instead.
