import {
  Cpu,
  Code2,
  Atom,
  Landmark,
  Feather,
  GraduationCap,
  FlaskConical,
  Dna,
  Hash,
} from 'lucide-react';

const CATEGORY_ICON_MAP = {
  'ai-ml': Cpu,
  'cs-coding': Code2,
  'physics-math': Atom,
  'history-docs': Landmark,
  'meditation-philosophy': Feather,
  'academics-education': GraduationCap,
};

export function getCategoryIcon(categoryId = '', categoryName = '') {
  if (CATEGORY_ICON_MAP[categoryId]) {
    return CATEGORY_ICON_MAP[categoryId];
  }

  const label = `${categoryId} ${categoryName}`.toLowerCase();
  if (label.includes('chem')) return FlaskConical;
  if (label.includes('bio')) return Dna;
  if (label.includes('phys') || label.includes('math')) return Atom;
  if (label.includes('ai') || label.includes('machine')) return Cpu;
  if (label.includes('code') || label.includes('coding') || label.includes('cs')) return Code2;
  if (label.includes('hist') || label.includes('doc')) return Landmark;
  if (label.includes('phil') || label.includes('medit')) return Feather;
  if (label.includes('acad') || label.includes('edu')) return GraduationCap;

  return Hash;
}
