# Plannify (structured version, no server, no Python)

Same technology as the original: **plain HTML + CSS + vanilla JavaScript**. No build step, no installs,
no internet, no AI. The single page was split into folders, and data now lives in CSV files.

## Run it
Double-click **index.html**. That's it (Chrome, Edge, Firefox, Safari).

## Folder structure
```
plannify-web/
├── index.html              Page markup only
├── css/style.css           Styles (unchanged from the original)
├── data/                   CSV files
│   ├── tasks.csv           id,title,subject,category,source,due,effort,hours,style,created
│   ├── sessions.csv        id,task_id,date,mins,done        (several sessions per task)
│   ├── activity.csv        date,minutes                     (study streak)
│   ├── categories.csv      name,base_hours                  (dropdown + default hours)
│   ├── sources.csv         name                             (dropdown)
│   └── quotes.csv          text                             (Daily boost)
└── js/
    ├── utils.js            Small helpers (dates, progress %, status)
    ├── csv.js              CSV parser / writer / download
    ├── planner.js          Study-session planning logic
    ├── store.js            Data layer: localStorage + CSV load / import / export
    ├── components/
    │   ├── form.js         New-deadline form + dropdowns
    │   ├── dashboard.js    Stats, overall progress, workload chart, deadline list
    │   ├── tasks.js        Task cards: tick / plan / hours / style / delete
    │   ├── calendar.js     Month calendar
    │   ├── timer.js        Focus timer
    │   └── widgets.js      Streak + daily quote
    └── app.js              Starts everything, header buttons
```
Scripts are normal `<script>` tags (not ES modules) on purpose: modules are blocked when a page is opened from disk.

## How data works
* **Working copy:** your tasks are kept in the browser (`localStorage`), exactly like the original, so changes are saved instantly.
* **Load sample data:** reads the CSVs in `data/`.
  * If the page is opened by double-click, browsers refuse to let a page read neighbouring files. The app then opens a file picker:
    select the CSV files inside the `data` folder (select all six at once with Ctrl/Cmd+A).
  * If the page is served over http (VS Code Live Server, `npx serve`, any static host) it loads them automatically.
* **Sample dates auto-shift** so the sample always looks current (it contains an overdue task, a completed one, a 5-day streak).
* **Export CSV:** downloads `tasks.csv`, `sessions.csv`, `activity.csv`. Your browser may ask once to "allow multiple downloads".
* **Import CSV:** pick those files back (or your own edited ones). Files are recognised by their header row, not their name.
* `categories.csv`, `sources.csv`, `quotes.csv` are settings: edit them in Excel/Notepad, then click **Import CSV** and select them.
  (When opened over http they are read automatically at startup; otherwise built-in defaults are used.)

## Editing CSVs by hand
* Keep the header row. Dates: `due` / `created` = `YYYY-MM-DDTHH:MM` (local time); session `date` = `YYYY-MM-DD`; `done` = `1` or `0`.
* `task_id` in sessions.csv must match an `id` in tasks.csv. `style` is `25/5`, `50/10` or `90/15`.

## Notes
* The Google Fonts link from the original is kept; offline the browser just uses default fonts.
* Data is per browser. Use Export CSV to back up or move to another computer.
