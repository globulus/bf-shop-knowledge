# C-3: bad input gets a clear answer

`calculate` never throws on input; it returns `{ ok: false, reason, min, max }`
with reason `empty`, `notANumber`, `notWhole`, `tooSmall` or `tooLarge`.
Limits (assumed, question 2): 50–1500 ml whole numbers; 1–4 shots.

Unit tests cover 0, -5, "-5", "", "   ", "abc", "12abc", "1e3", NaN,
Infinity, 5000, 49, 1501, "250.5" for pour-over, and the same kinds for
French press and espresso; plus a sweep showing no accepted amount gives
NaN or Infinity. Component tests type 0, -5, abc, empty, 5000, 250.5 and a
paste; each shows a message and none shows "Coffee", "Water", "NaN" or
"Infinity".

## Seen on the page (`node scripts/smoke.mjs`)

| Method | Input | Shown |
|---|---|---|
| Pour-over | `0` | Type at least 50 ml. |
| Pour-over | `-5` | Type at least 50 ml. |
| Pour-over | `abc` | Type a number, digits only. |
| Pour-over | (empty) | Type an amount. |
| Pour-over | `5000` | Type at most 1500 ml. |
| Pour-over | `250.5` | Type a whole number, without decimals. |
| Pour-over | `two hundred ml` | Type a number, digits only. |
| Pour-over | `1e3` | Type a number, digits only. |
| Espresso | `0` | Type at least 1 shot. |
| Espresso | `5` | Type at most 4 shots. |
| Espresso | `1.5` | Type a whole number, without decimals. |

Console errors captured during the whole run: none.

Decision: the input is `type="text"` with `inputMode="numeric"`, not
`type="number"`, so typed or pasted text reaches the check and gets a message
(a number input in a browser reports such text as empty).
