# Lorry Receipt (LR / Consignment Note) - Codebase Archive

This directory contains the complete backup of the dual-document system (Freight Settlement Memo + Lorry Receipt) as of November 18, 2026.

### Archived Files
- `js/`: Contains `app.js` (with `generateSingleCopyLrHTML`, LR form state, LR validations, etc.), `config.js` (with `copiesLr`, `lrPrintTerms`, etc.), `storage.js` (with LR counters and storage routines), `history.js` (with document type filter), and `settings.js`.
- `css/`: Contains `print.css` (with exact `.bilty-page.lr-page` print rules) and `style.css`.
- `index.html`: Contains dual tabs ("Freight Memo" & "Lorry Receipt (LR)"), LR form fields, and preview containers.
- `history.html`: Contains Document Type filter (All, Freight Memo, Lorry Receipt) and columns.
- `settings.html`: Contains LR numbering counter and LR terms settings.

To restore LR functionality, these files can be reviewed or copied back into the root workspace.
