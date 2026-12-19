// Set image to a Cloudinary HTTPS URL. Upgrade defaults are in rupees. Admin prices override them.
export const fragrances = [
  {"id": "lion", "brand": "Rayhaan", "name": "Lion EDP", "family": ["Sweet", "Woody", "Fresh"], "upgrade": 0, "upgrade10": 0, "image": ""},
  {"id": "aquatica", "brand": "Rayhaan", "name": "Aquatica EDP", "family": ["Fresh", "Sweet", "Fruity"], "upgrade": 0, "upgrade10": 0, "image": ""},
  {"id": "cool-water", "brand": "Davidoff", "name": "Cool Water EDT", "family": ["Fresh", "Woody"], "upgrade": 0, "upgrade10": 0, "image": ""},
  {"id": "island", "brand": "Khadlaj", "name": "Island Extrait De Parfum", "family": [], "upgrade": 0, "upgrade10": 0, "image": ""},
  {"id": "raw", "brand": "Skin", "name": "raw by titan EDP", "family": ["Fresh", "Fruity", "Woody"], "upgrade": 0, "upgrade10": 0, "image": ""},
  {"id": "hawas", "brand": "Rasasi", "name": "Hawas Ice EDP", "family": ["Fresh", "Sweet", "Fruity"], "upgrade": 0, "upgrade10": 0, "image": ""},
  {"id": "marwa", "brand": "Arabiyat Prestige", "name": "Marwa EdP", "family": [], "upgrade": 0, "upgrade10": 0, "image": ""},
  {"id": "khamrah", "brand": "Lattafa", "name": "Khamrah EDP", "family": ["Sweet", "Gourmand"], "upgrade": 0, "upgrade10": 0, "image": ""},
  {"id": "supremacy", "brand": "Afnan", "name": "Supremacy Collector's Edition EDP", "family": ["Fresh", "Sweet", "Woody"], "upgrade": 49, "upgrade10": 149, "image": ""},
  {"id": "voyage", "brand": "Nautica", "name": "voyage Edt", "family": ["Fresh", "Fruity", "Woody"], "upgrade": 99, "upgrade10": 199, "image": ""},
  {"id": "club", "brand": "Armaf", "name": "Club de Nuit Pure Parfum", "family": ["Fresh", "Spicy", "Fruity"], "upgrade": 99, "upgrade10": 199, "image": ""},
  {"id": "eros", "brand": "Versace", "name": "Eros EDT", "family": ["Fresh", "Sweet", "Woody"], "upgrade": 199, "upgrade10": 399, "image": ""},
  {"id": "wanted", "brand": "Azzaro", "name": "The Most Wanted Parfum", "family": ["Sweet", "Woody", "Gourmand"], "upgrade": 299, "upgrade10": 649, "image": ""},
  {"id": "good-girl", "brand": "Carolina Herrera", "name": "Good Girl", "family": ["Sweet", "Gourmand", "Floral"], "upgrade": 349, "upgrade10": 699, "image": ""},
  {"id": "platinum", "brand": "Paco Rabanne", "name": "Platinum EDP", "family": [], "upgrade": 349, "upgrade10": 699, "image": ""},
  {"id": "homme", "brand": "Prada", "name": "L'Homme", "family": ["Spicy", "Woody", "Fresh"], "upgrade": 349, "upgrade10": 749, "image": ""},
  {"id": "y", "brand": "YSL", "name": "Y EDP", "family": ["Fresh", "Sweet"], "upgrade": 449, "upgrade10": 899, "image": ""},
  {"id": "stronger", "brand": "Emporio Armani", "name": "Stronger With You Intensely", "family": ["Sweet", "Spicy", "Gourmand"], "upgrade": 499, "upgrade10": 1049, "image": ""},
  {"id": "le-male", "brand": "JPG", "name": "Le male elixir", "family": ["Sweet", "Woody", "Gourmand"], "upgrade": 499, "upgrade10": 1049, "image": ""},
  {"id": "boss", "brand": "Boss", "name": "bottled absolu parfum", "family": [], "upgrade": 499, "upgrade10": 1049, "image": ""},
  {"id": "scandal", "brand": "JPG", "name": "Scandal Pour Homme EDT", "family": [], "upgrade": 499, "upgrade10": 1049, "image": ""},
  {"id": "ombre", "brand": "Tom Ford", "name": "Ombré Leather", "family": ["Oud", "Leathery", "Spicy"], "upgrade": 599, "upgrade10": 1149, "image": ""},
  {"id": "sauvage", "brand": "Dior", "name": "Sauvage EDP", "family": ["Fresh", "Spicy", "Woody"], "upgrade": 649, "upgrade10": 1349, "image": ""},
  {"id": "choo", "brand": "Jimmy Choo", "name": "I want choo edp", "family": [], "upgrade": 649, "upgrade10": 1349, "image": ""},
  {"id": "paradoxe", "brand": "Prada", "name": "paradoxe edp", "family": [], "upgrade": 749, "upgrade10": 1499, "image": ""},
  {"id": "jadore", "brand": "Dior", "name": "J'adore Edp", "family": [], "upgrade": 749, "upgrade10": 1499, "image": ""},
  {"id": "hero", "brand": "Burberry", "name": "Hero EDP", "family": [], "upgrade": 749, "upgrade10": 1499, "image": ""},
  {"id": "la-nuit", "brand": "YSL", "name": "La nuit De L'homme EDP", "family": [], "upgrade": 799, "upgrade10": 1649, "image": ""},
  {"id": "poison", "brand": "Dior", "name": "hypnotic poison edt", "family": [], "upgrade": 799, "upgrade10": 1649, "image": ""},
];

// Editorial groupings can overlap.
export const occasions:Record<string,string[]>={
 Daily:['hawas','club','lion','cool-water','raw','voyage','homme','y'],
 Date:['khamrah','eros','wanted','good-girl','le-male','stronger'],
 Summer:['hawas','supremacy','aquatica','cool-water','raw','voyage','eros','y'],
 Winter:['khamrah','wanted','le-male','stronger','ombre'],
 'Special occasions':['supremacy','club','good-girl','homme','ombre','sauvage']
};
