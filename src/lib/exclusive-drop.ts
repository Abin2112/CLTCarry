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

// Add up to three Cloudinary paths and accessible labels per case after approval.
export const extraFrames:Record<string,{path:string;label:string}[]>={};
export const authenticityUrl:string='';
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
  photos:photos[colour.slug][volumeMl],
  name:`${volumeMl} ml ${colour.colourName}`,
})));
export type DropCase = typeof exclusiveDrop[number];
