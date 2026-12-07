# Sample 5 photo depth verification

The existing celebration photo now uses a raised photo plane, soft depth shadow,
pointer tilt and scroll-linked perspective. No image retouching or face changes.
Checked native 404 × 828 layout and desktop 1280 × 900. No horizontal overflow.
Observed transform matrix changes while scrolling and moving the pointer to the
upper-right photo region. Screenshot: desktop.jpg. Viewport reset afterward.
Reduced motion disables rotation/parallax in code and removes the backing layer.
TypeScript, regression suite and production build passed.
