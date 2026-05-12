import type React from 'react';
import type { Resume } from '@/lib/types';
import type { SharedGapProps, GapZoneProps } from '@/components/resume/GapZone';

export type { GapZoneProps, SharedGapProps };

/**
 * Props passed to every template component.
 *
 * To create a new template, implement `React.FC<TemplateProps>` and register it
 * in `components/templates/index.ts`.
 */
export interface TemplateProps {
  resume: Resume;
  /**
   * Returns `{ breakBefore: 'page', paddingTop: '15mm' }` when the given key
   * (section name or item ID) is in the active page-break list, otherwise `{}`.
   * Apply as an inline `style` prop on the element that should break.
   */
  breakStyle: (key: string) => React.CSSProperties;
  /**
   * The interactive GapZone component.  Render it between every section and
   * between every item in a section so users can reposition page breaks.
   * Pass `section` as the unique key for this gap and spread `gapProps`.
   *
   * ```tsx
   * <GapZone section="workExperience" {...gapProps} />
   * ```
   */
  GapZone: React.ComponentType<GapZoneProps>;
  /** Shared drag-and-drop state — spread onto every <GapZone> you render. */
  gapProps: SharedGapProps;
}

/** Metadata + component for one visual template. */
export interface TemplateDefinition {
  /** Unique identifier stored in `resume.templateId`. */
  id: string;
  /** Display name shown in the template selector. */
  name: string;
  /** One-line description shown to contributors and users. */
  description: string;
  /**
   * Optional path to a 210×297 px thumbnail image inside `/public/templates/`.
   * Example: `/templates/classic.png`
   */
  thumbnail?: string;
  component: React.ComponentType<TemplateProps>;
}
