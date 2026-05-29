# Hotel Store - Inventory Management

A simple, beautiful, browser-based inventory tracker for **STAREEF HOSPITALITY PVT LTD - CLARKS INN SUITES**, inspired by your existing Excel format. No installation required - just open `index.html` in any browser.

## ✨ Features

- **Multi-category tabs** (Pulses, Flour, Beverages, Spices, etc.) - same as Excel
- **Auto Stock Alerts** - when Closing Stock < Minimum Stock, item is flagged "Low Stock"
- **Auto Expiry Alerts**
  - Expired (red)
  - Expiring Soon (next 30 days, yellow)
  - Fresh (green)
- **Auto NEW ORDER** quantity calculation (Min - Closing)
- **Match / Mismatch Check** - compares Real Stock vs Closing Stock
- **Live Dashboard** with counts: Total / Low / Expiring / Expired / Mismatch
- **Search** by product name + filters by alert type
- **Add / Edit / Delete** items with a clean form
- **Add new categories** any time
- **Auto-save** to your browser (LocalStorage) - data stays when you reopen
- **Export to CSV** for Excel reports
- **Print friendly** layout
- **Mobile / Tablet** responsive

## How to use

1. Open `index.html` in Chrome/Edge/Firefox.
2. Click **+ Add Item** to add products. Fill UOM (kg, pkts, ltr...), opening/closing/min stock, and expiry date.
3. As stock and expiry change, the alerts update automatically.
4. Use **Export CSV** for backup or to share reports.
5. Use **Print** to take a paper copy.
6. **Reset** restores the sample data (only if you want a fresh start).

## Daily workflow suggestion

1. Morning: open the app, your last saved data is already there.
2. Update **Closing Stock** as items get used.
3. Enter **Real Stock** during physical count - any **Mismatch** is highlighted.
4. Order anything in the **NEW ORDER** column.
5. Print or export at end of day.

## Data storage

All data is saved in your browser's LocalStorage under the key `hotelStoreData`. To move data between devices use **Export CSV** (and re-enter on the other device) or host the app and add a backend later.

## Files

| File         | Purpose                                  |
|--------------|------------------------------------------|
| `index.html` | Markup / layout                          |
| `style.css`  | Styling, colors, print rules             |
| `app.js`     | All logic - alerts, storage, CRUD, CSV   |
