import {
  BookOpen,
  Bus,
  Clapperboard,
  HeartPulse,
  House,
  Ellipsis,
  ShoppingBag,
  UtensilsCrossed,
  Zap,
} from 'lucide-react';

const ICONS = {
  Food: UtensilsCrossed,
  Transport: Bus,
  Housing: House,
  Utilities: Zap,
  Health: HeartPulse,
  Entertainment: Clapperboard,
  Shopping: ShoppingBag,
  Education: BookOpen,
  Other: Ellipsis,
};

/** The CSS colour for a category, e.g. var(--cat-food). Defined in styles.css. */
export const categoryColor = (category) => `var(--cat-${category.toLowerCase()})`;

/** The icon component for a category, falling back to the "Other" icon. */
export const categoryIcon = (category) => ICONS[category] ?? Ellipsis;

/** Inline style that sets --cat for one category, for Tailwind's bg-(--cat) and text-(--cat) classes. */
export const catStyle = (category) => ({ '--cat': categoryColor(category) });
