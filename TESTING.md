# Local test checklist

1. Run `node --check script.js` and confirm it exits successfully.
2. Start `python3 -m http.server 8000` and confirm the page, CSS and JS return HTTP 200.
3. Add an income and an expense; confirm the three summary amounts update correctly.
4. Try submitting an empty description, zero amount and future date; confirm clear validation messages.
5. Refresh the page; confirm transactions persist.
6. Edit a transaction and delete another; verify the summary updates.
7. Try the search and type filters, CSV export, dark mode, and category breakdown.
8. Try currency conversion while online; confirm a helpful fallback message when offline.
9. Resize the browser to desktop, tablet and mobile widths and check the layout and controls remain usable.
