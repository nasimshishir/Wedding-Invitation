# Sample 6 — The Royal Parchment

Independent invitation for Mahadi Hasan Chowdhury and Fahmida Islam. Family,
reception date, programme, venue, dress code, parking and contact details are
carried over from the user-supplied invitation used in Sample 5.

celebration.png, portrait.png and hands.png were created with the built-in
image generation tool from the corresponding user-supplied Sample 5 photos.
Prompt for each: preserve the couple's likeness, pose, clothing and anatomy;
transform the photo into delicate antique sepia pen-and-ink and graphite
illustration on warm ivory paper, cross-hatching, sparse fading backgrounds,
soft edges, no text or frame. These are illustrated interpretations.

parchment.png and wax-seal.png are copies of the generated Sample 5 assets.
The rolled paper, ribbon and unrolling are CSS and Framer Motion, with the
same parchment retained throughout. Reduced-motion visitors open instantly.

Fonts: Caveat and Great Vibes, downloaded from Google Fonts for local serving.
Music: user-supplied Thousand Years.MP3, referenced through the existing
InvitationSong component without changing Sample 5 or the shared component.

Text reveals use word masks, preserving whole Arabic shaping and semantic text.
Portraits use SVG pencil-sweep masks over the generated illustrations, with a
final fill to leave every detail visible. These simulate drawing, rather than
reconstructing individual pencil strokes. Both trigger once on entering view
after unsealing, and are immediate when reduced motion is enabled.
The faint marginalia and timeline illustrations are original code-native SVG.

Photographic material update from the user-supplied reference
Rolled_parchment_with_wax_seal_68e7b6ec.jpg, using built-in image generation:
- realistic-roller.png: isolate/recreate one crumpled antique paper cylinder on
  a dark walnut spindle, torn paper ends, no ribbon/seal/table, transparency.
- realistic-parchment.png: flat photographic paper fibers and faint creases
  matching that roll, pale readable center, no objects or text.
- realistic-seal.png: crimson wax seal with crowned heraldic shield, isolated.
- satin-ribbon.png: burgundy woven satin crossing and hanging tails, isolated.
The repeating deckled-edge-mask.svg provides uneven sides on the actual opened
paper. Photographic roller layers follow the same animated paper edge value
in both directions; existing text, portrait and music behavior is preserved.


## Second portrait replacement — 14 December 2026
- Output: `portrait-embrace.png`, generated with the built-in image generation tool.
- Edit target: user-supplied `/Users/nasimshishir/Downloads/IMG_7609.JPEG`. Style reference: existing `portrait.png`. The original photo and former drawing are preserved.
- Final prompt: Use case: style-transfer. Image 1 is the edit target wedding photo; Image 2 is style reference only. Convert Image 1 to a delicate antique sepia pencil and brown ink drawing on pale cream parchment, matching Image 2's fine crosshatching, restrained shading and faded vignette edges. Preserve the actual couple, their back-facing embrace, clothing embroidery, proportions, and the tree setting from Image 1. Do NOT use the pose or people composition from Image 2. Reframe to a portrait illustration with the couple filling the lower two-thirds, reducing excess empty sky but retaining the graceful framing branches. Show both full figures and their feet, natural anatomy. Soft fading outer margins into warm pale cream paper, no rectangular photo border, no text, no watermark. Clear detailed drawing of the embracing couple, lighter background trees. This replaces the second drawing on a royal parchment wedding invitation.
