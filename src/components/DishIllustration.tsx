import type { ReactNode } from 'react'
import type { DishCategory } from '../types/beer'
import { DISH_CATEGORIES } from '../lib/pairing'

const INK = '#1c130c'
const PLATE = '#fffaf0'

type DishKind =
  | DishCategory
  | 'burger'
  | 'pizza'
  | 'chocolate'
  | 'iceCream'
  | 'shrimp'
  | 'mussels'
  | 'ceviche'
  | 'chicken'
  | 'sausage'
  | 'pork'
  | 'empanada'
  | 'arepa'
  | 'fruit'
  | 'stew'

/**
 * Keywords (lowercase, Spanish dish names) → drawing. First match wins, so
 * specific kinds go first; no match falls back to the category drawing.
 */
const DISH_KINDS: Array<[DishKind, string[]]> = [
  ['burger', ['hamburguesa', 'sándwich', 'sandwich', 'wrap']],
  ['pizza', ['pizza', 'quesadilla', 'nachos', 'quiche']],
  ['chocolate', ['chocolate', 'brownie', 'cacao']],
  ['iceCream', ['helado', 'sorbete']],
  ['shrimp', ['camar', 'gamba']],
  ['mussels', ['mejill', 'moules', 'ostra', 'mariscos', 'cazuela', 'cioppino']],
  ['ceviche', ['ceviche', 'tiradito']],
  ['stew', ['estofado', 'sancocho', 'chili', 'guiso', 'gulash', 'goulash', 'carbonnade', 'cassoulet', 'sopa', 'mondongo', 'ajiaco']],
  ['chicken', ['pollo', 'alitas', 'pavo', 'pato']],
  ['sausage', ['salchicha', 'chorizo', 'bratwurst', 'morcilla']],
  ['pork', ['cerdo', 'costilla', 'codillo', 'jamón', 'chicharr', 'bandeja']],
  ['empanada', ['empanada', 'croqueta', 'pierogi']],
  ['arepa', ['arepa', 'pandebono', 'buñuelo']],
  ['fruit', ['fruta', 'frutos', 'manzana', 'mango', 'maracuyá', 'ciruela', 'brevas']],
]

function dishKind(name: string, category: DishCategory): DishKind {
  const lower = name.toLowerCase()
  const match = DISH_KINDS.find(([, words]) => words.some((w) => lower.includes(w)))
  return match ? match[0] : category
}

