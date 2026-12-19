# Pocket Ledger — Income & Expense Tracker

A responsive browser-based personal finance tracker built with **HTML5, CSS3 and vanilla JavaScript (ES6+)**. No framework, package installation, account or build step is required.

## Open in VS Code

1. Download and extract the project folder.
2. In VS Code, select **File → Open Folder…** and choose `income-expense-tracker`.
3. Open `index.html` directly in a browser, or install the recommended **Live Server** extension and select **Go Live**.

You can also serve it locally from the project directory:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000> in your browser. Stop the server with `Ctrl+C`.

## Features

- Add, edit, and delete income and expense entries.
- Live income, expenses and balance summaries.
- Required-field, positive-amount and date validation with clear messages.
- Transaction list with category, date and distinct income/expense styling.
- Search and type filters; friendly empty and no-results states.
- Browser `localStorage` persistence. Data stays in that browser profile on that device; it is not synced to other devices.
- Responsive layout with mobile, tablet and desktop breakpoints, accessible labels, keyboard focus styles and semantic landmarks.
- Light/dark theme preference saved locally.
- Spending-by-category bar summary.
- CSV export.
- Optional USD balance conversion using the latest available rates from the public open.er-api.com API. Internet access is required for this feature; conversion is informational and not financial advice.

## Project files

```text
income-expense-tracker/
├── .gitignore
├── .vscode/
│   └── extensions.json
├── README.md
├── index.html
├── script.js
└── style.css
```

## Checks

JavaScript syntax check (Node.js):

```bash
node --check script.js
```

Quick local web-server check:

```bash
python3 -m http.server 8000
```

In another terminal, request the page and assets:

```bash
curl -I http://localhost:8000/
curl -I http://localhost:8000/style.css
curl -I http://localhost:8000/script.js
```

## GitHub

This folder is ready to initialize as a Git repository. After enabling the GitHub connector in Manus (or signing into GitHub CLI on your own computer), create a repository and run:

```bash
git init
git add .
git commit -m "Build responsive income and expense tracker"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repository>.git
git push -u origin main
```

Do not commit private credentials. Publish using GitHub Pages by selecting **Settings → Pages**, choosing **Deploy from a branch**, and selecting `main` / `/(root)`. The published URL will appear in the Pages settings.

## AI assistance disclosure

AI assistance was used to draft the initial HTML structure, styling, JavaScript implementation and this documentation. The project owner should review and understand the code, verify the behavior in their own browser, and adapt it as needed before submission or viva.
