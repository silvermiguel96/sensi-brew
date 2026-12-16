import type { DishCategory, DishType, SuggestedDish } from '../types/beer'
import {
  Beef,
  CakeSlice,
  Cherry,
  Coffee,
  Drumstick,
  Fish,
  Ham,
  Hamburger,
  Milk,
  Popcorn,
  Shell,
  Shrimp,
  Soup,
  type LucideIcon,
} from 'lucide-react'

interface DishCategoryConfig {
  label: string
  /** Flat background of the dish illustration. */
  tint: string
}

/** Visual config of each broad dish category (the JSON `category`). */
export const DISH_CATEGORIES: Record<DishCategory, DishCategoryConfig> = {
  meat: { label: 'Carne', tint: '#ffcfb3' },
  cheese: { label: 'Queso', tint: '#ffe38a' },
  dessert: { label: 'Postre', tint: '#ffc6d9' },
  seafood: { label: 'Marisco', tint: '#b5ecea' },
}

interface DishTypeConfig {
  label: string
  icon: LucideIcon
  /** Broad category the type belongs to (gives the tint). */
  category: DishCategory
  /** Lowercase, accent-free keywords. Empty = catch-all of its category. */
  words: string[]
  /** Matches any category (e.g. a cheese pizza is still fast food). */
  anyCategory?: true
}

/**
 * Dish types in match order: the first type whose category and keywords
 * match wins, so specific types go first and each category ends with its
 * catch-all. Object key order is the chip order on the home.
 */
export const DISH_TYPES: Record<DishType, DishTypeConfig> = {
  fastFood: {
    label: 'Comida rápida',
    icon: Hamburger,
    category: 'meat',
    anyCategory: true,
    words: ['hamburguesa', 'hot dog', 'perro caliente', 'pizza', 'nachos', 'taco', 'quesadilla', 'papas fritas', 'sandwich', 'wrap', 'pretzel', 'fish and chips', 'enchilada', 'alitas', 'burrito', 'choripan'],
  },
  snack: {
    label: 'Para picar',
    icon: Popcorn,
    category: 'meat',
    words: ['empanada', 'croqueta', 'samosa', 'pierogi', 'rollito', 'tabla', 'anticucho', 'mazorca', 'papa', 'ensalada', 'verdura', 'cebolla', 'esparrago', 'foie', 'sausage roll'],
  },
  stew: {
    label: 'Guisos',
    icon: Soup,
    category: 'meat',
    words: ['estofado', 'guiso', 'goulash', 'gulash', 'carbonnade', 'cassoulet', 'chili', 'curry', 'waterzooi', 'ossobuco', 'braseado', 'stew', 'sancocho', 'sopa', 'mondongo', 'ajiaco', 'frijoles', 'haggis', 'colcannon', 'cuscus'],
  },
  poultry: {
    label: 'Pollo y aves',
    icon: Drumstick,
    category: 'meat',
    words: ['pollo', 'pavo', 'pato', 'codorniz', 'gallina'],
  },
  pork: {
    label: 'Cerdo y embutidos',
    icon: Ham,
    category: 'meat',
    words: ['cerdo', 'chicharron', 'costilla', 'codillo', 'cochinillo', 'jamon', 'tocino', 'lechona', 'rodilla', 'pastor', 'panceta', 'pork', 'schnitzel', 'salchich', 'chorizo', 'morcilla', 'wurst', 'kielbasa', 'salami', 'salumi', 'embutido', 'prosciutto', 'bandeja'],
  },
  beef: { label: 'Res y cordero', icon: Beef, category: 'meat', words: [] },
  ceviche: {
    label: 'Ceviche y sushi',
    icon: Shell,
    category: 'seafood',
    words: ['ceviche', 'tiradito', 'sushi', 'poke'],
  },
  shellfish: {
    label: 'Mariscos',
    icon: Shrimp,
    category: 'seafood',
    words: ['camar', 'gamba', 'mejill', 'ostra', 'ostion', 'moules', 'cazuela', 'cioppino', 'marisco', 'langost', 'calamar', 'pulpo', 'cangrejo', 'almeja', 'vieira'],
  },
  fish: { label: 'Pescado', icon: Fish, category: 'seafood', words: [] },
  cheese: { label: 'Quesos', icon: Milk, category: 'cheese', words: [] },
  chocolate: {
    label: 'Chocolate y café',
    icon: Coffee,
    category: 'dessert',
    words: ['chocolate', 'brownie', 'cacao', 'tiramisu', 'cafe', 'mocha', 'trufa'],
  },
  fruit: {
    label: 'Frutas',
    icon: Cherry,
    category: 'dessert',
    words: ['fruta', 'frutos', 'manzana', 'mango', 'maracuya', 'limon', 'cereza', 'ciruela', 'frambuesa', 'naranja', 'platano', 'banano', 'breva', 'pera', 'durazno', 'fresa', 'pina', 'coco', 'sorbete', 'higo', 'guayaba', 'bayas', 'uva', 'ruibarbo', 'tatin'],
  },
  pastry: { label: 'Tortas y dulces', icon: CakeSlice, category: 'dessert', words: [] },
}

const DISH_TYPE_ORDER = Object.keys(DISH_TYPES) as DishType[]

/** Lowercase without accents, so "jamón" matches "jamon". */
function fold(text: string): string {
  return text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
}

/** Finer type of a dish, from its name and broad category. */
export function dishType(dish: Pick<SuggestedDish, 'name' | 'category'>): DishType {
  const name = fold(dish.name)
  const match = DISH_TYPE_ORDER.find((key) => {
    const type = DISH_TYPES[key]
    if (!type.anyCategory && type.category !== dish.category) return false
    return type.words.length === 0 || type.words.some((w) => name.includes(w))
  })
  return match ?? 'beef'
}

/** Principle texts that say nothing about why the pair works. */
export const STAR_PRINCIPLE = 'Maridaje estrella'
export const GENERIC_PRINCIPLE = 'Sugerencia general'
