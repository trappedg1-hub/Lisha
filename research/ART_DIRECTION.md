# Art direction (dj, live)

- **POV = we are the viewer**, the camera is her stream webcam / the edge of her monitor.
- She sits in the swivel chair and **her whole body is in frame** (no chest-up crops as the default).
- She is **from the CIS, a dorm room (общага)**: cheap shelving, bare walls, student desk,
  bed with a plain blanket, window with panel blocks and bare trees.
- **NO skyscrapers, NO city skyline bokeh.** Every previous frame with towers is off-brief
  (b02, b04, b08, c03, c04, d01, d02, e05 -> environment must be replaced).
- Register: premium semi-real 2.5D manhwa, blue hour + amber desk lamp, microphone on the left.

## Camera logic (dj, refined)
- **POV from behind the desk** where the monitor stands: typical streamer setup. Foreground may
  carry the desk edge, the back of the monitor, the mic boom on the left.
- **Heroine is fully visible in the swivel chair** - head to knees/feet, not a chest-up crop.
- **Canon face + style + maturity = the frame dj selected: `f01`** ->
  `research/bases/f01_CANON_CHARACTER.png`. All new frames must reference it.

## ROOM LOCK (dj)
The dorm must be **identical in every frame** - same props in same places - so the cutscene reads
as one room, not a random background per pose. Reuse `ENV_BLOCK` verbatim, never paraphrase it.

ENV_BLOCK (locked, byte-identical):
"Room: a small tidy student dorm room, off-white plaster wall, one retro film poster pinned on the
left wall, a white wall shelf above it with paperback books, a potted plant and two glass jars, a
narrow single bed with a grey blanket against the right wall, a tall window behind her with thin
white curtains, bare birch branches and grey panel apartment blocks outside, deep blue evening
light, a warm amber desk lamp on the left, a black microphone on a boom arm at the upper left, the
dark back of a monitor in the lower-left foreground, light wood desk edge across the bottom of the
frame."

Canon pose + camera: `assets/g01.png` (selected), chest-up variant `assets/g02.png`.

## ROOM_ANCHOR selected: assets/h02.png -> research/bases/h02_ROOM_ANCHOR.png
Layout to repeat in every cut (mirror-locked):
 left wall = retro poster + white shelf (paperbacks, trailing plant, two glass jars),
 amber dome lamp on the desk, black mic on boom arm upper-left, no monitor in frame (camera = webcam above it),
 light wood desk edge across the bottom,
 right = narrow bed with grey blanket, tall window behind with thin white curtains,
 birch branches + grey panel block outside, deep blue evening.
Every future frame uses images=[h02_ROOM_ANCHOR, f01_CANON_CHARACTER] + ENV_BLOCK verbatim.

## Camera fix (dj, live)
The monitor back must NOT sit in the foreground: it pushes the viewer out of the stream POV.
Camera = the webcam on top of the monitor, so the screen is behind the lens. Keep only the desk
edge, the mic boom and the lamp as foreground/mid anchors.

## Desk props (dj)
Realistic stream frame: a low-profile keyboard and a mouse live on the desk, pushed to the very
bottom edge of the frame, cut off by it, softly out of focus, occupying only the bottom fifth.
They must never cover her body - silhouette stays clean from head to knees.
DESK_PROPS = "a dark low-profile keyboard and a mouse at the very bottom edge of the frame,
partially cropped by the frame, slightly out of focus, in front of nothing but the desk surface"

## PROP_LOCK (measured on h02/h06/h08, verified in s07)
Verbatim clause for every future frame:
"the light wood desk edge crosses the bottom of the frame, a dark low-profile keyboard sits in the
bottom-left corner angled slightly, a black mouse lies to its right at the bottom-center edge, both
cropped by the frame and softly out of focus; the webcam is fixed on top of the monitor, no monitor
in frame, wide framing showing her whole body and the base of the chair"
Camera distance must not creep closer - full body + chair base stay visible.

## What dj actually rewards (from selections)
- APPROVED: s01,s02,s03,s04,h02,h03,h06,h07,h08, **s10 (legs stretched to the lens)**.
- REJECTED: s11 (kneeling, hoodie loose), s12 (a near-copy of s07).
- Reading: he picks **leg-toward-camera geometry and new silhouettes**, and rejects pose repeats.
  Every next beat must change the geometry, not the mood.

## Acceptance rule (dj)
A frame counts only if dj picks it in a two-option battle. **Auto-saved single generations are not
accepted** unless he says otherwise. offer_options stays on for every pose; the 3-battles-per-turn
cap means day 1 is finished across several turns.

## Filter behaviour on apex beats
Long negation lists ("no shorts, no panty edge, nothing under it") get the whole battle blocked.
Heat that passes: pose geometry (legs open toward lens, hem dragged up, head back, flush), stated
positively. Costume fidelity comes from referencing the accepted hoodie frames, not from prohibitions.

## Age line (fixed, not negotiable)
Valeria is 21 - a young adult woman. dj wants "girl, not milf" energy: delivered through fresh-faced
makeup, high ponytail, youthful styling and embarrassed body language. Never through teen coding:
no school uniform, no childlike proportions or face. This is a hard stop, stated once, then not
reargued.
