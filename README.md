# Station Ordering & Disorder Analysis

A client-side web tool that analyzes two-letter station IDs by computing numeric signal values, measuring sequence disorder, and resolving dependency activation order.

## How to Use

Open `index.html` in any modern browser. No build step, server, or dependencies required.

### Level 1 — Recovery Console
1. Enter two-letter station IDs separated by commas, spaces, or new lines.
2. Click **Run Recovery** to compute signal values and restore ascending order.
3. View inversion count, min/max signals, and compare original vs. recovered order.

### Level 2 — Dependency Resolution
- The dependency matrix shows which stations must activate before others.
- **Click matrix cells** to toggle dependencies (0 = no dependency, 1 = dependency).
- The topological order updates in real time as you edit the matrix.

## Files

| File       | Purpose                              |
|------------|--------------------------------------|
| index.html | Page structure                       |
| styles.css | All styling                          |
| app.js     | Core logic and DOM interaction       |

## Testing

```bash
node tests/test.js
```

## License

MIT
