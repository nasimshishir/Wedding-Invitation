# Sample 5 — phone-responsive scenes

All photos (hero flowers, main couple, portrait, gallery, hands and expanded
viewer) now share smoothed motion values. Flower backgrounds move in the
opposite direction, and photographs have individual depth offsets. No faces
or source photographs were regenerated or retouched.

Browser: inspected desktop 1280 × 720 and 390 × 844 phone layout. No overflow,
broken images or captured console errors. Pointer input produced different
translation values on foreground images and opposite values on flower
backgrounds; transformed planes were present across all source photographs.
Gallery open/close remained functional. Evidence: gallery-mobile.jpg. Viewport
restored. Physical phone sensors and permission prompts were not exercised.

Unit regression tests passed for calibration, recentering, 90-degree screen
rotation, angle wrapping, movement bounds, granted/denied/blocked permissions,
missing APIs and insecure contexts. TypeScript and production build passed.
The permission API was checked against MDN:
https://developer.mozilla.org/en-US/docs/Web/API/DeviceOrientationEvent/requestPermission_static

Physical device validation remains a limitation, not a claimed completed test.
