// Wardrobe. Each look is a portrait plus a permanent tip bonus once unlocked.
// Unlocks: stage, heat reached, or prestige stars. Equipping is free.

export interface Outfit {
  id: string;
  name: string;
  blurb: string;
  art: string;
  bonus: number;
  unlock: { stage?: number; heat?: number; stars?: number };
}

export const OUTFITS: Outfit[] = [
  {
    id: 'hoodie',
    name: 'Hoodie & Headset',
    blurb: 'The first-night fit. One shoulder already gone.',
    art: 'art/nyxie_s1.png',
    bonus: 1.0,
    unlock: {},
  },
  {
    id: 'crop',
    name: 'Crop & Shorts',
    blurb: 'Nothing hidden, nothing explicit. The lean is the product.',
    art: 'art/nyxie_s2.png',
    bonus: 1.10,
    unlock: { stage: 2 },
  },
  {
    id: 'lace',
    name: 'Black Lace',
    blurb: 'Thin as a held breath. The robe keeps sliding off.',
    art: 'art/nyxie_s3.png',
    bonus: 1.20,
    unlock: { stage: 3 },
  },
  {
    id: 'shirt',
    name: 'Post-Shower Shirt',
    blurb: 'One button. Bare legs. She knows what the shirt is doing.',
    art: 'art/nyxie_shirt.png',
    bonus: 1.30,
    unlock: { heat: 40 },
  },
  {
    id: 'backless',
    name: 'Backless Satin',
    blurb: 'Filmed from behind, looking over her shoulder. Chat cannot cope.',
    art: 'art/nyxie_back.png',
    bonus: 1.40,
    unlock: { heat: 55 },
  },
  {
    id: 'bath',
    name: 'Bath, Candles, Cam',
    blurb: 'Foam to the collarbones and one knee out of the water.',
    art: 'art/nyxie_bath.png',
    bonus: 1.50,
    unlock: { heat: 70 },
  },
  {
    id: 'sheets',
    name: 'Sheets, 3 A.M.',
    blurb: 'White sheet, bare shoulders, hand out toward the lens.',
    art: 'art/nyxie_s4.png',
    bonus: 1.65,
    unlock: { stage: 4 },
  },
  {
    id: 'afterglow',
    name: 'Afterglow Robe',
    blurb: 'Hair ruined, robe open, cam still on. The signature look.',
    art: 'art/nyxie_s5.png',
    bonus: 1.85,
    unlock: { stage: 5 },
  },
  {
    id: 'starlet',
    name: 'Starlet',
    blurb: 'Rebrand money on the walls. She films the room, not the setup.',
    art: 'art/nyxie_s5.png',
    bonus: 2.1,
    unlock: { stars: 3 },
  },
];

export const OUTFIT_BY_ID: Record<string, Outfit> = Object.fromEntries(OUTFITS.map((o) => [o.id, o]));
