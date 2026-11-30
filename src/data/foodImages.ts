const baseUrl = import.meta.env.BASE_URL.endsWith('/')
  ? import.meta.env.BASE_URL
  : `${import.meta.env.BASE_URL}/`;

/**
 * Verified authentic dish images mapped by FoodMenuItem ID.
 * Dishes without an exact verified photograph map to null so UI renders a neutral placeholder.
 */
export const FOOD_DISH_IMAGES: Record<string, string | null> = {
  // Breakfast
  'f-bf-1': `${baseUrl}images/food/f-bf-1.jpg`, // Tea (Indian Masala Chai)
  'f-bf-2': `${baseUrl}images/food/f-bf-2.jpg`, // Coffee (Indian Filter Coffee)
  'f-bf-3': `${baseUrl}images/food/f-bf-3.jpg`, // Pohe (Kanda Poha)
  'f-bf-4': `${baseUrl}images/food/f-bf-4.jpg`, // Upma (Rava Upma)
  'f-bf-5': `${baseUrl}images/food/f-bf-5.jpg`, // Shira (Rava Sheera / Sooji Halwa)
  'f-bf-6': `${baseUrl}images/food/f-bf-6.jpg`, // Bread Omelette (Omlet Pav)
  'f-bf-7': `${baseUrl}images/food/f-bf-7.jpg`, // Ghavna Chutney (Konkan Rice Crepes / Neer Dosa)
  'f-bf-8': `${baseUrl}images/food/f-bf-8.jpg`, // Misal Pav

  // Vegetarian
  'f-veg-1': `${baseUrl}images/food/f-veg-1.jpg`, // Veg Thali
  'f-veg-2': `${baseUrl}images/food/f-veg-2.jpg`, // Dal Tadka

  // Non-Vegetarian
  'f-nveg-1': `${baseUrl}images/food/f-nveg-1.jpg`, // Chicken Thali
  'f-nveg-2': `${baseUrl}images/food/f-nveg-2.jpg`, // Egg Curry Thali

  // Fish Thali
  'f-fth-1': `${baseUrl}images/food/f-fth-1.jpg`, // Surmai (King Fish) Thali
  'f-fth-2': `${baseUrl}images/food/f-fth-2.jpg`, // Prawns Thali (Sawantwadi/Malvan)
  'f-fth-3': `${baseUrl}images/food/f-fth-3.jpg`, // Pomfret Thali (Paplet Thali)
  'f-fth-4': `${baseUrl}images/food/f-fth-4.jpg`, // Bangda Thali (Mackerel Fry + Solkadhi)
  'f-fth-5': `${baseUrl}images/food/f-fth-5.jpg`, // Saundala Thali (Malvani Fish Thali)

  // Fish Fry
  'f-ffr-1': `${baseUrl}images/food/f-ffr-1.jpg`, // Surmai Fry
  'f-ffr-2': `${baseUrl}images/food/f-ffr-2.jpg`, // Pomfret Fry
  'f-ffr-3': `${baseUrl}images/food/f-ffr-3.jpg`, // Prawns Fry
  'f-ffr-4': `${baseUrl}images/food/f-ffr-4.jpg`, // Bangda Fry
  'f-ffr-5': null, // Saundala Fry — neutral placeholder until authentic Saundala Fry photo is added
};

export function getFoodDishImage(itemId: string): string | null {
  return FOOD_DISH_IMAGES[itemId] ?? null;
}
