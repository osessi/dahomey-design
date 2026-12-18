/**
 * Cojeev UI demo kit, from Cojeev UI (https://cojeev.com/ui).
 * Copyright (c) 2026 Sanjay Kumar. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

/** Photographs of Benin for the demos (CC0, see THIRD_PARTY.md). */
const PHOTOS = [
  {
    "src": "/demo-media/benin/fort-ouidah.jpg",
    "alt": "Le fort portugais de Ouidah, ses murs rouges sous les arbres"
  },
  {
    "src": "/demo-media/benin/vodoun-ouidah.jpg",
    "alt": "Danseurs et costumes à la fête du Vodoun de Ouidah"
  },
  {
    "src": "/demo-media/benin/tete-royale.jpg",
    "alt": "Tête royale en bronze du royaume du Bénin"
  },
  {
    "src": "/demo-media/benin/place-maro.jpg",
    "alt": "La place Maro à Ouidah, son nom en mosaïque"
  },
  {
    "src": "/demo-media/benin/masque.jpg",
    "alt": "Masque yoruba en bois sculpté, Bénin"
  },
  {
    "src": "/demo-media/benin/mosquee-ouidah.jpg",
    "alt": "La mosquée de Ouidah, minaret ocre sur ciel clair"
  },
  {
    "src": "/demo-media/benin/leopard.jpg",
    "alt": "Léopard en ivoire du royaume du Bénin"
  },
  {
    "src": "/demo-media/benin/vendeur-ouidah.jpg",
    "alt": "Un vendeur de chapeaux de paille à Ouidah"
  },
  {
    "src": "/demo-media/benin/cite-ouidah.jpg",
    "alt": "L'entrée de la cité historique de Ouidah"
  }
];

export const demoPhoto = (n: number) => PHOTOS[((n % PHOTOS.length) + PHOTOS.length) % PHOTOS.length].src;
export const demoPhotoAlt = (n: number) => PHOTOS[((n % PHOTOS.length) + PHOTOS.length) % PHOTOS.length].alt;
