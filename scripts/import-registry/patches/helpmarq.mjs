// Hand fixes to Helpmarq (ns-ui) files and demos, kept across re-imports (see import.mjs).
// Contact-sheet frames: Dahomey's demo media (CC0 photographs, renders of its 3D objects). See THIRD_PARTY.md.
const FRAMES = ["photos/ganvie-maison", "photos/kente-tafi", "produits/djembe", "photos/ouidah-fresque", "photos/ganvie-pirogue", "produits/kora", "photos/cotonou-plage", "photos/kente-variete", "produits/mask", "photos/ganvie-restaurant", "photos/cotonou-fleurs", "produits/calabash", "photos/ouidah-tata", "photos/kente-metier", "produits/stool", "photos/ganvie-mangrove", "photos/pervenche", "produits/jar", "photos/ganvie-lac", "photos/kente-bandes", "produits/cowrie"];

export default {
  demos: {
    "image-crop-mat": [["        <MatCrop />", '        <MatCrop src="/demo-media/photos/ganvie-maison.webp" />']],
    "fiche-step-repeat": [
      [
        "<FicheStepRepeat reductionRatio={24} />",
        `<FicheStepRepeat reductionRatio={24} images={${JSON.stringify(FRAMES.map((f) => ({ src: `/demo-media/${f}.webp`, alt: "" })))}} />`,
      ],
    ],
  },
  files: {
    // The crop works on a picture of your own: `src` (the drawn placeholder stays the default).
    "image-crop-mat.tsx": [
      ["  /** extra classes merged onto the rendered root element */\n  className?: string;\n}", "  /** extra classes merged onto the rendered root element */\n  className?: string;\n  /** the picture to crop; a drawn placeholder when omitted */\n  src?: string;\n}"],
      ['export function MatCrop({ onChange, className = "" }: MatCropProps) {', 'export function MatCrop({ onChange, className = "", src = PHOTO_SRC }: MatCropProps) {'],
      ['<img src={PHOTO_SRC} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full" />', '<img src={src} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover" />'],
    ],
    // The outline is drawn in the card's own pixels: measure its layout box, not its on-screen
    // box, or any scaled parent (a zoomed preview, a transformed dialog) shrinks the seal off the rows.
    "file-upload-seal.tsx": [["      const rect = wrap.getBoundingClientRect();\n      wRef.current = rect.width;\n      hRef.current = rect.height;", "      wRef.current = wrap.offsetWidth;\n      hRef.current = wrap.offsetHeight;"]],
  },
};
