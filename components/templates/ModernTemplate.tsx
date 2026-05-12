'use client';

/**
 * Modern Template
 * ───────────────
 * Contemporary single-column layout with a deep-slate header block,
 * bold blue accent bars on section headings, italic dates, and
 * em-dash bullet markers.  Fully print-safe and ATS-friendly.
 *
 * To create your own template, copy this file, change the `id` in
 * `components/templates/index.ts`, and iterate on the JSX below.
 * See CONTRIBUTING.md for the full guide.
 */

import type { TemplateProps } from './types';

// Accent colour used throughout (print-safe, no backgrounds on content)
const ACCENT = '#2563eb'; // blue-600

export default function ModernTemplate({ resume, breakStyle, GapZone, gapProps }: TemplateProps) {
  const contact = [
    resume.contact.email,
    resume.contact.phone,
    resume.contact.location,
    resume.contact.linkedin,
    resume.contact.github,
    resume.contact.website,
  ].filter(Boolean);

  return (
    <div
      id="resume-preview"
      className="bg-white shadow-2xl mx-auto"
      style={{ width: '210mm', minHeight: '297mm', fontFamily: 'Georgia, serif', fontSize: '10pt', lineHeight: '1.45', color: '#1e293b' }}
    >
      {/* ── Header block ── */}
      <div style={{ background: '#1e293b', padding: '14mm 20mm 10mm', color: '#f8fafc' }}>
        <h1
          style={{ fontSize: '24pt', fontWeight: 800, letterSpacing: '0.02em', margin: 0, lineHeight: 1.1, fontFamily: 'Arial, sans-serif' }}
        >
          {resume.name}
        </h1>
        {resume.title && (
          <p style={{ fontSize: '12pt', color: '#93c5fd', marginTop: '4pt', fontStyle: 'italic', fontFamily: 'Arial, sans-serif' }}>
            {resume.title}
          </p>
        )}
        {/* Contact row */}
        <p style={{ fontSize: '8.5pt', color: '#cbd5e1', marginTop: '6pt', fontFamily: 'Arial, sans-serif' }}>
          {contact.join('  ·  ')}
        </p>
      </div>

      {/* ── Body ── */}
      <div style={{ padding: '10mm 20mm 16mm' }}>

        {/* ── Summary ── */}
        {resume.summary && (
          <div style={{ marginBottom: '8mm' }}>
            <p style={{ fontSize: '9.5pt', lineHeight: '1.6', color: '#334155', fontStyle: 'italic' }}>
              {resume.summary}
            </p>
          </div>
        )}

        {/* ── Work Experience ── */}
        {resume.workExperience.length > 0 && (
          <>
            <GapZone section="workExperience" {...gapProps} />
            <section style={breakStyle('workExperience')}>
              <SectionHeading title="Work Experience" accent={ACCENT} />
              {resume.workExperience.map((we, idx) => (
                <div key={we.id}>
                  {idx > 0 && <GapZone section={we.id} {...gapProps} />}
                  <div style={{ marginBottom: '5mm', ...(idx > 0 ? breakStyle(we.id) : {}) }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                      <div>
                        <span style={{ fontWeight: 700, fontSize: '10.5pt', fontFamily: 'Arial, sans-serif' }}>
                          {we.company}
                        </span>
                        {we.role && (
                          <span style={{ fontWeight: 400, fontSize: '10pt', color: ACCENT, fontFamily: 'Arial, sans-serif' }}>
                            {' '}· {we.role}
                          </span>
                        )}
                      </div>
                      <span style={{ fontSize: '8.5pt', color: '#64748b', fontStyle: 'italic', whiteSpace: 'nowrap' }}>
                        {we.startDate}{we.endDate ? ` – ${we.endDate}` : ''}
                        {we.location ? `  ·  ${we.location}` : ''}
                      </span>
                    </div>
                    <ul style={{ marginTop: '3pt', marginLeft: '0', paddingLeft: '0', listStyle: 'none' }}>
                      {we.bullets.filter(Boolean).map((b, i) => (
                        <li key={i} style={{ display: 'flex', gap: '6pt', fontSize: '9.5pt', marginBottom: '2pt', color: '#334155' }}>
                          <span style={{ color: ACCENT, fontWeight: 700, flexShrink: 0 }}>—</span>
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </section>
          </>
        )}

        {/* ── Projects ── */}
        {resume.projects.length > 0 && (
          <>
            <GapZone section="projects" {...gapProps} />
            <section style={breakStyle('projects')}>
              <SectionHeading title="Projects" accent={ACCENT} />
              {resume.projects.map((proj, idx) => (
                <div key={proj.id}>
                  {idx > 0 && <GapZone section={proj.id} {...gapProps} />}
                  <div style={{ marginBottom: '5mm', ...(idx > 0 ? breakStyle(proj.id) : {}) }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                      <span style={{ fontWeight: 700, fontSize: '10.5pt', fontFamily: 'Arial, sans-serif' }}>{proj.name}</span>
                      <span style={{ fontSize: '8.5pt', color: '#64748b', fontStyle: 'italic' }}>
                        {proj.startDate}{proj.endDate ? ` – ${proj.endDate}` : ''}
                      </span>
                    </div>
                    {proj.link && (
                      <p style={{ fontSize: '8pt', color: ACCENT, marginTop: '1pt' }}>{proj.link}</p>
                    )}
                    <ul style={{ marginTop: '3pt', marginLeft: '0', paddingLeft: '0', listStyle: 'none' }}>
                      {proj.bullets.filter(Boolean).map((b, i) => (
                        <li key={i} style={{ display: 'flex', gap: '6pt', fontSize: '9.5pt', marginBottom: '2pt', color: '#334155' }}>
                          <span style={{ color: ACCENT, fontWeight: 700, flexShrink: 0 }}>—</span>
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </section>
          </>
        )}

        {/* ── Education ── */}
        {resume.education.length > 0 && (
          <>
            <GapZone section="education" {...gapProps} />
            <section style={breakStyle('education')}>
              <SectionHeading title="Education" accent={ACCENT} />
              {resume.education.map((edu, idx) => (
                <div key={edu.id}>
                  {idx > 0 && <GapZone section={edu.id} {...gapProps} />}
                  <div style={{ marginBottom: '4mm', ...(idx > 0 ? breakStyle(edu.id) : {}) }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                      <div>
                        <span style={{ fontWeight: 700, fontFamily: 'Arial, sans-serif' }}>{edu.institution}</span>
                        {(edu.degree || edu.field) && (
                          <span style={{ fontSize: '9pt', color: '#64748b' }}>
                            {' '}· {edu.degree}{edu.field ? `, ${edu.field}` : ''}
                          </span>
                        )}
                      </div>
                      {(edu.startDate || edu.endDate) && (
                        <span style={{ fontSize: '8.5pt', color: '#64748b', fontStyle: 'italic' }}>
                          {edu.startDate}{edu.endDate ? ` – ${edu.endDate}` : ''}
                        </span>
                      )}
                    </div>
                    {edu.cgpa && (
                      <p style={{ fontSize: '9pt', color: '#64748b', marginTop: '1pt' }}>CGPA: {edu.cgpa}</p>
                    )}
                  </div>
                </div>
              ))}
            </section>
          </>
        )}

        {/* ── Skills ── */}
        {resume.skills.length > 0 && (
          <>
            <GapZone section="skills" {...gapProps} />
            <section style={breakStyle('skills')}>
              <SectionHeading title="Skills" accent={ACCENT} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2pt' }}>
                {resume.skills.filter((s) => s.value).map((skill) => (
                  <div key={skill.id} style={{ display: 'flex', gap: '6pt', fontSize: '9.5pt', alignItems: 'baseline' }}>
                    <span style={{ fontWeight: 700, color: ACCENT, minWidth: '80pt', fontFamily: 'Arial, sans-serif' }}>
                      {skill.label}
                    </span>
                    <span style={{ color: '#334155' }}>{skill.value}</span>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}

function SectionHeading({ title, accent }: { title: string; accent: string }) {
  return (
    <div style={{ marginBottom: '4mm', marginTop: '1mm' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8pt' }}>
        <div style={{ width: '4pt', height: '14pt', background: accent, borderRadius: '2pt', flexShrink: 0 }} />
        <h3 style={{
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
          fontSize: '9.5pt',
          color: accent,
          fontFamily: 'Arial, sans-serif',
          margin: 0,
        }}>
          {title}
        </h3>
      </div>
      <div style={{ height: '1px', background: '#e2e8f0', marginTop: '3pt' }} />
    </div>
  );
}
