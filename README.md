# Procedural Animated Self-Painting Floral Artwork

A responsive, production-ready React + TypeScript + Vite interactive art experience where an original floral still life organically paints itself onto textured linen canvas in sequential stages:
1. **Background Washes & Grounding Shadow (0.0s – 2.0s)**: Broad painterly wash strokes establish the warm linen atmosphere, followed by a soft contact shadow grounding the base of the vase.
2. **Handcrafted Ceramic Vase & Impressionist Motifs (2.0s – 4.5s)**: Sculpted with charcoal underdrawing contours, 3D cylindrical glaze sweeps, ivory body tones, and delicate hand-painted impressionist floral motifs (vermilion, cobalt, ochre, and sage dabs).
3. **Arching Stems & Foliage (4.5s – 6.2s)**: Flowing stems arching upward and out of the vase mouth, with lush olive, forest green, and eucalyptus foliage uncurling.
4. **Sequential Flower-by-Flower Petal Painting (6.2s – 19.2s)**: Each flower is painted one by one, petal by petal, stroke by stroke in dedicated visual chapters:
   - *Flower 1 (6.2s – 7.5s)*: Vibrant Coral-Pink Peony/Rose with golden stamen heart
   - *Flower 2 (7.5s – 8.8s)*: Deep Midnight Prussian Blue Star Blossom with radiant starry stamens
   - *Flower 3 (8.8s – 10.0s)*: Warm Cadmium Flame Orange Blossom with espresso seed center and pollen ring
   - *Flower 4 (10.0s – 11.2s)*: Radiant Golden-Yellow Marigold with dense ruffled petal layers
   - *Flower 5 (11.2s – 12.4s)*: Luminous Ivory / White Anemone with velvety midnight navy eye and gold pollen halo
   - *Flower 6 (12.4s – 13.5s)*: Cornflower Blue & Sky Azure Florets spilling gracefully past the vase shoulder
   - *Flower 7 (13.5s – 14.7s)*: Luminous Peacock Teal & Seafoam Blossom with bright chartreuse-gold stamens
   - *Flower 8 (14.7s – 15.9s)*: Vivid Magenta & Fuchsia Wild Rose with radiating filament stamens
   - *Flower 9 (15.9s – 17.0s)*: Sunlit White Chamomile / Wild Daisy with textured amber-gold pollen disk
   - *Flower 10 (17.0s – 18.1s)*: Draping Apricot & Soft Peach Blossom cascading over the left vase shoulder
   - *Flower 11 (18.1s – 19.2s)*: Royal Violet & Lavender Bellflower on the outer right flank
5. **Wildflowers & Finishing Glaze (19.2s – 21.0s)**: Branching goldenrod plumes, coral bell buds, lavender spikes, baby's breath starbursts, and a soft luminous glaze bloom.

## Key Principles

- **Zero Predefined Images**: 100% procedural digital oil painting on canvas; no static images or masks.
- **Heartfelt Bottom Dedication**: Elegant typographic presentation at the bottom ("take care of your self ishika and bahut jald milte hai") harmonizing with the linen paper aesthetic and accompanying the accessible replay control.
- **Duration**: ~21-second choreographed sequence (exceeds the 5-second minimum).
- **Accessible Replay**: Keyboard-friendly and subtle icon replay button (`RotateCcw`), plus click-to-replay on the painting frame.
- **Reduced Motion Support**: Instantly displays the complete finished painting for users with `prefers-reduced-motion: reduce`.
- **Retina Crispness**: Automatically scales canvas buffer to match the device pixel ratio.

## Project Structure

- `src/SelfPaintingReveal.tsx`: Main self-painting component managing Canvas rendering, 60fps animation loop, and replay lifecycle.
- `src/proceduralPainting.ts`: Procedural artwork brushstrokes, curves, colors, and sequential chapter rendering engine.
- `src/self-painting-reveal.css`: Component styling, museum frame, linen weave grain overlay, and replay controls.
- `src/FloralPaintingPage.tsx`: Minimalist, gallery-centered layout.
- `src/App.tsx`: App root component.

## Run Locally

```bash
npm install
npm run dev
```

## Production Build & Typecheck

```bash
npm run typecheck
npm run build
npm run preview
```
# flowers
