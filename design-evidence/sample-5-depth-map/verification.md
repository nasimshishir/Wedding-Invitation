# Sample 5 — supplied depth-map reprojection

final result: passed

Scope: the first couple photo between family names and Reception Venue only.
The user supplied a 4096×2731 grayscale depth map. The local depth texture is
resized to the same 1800×1200 dimensions as the photograph. The map is data,
not a replacement visible image. No names or family text were changed.

The previous rotating card is removed. WebGL reprojects pixels using near/far
values, with a stationary image frame. Foreground and architecture move
differently. Front-to-back intersection and refinement reduce layering strips.
Single-image reprojection cannot reveal genuine unseen background; bounded
view movement reduces the resulting silhouette stretching.

## Browser evidence

Inspected native desktop, explicit 1280×1200, and 390×844 CSS viewports.
Confirmed `data-spatial-renderer=depth-map`, stationary `transform:none`,
no overflow, and no captured WebGL console warnings/errors. Phone-size rendering
was also active. Actual physical sensor use remains untested.

Opposite-pointer captures are `full-left.jpg` and `full-right.jpg`. Identical
photo crops x=128, y=1806, width=1024, height=576 are `view-left.png` and
`view-right.png`. Combined equal-size visual comparison: `comparison.jpg`.
Phone evidence: `mobile-final.jpg`. Source photo: public/sample-5/celebration.webp.
Depth texture: public/sample-5/celebration-depth.png.

Block matching of the final captures measured torso movement -23px, veil -20px,
distant column +4px, left architecture -3px; see measured-movement.txt. These
measurements distinguish per-depth displacement from whole-photo translation.

Initial strength showed more arm-edge stretching. Reduced horizontal/vertical
view excursion to .022/.016 UV units. Reopened the page and recaptured both
angles; final comparison retains subject detail with the intended separate
movement. It remains a bounded 2.5D effect, not a reconstructed 3D model.

TypeScript, existing regression suite and optimized production build passed.