/** Flat food drawings in a 100×100 box, drawn over the plate. */
const FOOD: Record<DishKind, ReactNode> = {
  // Steak with grill marks
  meat: (
    <>
      <path d="M30 50C28 38 40 32 52 34C66 36 74 44 70 56C66 68 48 70 38 64C32 60 31 55 30 50Z" fill="#b5472a" />
      <path d="M40 42L54 58M48 38L62 54M34 52L44 63" stroke="#6e2412" strokeWidth="3" fill="none" />
      <circle cx="38" cy="47" r="4" fill={PLATE} />
      <path d="M66 36q8-6 12 0q-6 6-12 0Z" fill="#4f8a3c" />
    </>
  ),
  // Cheese wedge
  cheese: (
    <>
      <path d="M26 62L70 42L74 62Z" fill="#f6c343" />
      <path d="M26 62H74V70H26Z" fill="#e3a521" />
      <circle cx="52" cy="55" r="3" fill="#e3a521" strokeWidth="1.5" />
      <circle cx="40" cy="59" r="2" fill="#e3a521" strokeWidth="1.5" />
      <circle cx="62" cy="52" r="2.5" fill="#e3a521" strokeWidth="1.5" />
    </>
  ),
  // Layer cake slice
  dessert: (
    <>
      <path d="M28 66H72V58H28Z" fill="#7a3b1d" />
      <path d="M28 58H72V52H28Z" fill="#fbe3e8" />
      <path d="M28 52H72V44H28Z" fill="#7a3b1d" />
      <path d="M28 44Q36 36 44 44Q52 36 60 44Q66 38 72 44Z" fill="#f4a7bd" />
      <circle cx="50" cy="35" r="5" fill="#c0192f" />
      <path d="M50 30q4-6 8-6" fill="none" />
    </>
  ),
  // Whole fish with lemon
  seafood: (
    <>
      <path d="M64 52L78 42V62Z" fill="#f08a4b" />
      <ellipse cx="46" cy="52" rx="20" ry="12" fill="#f08a4b" />
      <path d="M42 42Q38 52 42 62" fill="none" />
      <circle cx="35" cy="49" r="2" fill={INK} />
      <path d="M54 70A10 10 0 0 1 74 70Z" fill="#f7d84a" />
    </>
  ),
  burger: (
    <>
      <path d="M30 63H70Q70 70 62 70H38Q30 70 30 63Z" fill="#e0a04a" />
      <rect x="29" y="54" width="42" height="8" rx="3" fill="#6e2f1a" />
      <path d="M31 54H69L61 59L53 54L45 59L37 54Z" fill="#f6c343" />
      <path d="M28 52q4-4 8 0q4 4 8 0q4-4 8 0q4 4 8 0q4-4 8 0" fill="none" stroke="#4f8a3c" strokeWidth="3" />
      <path d="M30 49Q50 26 70 49Z" fill="#e0a04a" />
      <path d="M42 40l2-1M52 37l2 0M58 42l2 1M47 44l2 0" stroke={PLATE} strokeWidth="2" />
    </>
  ),
  pizza: (
    <>
      <path d="M30 41L72 47L44 72Z" fill="#f6c343" />
      <path d="M29 37L73 43L72 49L30 43Z" fill="#c98b3a" />
      <circle cx="45" cy="51" r="4" fill="#b5472a" />
      <circle cx="57" cy="53" r="3.5" fill="#b5472a" />
      <circle cx="46" cy="62" r="3" fill="#b5472a" />
      <path d="M52 58l2 2" stroke="#4f8a3c" strokeWidth="3" />
    </>
  ),
  chocolate: (
    <>
      <rect x="30" y="46" width="24" height="20" rx="2" fill="#5a2d17" />
      <rect x="46" y="38" width="24" height="20" rx="2" fill="#6b3a1f" />
      <path d="M50 44l5 3l6-2M34 52l6 3l5-2" stroke="#9a5a33" strokeWidth="2" fill="none" />
      <circle cx="63" cy="64" r="4" fill="#c0192f" />
    </>
  ),
  iceCream: (
    <>
      <circle cx="41" cy="48" r="10" fill="#f6c4d2" />
      <circle cx="59" cy="48" r="10" fill="#fff3c4" />
      <circle cx="50" cy="40" r="9" fill="#7a3b1d" />
      <path d="M30 52H70Q68 68 50 68Q32 68 30 52Z" fill="#bfe3e0" />
      <path d="M60 33l6-6" stroke="#c98b3a" strokeWidth="3" />
    </>
  ),
  shrimp: (
    <>
      <path d="M60 38A15 15 0 1 0 63 61" fill="none" stroke={INK} strokeWidth="13" />
      <path d="M60 38A15 15 0 1 0 63 61" fill="none" stroke="#f08a6a" strokeWidth="9" />
      <path d="M41 42l5 4M36 51l6 1M39 61l5-3M48 67l2-5" stroke="#c4553a" strokeWidth="2" fill="none" />
      <path d="M63 61l9 1l-4 7Z" fill="#f08a6a" />
      <circle cx="58" cy="40" r="1.5" fill={INK} stroke="none" />
      <path d="M66 36A6 6 0 0 1 78 36Z" fill="#f7d84a" />
    </>
  ),
  mussels: (
    <>
      <ellipse cx="42" cy="50" rx="15" ry="9" transform="rotate(-30 42 50)" fill="#2d3550" />
      <ellipse cx="42" cy="50" rx="9" ry="4.5" transform="rotate(-30 42 50)" fill="#f0a050" />
      <ellipse cx="59" cy="57" rx="15" ry="9" transform="rotate(25 59 57)" fill="#2d3550" />
      <ellipse cx="59" cy="57" rx="9" ry="4.5" transform="rotate(25 59 57)" fill="#f0a050" />
      <path d="M62 38l3 3M68 44l3 1" stroke="#4f8a3c" strokeWidth="3" />
    </>
  ),
  ceviche: (
    <>
      <path d="M28 50H72Q70 70 50 70Q30 70 28 50Z" fill="#e9f3ef" />
      <path d="M28 50Q50 58 72 50Q50 42 28 50Z" fill="#f4e3d0" />
      <rect x="38" y="47" width="5" height="5" fill={PLATE} strokeWidth="1.5" />
      <rect x="52" y="49" width="5" height="5" fill={PLATE} strokeWidth="1.5" />
      <path d="M44 53q3-3 6 0M58 46q3 2 5-1" stroke="#b53a6b" strokeWidth="2" fill="none" />
      <circle cx="48" cy="47" r="1.5" fill="#4f8a3c" stroke="none" />
      <circle cx="61" cy="52" r="1.5" fill="#4f8a3c" stroke="none" />
      <path d="M66 46A7 7 0 0 1 78 40Z" fill="#9ccf5a" />
    </>
  ),
  chicken: (
    <>
      <path d="M44 40C58 31 74 42 66 56C62 64 52 64 46 58C40 52 38 45 44 40Z" fill="#d98a3d" />
      <path d="M47 58L34 68" stroke={INK} strokeWidth="8" />
      <path d="M47 58L34 68" stroke={PLATE} strokeWidth="4" />
      <circle cx="31" cy="66" r="3.5" fill={PLATE} />
      <circle cx="35" cy="71" r="3.5" fill={PLATE} />
      <path d="M52 46q4-2 8 1" stroke="#a8602a" strokeWidth="2" fill="none" />
    </>
  ),
  sausage: (
    <>
      <rect x="28" y="40" width="44" height="11" rx="5.5" fill="#a8432a" />
      <rect x="30" y="55" width="40" height="11" rx="5.5" fill="#a8432a" />
      <path d="M33 45l5 2l5-2l5 2l5-2l5 2l5-2l5 2" stroke="#f2c230" strokeWidth="2.5" fill="none" />
      <path d="M36 60l4 2M48 59l4 2M60 60l4 2" stroke="#6e2412" strokeWidth="2" />
    </>
  ),
  pork: (
    <>
      <path d="M27 47Q50 37 73 47L71 61Q50 54 29 61Z" fill="#8a3a1f" />
      <path d="M36 58l-2 9M46 56l-1 9M56 56l1 9M66 58l2 9" stroke={INK} strokeWidth="7" />
      <path d="M36 58l-2 9M46 56l-1 9M56 56l1 9M66 58l2 9" stroke={PLATE} strokeWidth="3.5" />
      <path d="M34 49q16-6 32 0" stroke="#c4553a" strokeWidth="2.5" fill="none" />
    </>
  ),
  empanada: (
    <>
      <path d="M26 60A23 23 0 0 1 70 60Z" fill="#e5a33f" />
      <path d="M30 52l3 3M36 45l2 4M44 41l1 4M52 41l0 4M59 43l-1 4M65 48l-2 3" stroke="#a8602a" strokeWidth="2" />
      <circle cx="70" cy="68" r="5" fill="#4f8a3c" />
    </>
  ),
  arepa: (
    <>
      <circle cx="50" cy="52" r="21" fill="#f1d38a" />
      <path d="M36 44l8-6M58 66l8-6M34 58l4-3" stroke="#c98b3a" strokeWidth="2.5" />
      <path d="M40 49Q50 41 60 49Q62 57 54 59Q47 62 41 57Z" fill="#fff3c4" />
    </>
  ),
  stew: (
    <>
      <path d="M28 48H72Q70 70 50 70Q30 70 28 48Z" fill="#c98b3a" />
      <path d="M28 48Q50 56 72 48Q50 40 28 48Z" fill="#8a4a22" />
      <circle cx="40" cy="47" r="3.5" fill="#b5472a" strokeWidth="1.5" />
      <circle cx="56" cy="49" r="3.5" fill="#f1d38a" strokeWidth="1.5" />
      <circle cx="63" cy="45" r="2.5" fill="#f08a4b" strokeWidth="1.5" />
      <path d="M48 44l2 2" stroke="#4f8a3c" strokeWidth="3" />
      <path d="M44 34q-3-4 0-8M54 34q-3-4 0-8" stroke={INK} strokeWidth="1.5" fill="none" opacity="0.5" />
    </>
  ),
  fruit: (
    <>
      <circle cx="43" cy="52" r="13" fill="#f7a33a" />
      <path d="M43 39V65M30 52H56M34 43l18 18M52 43L34 61" stroke="#fbd28a" strokeWidth="1.5" />
      <circle cx="61" cy="46" r="5" fill="#7a3b8a" />
      <circle cx="66" cy="54" r="5" fill="#7a3b8a" />
      <circle cx="59" cy="57" r="5" fill="#7a3b8a" />
      <path d="M64 40q4-6 9-4q-3 5-9 4Z" fill="#4f8a3c" />
    </>
  ),
}

/** Offline dish "photo": plate with a flat drawing picked from the dish name. */
export function DishIllustration({
  name,
  category,
  className = '',
}: {
  name: string
  category: DishCategory
  className?: string
}) {
  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden
      className={className}
      stroke={INK}
      strokeWidth="2.5"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <rect width="100" height="100" fill={DISH_CATEGORIES[category].tint} stroke="none" />
      <g transform="translate(50 50) scale(1.22) translate(-50 -52)">
        <circle cx="50" cy="52" r="36" fill={PLATE} />
        <circle cx="50" cy="52" r="27" fill="none" strokeWidth="1.5" opacity="0.25" />
        {FOOD[dishKind(name, category)]}
      </g>
    </svg>
  )
}
