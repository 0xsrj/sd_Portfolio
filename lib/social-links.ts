/**
 * Suraj's social profiles, used by the hero spec-sheet cards.
 * Fill in `href` for each profile. A profile with `href: null` renders as a
 * disabled button ("Link not added yet") so no placeholder URL is ever published.
 *
 * WhatsApp format: https://wa.me/<country code + number, digits only>, e.g. https://wa.me/91XXXXXXXXXX
 */
export type SocialProfile = {
  id: 'instagram' | 'whatsapp' | 'linkedin' | 'github';
  name: string;
  href: string | null;
};

export const SOCIAL_LINKS: SocialProfile[] = [
  { id: 'instagram', name: 'Instagram', href: 'https://instagram.com/surajdhal' },
  { id: 'whatsapp', name: 'WhatsApp', href: null },
  { id: 'linkedin', name: 'LinkedIn', href: null },
  { id: 'github', name: 'GitHub', href: null },
];
