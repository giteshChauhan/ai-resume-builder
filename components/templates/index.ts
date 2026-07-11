/**
 * Template Registry
 * ─────────────────
 * Add your template here to make it appear in the template selector.
 *
 * Steps:
 *  1. Create `components/templates/YourTemplate.tsx` (copy ModernTemplate as a starter).
 *  2. Import it below.
 *  3. Push an entry to TEMPLATES with a unique `id`, `name`, and `description`.
 *  4. Optionally add a 210×297 px preview image to `/public/templates/<id>.png`.
 *
 * See CONTRIBUTING.md for the full contributor guide.
 */

import type { TemplateDefinition } from './types';
import ClassicTemplate from './ClassicTemplate';
import CreativeGridTemplate from './CreativeGridTemplate';
import ExecutiveTemplate from './ExecutiveTemplate';
import ModernTemplate from './ModernTemplate';

export const TEMPLATES: TemplateDefinition[] = [
  {
    id: 'classic',
    name: 'Classic',
    description: 'Clean, ATS-friendly single-column layout with centered header and horizontal rule dividers.',
    thumbnail: '/templates/classic.png',
    component: ClassicTemplate,
  },
  {
    id: 'modern',
    name: 'Modern',
    description: 'Contemporary layout with a dark header block, blue accent bars, and em-dash bullet markers.',
    thumbnail: '/templates/modern.png',
    component: ModernTemplate,
  },
  {
    id: 'executive',
    name: 'Executive',
    description: 'Bold navy two-column layout with an architectural header, sidebar profile, and pill-shaped section headings.',
    component: ExecutiveTemplate,
  },
  {
    id: 'creative-grid',
    name: 'Creative Grid',
    description: 'Playful portfolio-style resume with graph paper, handwritten tape labels, portrait art, and custom software logos.',
    component: CreativeGridTemplate,
  },
  // ── Add your template here ──────────────────────────────────────────────────
  // {
  //   id: 'minimal',
  //   name: 'Minimal',
  //   description: 'Ultra-clean whitespace-heavy layout.',
  //   component: MinimalTemplate,
  // },
];

export const DEFAULT_TEMPLATE_ID = 'classic';

export function getTemplate(id?: string): TemplateDefinition {
  return TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[0];
}
