import { toChoices } from './choices.config';

export const SKILL_CATEGORIES = {
  melee: { label: 'AMAZERAN.SkillCategory.melee' },
  ranged: { label: 'AMAZERAN.SkillCategory.ranged' },
  body: { label: 'AMAZERAN.SkillCategory.body' },
  social: { label: 'AMAZERAN.SkillCategory.social' },
  knowledge: { label: 'AMAZERAN.SkillCategory.knowledge' },
  nature: { label: 'AMAZERAN.SkillCategory.nature' },
  craft: { label: 'AMAZERAN.SkillCategory.craft' },
} as const;

export type SkillCategoryKey = keyof typeof SKILL_CATEGORIES;
export const SKILL_CATEGORY_KEYS = Object.keys(
  SKILL_CATEGORIES,
) as SkillCategoryKey[];

/** Dropdown choices: the label for each skill category. */
export const SKILL_CATEGORY_CHOICES = toChoices(SKILL_CATEGORIES, 'label');
