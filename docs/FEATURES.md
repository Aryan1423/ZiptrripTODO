# Features

Every user-facing feature is documented here. Undocumented behaviour is not
intended. Each entry lists the page, purpose, interaction, validation, loading
and error behaviour, and edge cases.

---

## Todo list page (`/index.html`)

### Quick-add a task
- **Purpose:** Create a task fast without leaving the list.
- **Interaction:** Type a title, optionally pick a priority, press **Add** (or
  Enter). Success clears the field and returns focus to it for rapid entry.
- **Validation:** Title required and non-empty after trimming; max 200 chars.
  An inline error appears and focus returns to the field when invalid.
- **Loading:** The **Add** button shows a spinner and is disabled while saving.
- **Error:** A toast announces failure; the typed values are preserved.
- **Edge cases:** Whitespace-only titles are rejected client- and server-side.

### Add with more fields
- **Purpose:** Set description, due date and tags at creation time.
- **Interaction:** Toggle **More fields** (accessible disclosure, `aria-expanded`)
  to reveal description, due date and a tag editor. Collapses after a successful add.
- **Validation:** Same title rules; tags are trimmed and de-duplicated.
- **Edge cases:** Adding a duplicate tag (case-insensitive) is ignored.

### Summary counts
- **Purpose:** At-a-glance overview: Total, Active, Completed, Overdue.
- **Interaction:** Read-only pills; **Overdue** turns red when greater than zero.
- **Loading:** Rendered once the first list response arrives.
- **Edge cases:** Overdue counts only active todos whose due date is before today.

### Search
- **Purpose:** Find tasks by text.
- **Interaction:** Type in the search box; results update as you type (title and
  description are matched, case-insensitively).
- **Loading:** Previous results stay visible during refetch (a subtle "Updating…"
  live-region message appears); no full-screen blanking.
- **Empty:** If nothing matches, a "No tasks match your filters" panel with a
  **Clear filters** action is shown.

### Filter by status
- **Purpose:** Show All / Active / Completed.
- **Interaction:** A segmented control (`radiogroup`), keyboard operable.
- **Edge cases:** Combines with search and sort.

### Sort
- **Purpose:** Order the list.
- **Interaction:** Choose Newest, Oldest (both by created date), Due date,
  Priority, or Title; a separate button toggles ascending/descending.
- **Edge cases:** Priority orders high → medium → low; todos without a due date
  sort last regardless of direction.

### Toggle complete / active
- **Purpose:** Mark a task done or not.
- **Interaction:** The row checkbox (accessible name includes the task title).
  Completed titles are struck through and muted (not colour-only).
- **Loading:** The affected row dims and its control is disabled while saving.
- **Error:** A toast announces failure; state reverts on refetch.

### Open a task (multi-page navigation)
- **Purpose:** Go to the detail page.
- **Interaction:** The title is an anchor to `/todo.html?id=<id>`; there is also
  an "Open" icon button. Both perform a **full document navigation** (no SPA routing).

### Delete a task
- **Purpose:** Remove a task.
- **Interaction:** Trash icon opens a confirmation dialog naming the task.
  Confirmation is required (destructive action).
- **Loading:** The dialog's confirm button shows a spinner; row dims.
- **Error:** A toast announces failure and the dialog stays open.

### Clear completed
- **Purpose:** Bulk-remove completed tasks.
- **Interaction:** Appears only when at least one task is completed; opens a
  confirmation dialog stating how many will be removed.
- **Loading / Error:** Button spinner; toast on success/failure with the count.

### List states
- **Initial loading:** Skeleton rows (`aria-busy` region).
- **Background refresh:** Existing data stays; "Updating…" announced politely.
- **Empty (no todos):** "No tasks yet" guidance panel.
- **Filtered empty / no search results:** "No tasks match your filters" + Clear filters.
- **API error:** "Couldn't load your tasks" panel with a **Try again** button.

---

## Todo detail page (`/todo.html?id=<uuid>`)

### Load by id from the URL
- **Purpose:** Show one task.
- **Interaction:** The id is read from the query string with `URLSearchParams`.
- **States:**
  - **Missing id:** "No task selected" panel + back link.
  - **Malformed id:** "Invalid task link" panel + back link (no network call made).
  - **Unknown id (404):** "Task not found" panel + back link.
  - **Loading:** Skeleton form.
  - **Other API error:** "Couldn't load this task" + **Try again**.

### Edit a task
- **Purpose:** Change title, description, priority, due date, tags.
- **Interaction:** A form (React Hook Form + Zod) with visible labels. **Save
  changes** persists; **Reset** reverts to the loaded values and is disabled when
  the form is unchanged.
- **Validation:** Client-side on blur and submit; server-side errors are mapped
  back onto the matching fields. Focus moves to the first invalid field.
- **Loading:** Save button spinner; success announced ("Changes saved") and the
  Updated timestamp refreshes.
- **Error:** Field errors for validation; a toast for other failures.

### Toggle status from detail
- **Purpose:** Mark complete/active without editing.
- **Interaction:** A button in the top bar ("Mark complete" / "Mark active");
  a status chip reflects the current state.

### Timestamps
- **Purpose:** Show provenance.
- **Interaction:** Created and Updated are displayed as localized date-times.

### Delete a task (danger zone)
- **Purpose:** Permanently remove the task.
- **Interaction:** A visually separated danger zone with a **Delete task** button
  that opens a confirmation dialog. On success the browser navigates back to the
  list (`/index.html`).
- **Loading / Error:** Dialog confirm spinner; toast on failure, dialog stays open.

### Back to list
- **Purpose:** Return to the list.
- **Interaction:** "← All tasks" link and back buttons perform full navigation to
  `/index.html`.

---

## Cross-cutting behaviour

- **Toasts / announcements:** Async results are announced through a polite
  `aria-live` region (also shown visually).
- **Keyboard:** All controls are reachable and operable by keyboard with a
  visible focus ring; dialogs trap focus and restore it on close (native `<dialog>`).
- **Reduced motion:** Animations/transitions are disabled when the user prefers
  reduced motion.
- **Responsive:** Layouts adapt across 375 / 768 / 1024 / 1440px (quick-add,
  toolbar, rows and detail form reflow).
