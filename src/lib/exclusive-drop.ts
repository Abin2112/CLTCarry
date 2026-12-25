const photos = {
  silver: {
    10: ['v1797426464/Sculpted_Silver_Case_on_Red_Reflection.png', 'v1797426463/Sculpted_Silver_Case_and_C_lt._Vial.png'],
    5: ['v1797427038/Sculpted_Silver_Case_on_Crimson_Reflection.png', 'v1797427038/CLT_silver_open_case_decant.png'],
  },
  'ferrous-green': {
    10: ['v1797426774/Teal_Amoeba-Patterned_Case_in_Red_Glow.png', 'v1797426773/Luxury_Green_Atomizer_Set_on_Red_Gradient.png'],
    5: ['v1797427164/CLT_green_front.png', 'v1797427163/CLT_green_case_decant_final.png'],
  },
  'charcoal-black': {
    10: ['v1797426912/Matte_Black_Wavy_Case_in_Red_Glow.png', 'v1797426911/Luxury_Black_Atomizer_with_Red_Glow.png'],
    5: ['v1797427270/a_high_end_product_studio_shot_a_centered_uprigh.png', 'v1797427268/CLT_case_decant_red_reflection.png'],
  },
} as const;

// Detail photos follow the supplied order. Listing cards retain their two previews.
const frames = {
  silver: {
    5: [photos.silver[5][0],
      'v1797794981/CLT_silver_45deg_download.png',
      'v1797794981/CLT_silver_case_open_three_decants_no_top_notch.png',
      photos.silver[5][1],
      'v1797794975/WhatsApp_Image_2026-12-12_at_19.58.54.jpg'],
    10: [...photos.silver[10], 'v1797795399/Luxury_Perfume_Case_and_Travel_Vial.png']
  },
  'ferrous-green': {
    5: [photos['ferrous-green'][5][0],
      'v1797794767/CLT_green_45deg.png',
      'v1797794766/CLT_green_open_refined.png',
      photos['ferrous-green'][5][1],
      'v1797794767/CLT_green_case.png'],
    10: [...photos['ferrous-green'][10], 'v1797795266/Emerald_Atomizer_with_Red_Reflection.png']
  },
  'charcoal-black': {
    5: [photos['charcoal-black'][5][0],
      'v1797794299/CLT_reflective_product_shot.png',
      'v1797794300/CLT_open_case_red_studio.png',
      photos['charcoal-black'][5][1],
      'v1797794299/Black_Textured_Case_on_Crimson_Glow.png'],
    10: [...photos['charcoal-black'][10], 'v1797795155/Luxury_C_lt_Atomizer_Case_on_Reflective_Red_Studio_Floor.png']
  }
};
export const authenticityUrl='https://drive.google.com/drive/folders/1z1znO5OWrOVB1F0pTLLImI3gOWfpfkRt';
export const caseStory:Record<string,string>={};

// Shared storefront variants.
const colours = [
  {colourName:'Green',slug:'ferrous-green',tone:'forest',color:'#30483b',accent:'#78947a'},
  {colourName:'Black',slug:'charcoal-black',tone:'noir',color:'#242322',accent:'#77736c'},
  {colourName:'Silver',slug:'silver',tone:'silver',color:'#a5a7a5',accent:'#e2e3df'},
] as const;
export const exclusiveDrop = ([10,5] as const).flatMap(volumeMl => [...colours].sort((a,b)=>Number(b.slug==="silver")-Number(a.slug==="silver")).map(colour => ({
  ...colour,
  id:`${colour.slug}-${volumeMl}ml`,
  volumeMl,
  frames:frames[colour.slug][volumeMl],
  photos:photos[colour.slug][volumeMl],
  displayName:`${colour.colourName} (3x ${volumeMl}ml) Decants`,
  name:`${volumeMl} ml ${colour.colourName}`,
})));
export type DropCase = typeof exclusiveDrop[number];
