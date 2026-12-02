import {
  Building2, Calculator, ClipboardList, Code, Dumbbell, Factory, FlaskConical,
  GraduationCap, HardHat, Headset, Hotel, Landmark, Languages, Layers, Megaphone,
  Package, Palette, Pencil, Ruler, Scale, Scissors, ShieldCheck, ShoppingCart,
  Sprout, Stethoscope, Store, Truck, UtensilsCrossed, Users, Wrench,
} from "lucide-react";

const icons = {
  Building2, Calculator, ClipboardList, Code, Dumbbell, Factory, FlaskConical,
  GraduationCap, HardHat, Headset, Hotel, Landmark, Languages, Layers, Megaphone,
  Package, Palette, Pencil, Ruler, Scale, Scissors, ShieldCheck, ShoppingCart,
  Sprout, Stethoscope, Store, Truck, UtensilsCrossed, Users, Wrench,
};

export default function CategoryIcon({ name, size = 22 }) {
  const Icon = icons[name] || Layers;
  return <Icon size={size} aria-hidden="true" />;
}