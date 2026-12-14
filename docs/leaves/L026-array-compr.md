# L026-array-compr

Array comprehensions `[t | body]`: the collections leaf reads the first element and hands a `|` after it
here, and what follows is a body read up to the closing `]`, which a body must fill. The head term may hold
`&` and the arithmetic operators; the `|` that opens the body is the first one after it.

The comprehension is a closure. Its body runs under the variables bound around it, each way the body holds
gives the head term's values in that way's order, duplicates kept, and no binding made inside leaks out: a
local declared by `:=` or `some` in the body is the comprehension's own, while a variable bound around it
stands as a filter the body must meet. A body that never holds, or a head term undefined in a way the body
holds, contributes nothing, so the comprehension itself is always the one array it collects.
