# Fabric & Material Rendering Reference — for anime/manhwa illustration

Purpose: improve consistency of cloth rendering in generated art (P1+). This is a general
fashion-illustration / material-rendering reference. It covers how fabrics read on a body
in non-explicit illustration: opacity, weave, sheen, stretch, folds. It does not cover
explicit content and must not be used to push prompts past Section 1 limits.

## 1. Core variables (name them in prompts)
- Opacity / coverage: opaque → semi-sheer → sheer. State it explicitly ("opaque cotton hoodie",
  "semi-sheer mesh overlay", "opaque thigh-highs").
- Weave/knit: plain weave (flat, crisp folds), knit (soft, stretch, ribbed cuffs), mesh/net
  (regular grid holes, see-through grid), lace (patterned holes + thread), denim (twill lines).
- Weight & drape: light (flows, small folds) vs heavy (large folds, holds shape).
- Sheen: matte (cotton, knit) vs satin (smooth highlight band) vs glossy (vinyl, wet-look).
- Stretch: where fabric pulls, folds radiate from stress points; ribbing/elastic at edges.

## 2. How semi-sheer / mesh reads (non-explicit illustration)
- Grid first: mesh/net shows a regular hole pattern; skin tone shows through holes, not as
  uniform transparency. Draw the grid lines, then tint the cells.
- Layering: sheer over opaque underlayer reads as patterned tint, not nudity. Keep underlayer
  opaque in all our assets (Section 1).
- Edge logic: hems, seams, elastic bands are opaque and anchor the sheer panel.
- Light: sheer areas get softer shadows and rim light; opaque areas get harder cel shadows.
- Prompt wording that works: "semi-sheer mesh sleeves over opaque lining, visible net grid,
  soft cel shading, fully covered, non-explicit".

## 3. Stockings / hosiery (fashion illustration)
- Denier scale: 15D = very sheer (skin tone visible, fine sheen), 40D = semi-opaque,
  80D+ = opaque. Name the denier in the prompt for consistency.
- Sheen band: a vertical highlight along the shin/calf; matte vs glossy finish.
- Seams: back seam line, reinforced toe/heel, garter band — all opaque details.
- Wrinkle logic: slight bunching at ankle/knee where fabric stretches; smooth over shin.
- Prompt wording: "opaque black thigh-high stockings, 80 denier, matte, reinforced toe,
  fully covering legs, fashion illustration".

## 4. Transparency & layering order (for the pipeline)
1. Skin base (flat tone) → 2. sheer layer (grid + tint, multiply blend) → 3. opaque details
   (seams, bands) → 4. shadows (soft, under folds) → 5. highlights (sheen band, rim).
- Keep alpha in generated PNGs clean: no halos around cutouts (Technical Artist check).

## 5. What to avoid in prompts
- Vague words ("transparent", "sexy fabric") — replace with the variables above.
- Any wording that implies nudity/explicitness — refused by policy and by Section 1.
  Soften to opaque/semi-sheer-over-lining and log refusals in the manifest.

## 6. Quick prompt fragments (copy-paste)
- "opaque oversized hoodie, soft knit texture, ribbed cuffs, matte"
- "semi-sheer mesh overlay with visible net grid over opaque lining"
- "opaque thigh-high stockings, matte, reinforced toe and heel"
- "satin skirt, smooth highlight band, crisp folds"
- "cotton shorts, plain weave, soft shadows, fully covered"
