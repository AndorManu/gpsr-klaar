# GPSR Klaar: design brief (2026-12-18)

Approved by Andor's standing instruction ("go ahead, no need to ask"), not shown first.

1. **Subject.** Small bol.com partners, mostly resellers who import from suppliers outside the EU, whose items bol takes offline because manufacturer data, the EU responsible operator or Dutch safety warnings are missing. The page's one job: let them see in one minute what is missing for one product, then order a fixed-price pack (first product free).
2. **References from their world.** (a) The white compliance sticker on a product box: small print, CE mark, warning triangle, "Importeur:" block, barcode. (b) The brown shipping carton with tan tape and black stencil print that every bol seller packs all day.
3. **Palette.**
   - Carton `#B4895A` (shipping box)
   - Tape `#D9C29C` (packing tape)
   - Sticker `#FFFFFF` (compliance label)
   - Print `#151515` (label ink)
   - Shelf `#E6E8EA` (warehouse steel shelving, page ground)
   - Offline `#B3261E` (bol's offline status)
   - Warning `#F2C200` (warning triangle, used tiny)
4. **Type.** Barlow Condensed 700/800 for stencil-like headings (box print), 40 to 72px. Public Sans for body, 17px. IBM Plex Mono for the label fields, 13 to 15px. Never Inter or Arial.
5. **Signature.** A product compliance sticker that fills itself in as you answer the checker: missing fields print a red "ONTBREEKT", and a complete label gets a stamped "KLAAR".
6. **Layout.** Hero on carton brown: headline left, the sticker right, stuck on at a slight angle with tape. Checker questions sit directly under it and drive the sticker. Then what you get, prices, how it works, what we do not do, contact.

```
[carton band ---------------------------------------]
| GPSR KLAAR            |   [tape]                  |
| Je artikel offline?   |   +---------------------+ |
| check in 1 minuut     |   | STICKER: fields     | |
| [Start de check]      |   | ONTBREEKT / KLAAR   | |
[---------------------------------------------------]
[shelf: 6 questions as radio groups | sticker stays sticky on desktop]
[pack prices: 3 boxes as carton labels]
[how it works 1-2-3 (real sequence)]
[what we don't do] [contact form -> mailto]
```

Not repeated from delivered-sites: no prior site used carton/sticker palette or Barlow Condensed + Public Sans + Plex Mono.
