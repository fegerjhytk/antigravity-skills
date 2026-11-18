**Use effects to suggest light, depth, and material. Keep typography and important edges sharp.** An editable Illustrator effect can still generate raster pixels: Drop Shadow, Feather, Inner/Outer Glow, Gaussian Blur, and SVG filters are not vector-only treatments. [Adobe’s effects guide](https://helpx.adobe.com/illustrator/using/effects.html)

For your waterfront ad, I would use **one softly elevated information panel, a crisp CTA, and no headline glow.**

1. **Build restrained appearances**

   These are starting values for a **1080-point artboard exported at 1080 pixels**:

   | Treatment | Recommended starting point |
   |---|---|
   | Panel shadow | Multiply; dark desaturated teal; 10–15% opacity; X: 0 pt; Y: 6 pt; blur: 12–18 pt |
   | Frosted glass | Aligned duplicate of the underlying photo, blurred 10–16 pt and clipped to the panel; translucent ivory overlay; subtle white border |
   | Inner glow | Optional white Screen glow at 5–8%, confined to a material edge |
   | Outer glow | Usually omit; reserve for a motivated light source |
   | Feather | Use on atmospheric overlays, keeping text, buttons, and panel boundaries crisp |
   | Transform | Use live Transform for editable repetition or offsets; avoid repeated copies merely to simulate a shadow |

   **Frosted glass needs background detail to blur.** Blurring a translucent rectangle only softens that rectangle. Duplicate the background in exact alignment, blur the duplicate, then clip the result to the panel. Keep sufficient image coverage beyond the clipping boundary to prevent edge artifacts.

   In **Window → Appearance**, target the intended fill, path, or group deliberately. Keep the panel separate from text so a panel-level blur never reaches the copy. Preserve the editable master without expanding its appearance.

2. **Automate complete Graphic Styles**

   Create the appearance once in Illustrator, save it as **`LUX_PANEL_SOFT`**, and retain it in your `.ait` template.

   The documented scripting API supports applying and merging existing styles; it does **not** provide direct creation of new Graphic Styles. `applyTo()` applies the complete appearance, while `mergeTo()` combines it with the existing appearance. Use `applyTo()` for repeatable styling, remembering that it also replaces fills and strokes. [Illustrator scripting reference](https://ai-scripting.docsforadobe.dev/jsobjref/GraphicStyle/)

   **Exact solution:** [Download luxury-effects.jsx](/Users/admin/Documents/Codex/2026-11-07/what-is-your-design-philosophy-on/outputs/luxury-effects.jsx).

   Setup:

   - Create `LUX_PANEL_SOFT` in the active document using the shadow recipe above.
   - Select the panel’s closed path, keeping text outside the selection.
   - Set DRES to at least 150 ppi.
   - Run **File → Scripts → Other Script** and select the JSX.

   Its central operation is:

   ```javascript
   var doc = app.activeDocument;
   var style = doc.graphicStyles.getByName("LUX_PANEL_SOFT");

   // target is the selected panel path, not its text group.
   style.applyTo(target);
   ```

   The downloadable script adds selection validation, missing-style handling, a DRES check, and one explicit redraw after processing.

   **About the other routes:**

   - **`app.executeMenuCommand(...)`:** useful for verified menu commands, but it is not a parameterized effects API. Commands may open dialogs, depend on selection, or differ across versions. Avoid guessing command strings for unattended production.
   - **`applyEffect(xml)`:** commonly used with internal LiveEffect XML, but effect names and parameter dictionaries need validation against the target Illustrator build. Saved styles avoid that dependency.
   - **SVG filters:** useful for SVG deliverables, but importing a filter does not guarantee an equivalent native Illustrator appearance or backdrop blur. Adobe explicitly describes their artboard preview as rasterized. [Adobe’s SVG filter workflow](https://helpx.adobe.com/africa/illustrator/desktop/special-effects-styles/apply-filter-effects/apply-svg-filter-effects.html)

3. **Control resolution and rendering cost**

   - **Draft:** 72 ppi when speed matters.
   - **Digital finishing:** start at 150 ppi; inspect the exported 1080×1080 image.
   - **Print or demanding finishing:** typically 300 ppi, checked at intended output size.
   - Enable anti-aliasing and transparent effect backgrounds. Increase effect padding if shadows or blurs are clipped. The scripting reference exposes these settings and defines padding in points. [Raster-effect options](https://ai-scripting.docsforadobe.dev/jsobjref/RasterEffectOptions/)
   - Doubling resolution produces roughly **four times as many effect pixels**, before other rendering costs.
   - Limit oversized blur regions, nested glows, and effects repeated across every amenity icon. Reuse one panel treatment.
   - **DRES does not determine export dimensions.** Export a 1080×1080-point artboard at 100% PNG scale for 1080×1080 pixels; raising DRES cannot restore detail missing from the hero photograph.

The scripting reference marks `Document.rasterEffectSettings` as read-only, so this patch reads it and directs changes through Illustrator’s DRES dialog. It does not assume writable settings across builds. [Document reference](https://ai-scripting.docsforadobe.dev/jsobjref/Document/#documentrastereffectsettings)

**Validation:** the JSX has been written but has not been executed in Illustrator in this workspace.