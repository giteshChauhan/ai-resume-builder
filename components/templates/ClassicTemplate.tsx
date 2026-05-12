'use client';

/**
 * Classic Template
 * ─────────────────
 * Clean, ATS-friendly single-column layout with a centered header,
 * full-width horizontal rules for section dividers, and standard
 * disc bullet lists.
 *
 * This is the reference implementation.  Copy it as a starting point
 * for your own template (see CONTRIBUTING.md → Adding a Template).
 */

import type { TemplateProps } from './types';

export default function ClassicTemplate({ resume, breakStyle, GapZone, gapProps }: TemplateProps) {
  return (
    <div
      id="resume-preview"
      className="bg-white shadow-2xl mx-auto font-sans text-gray-900"
      style={{ width: '210mm', minHeight: '297mm', padding: '18mm 20mm', fontSize: '10.5pt', lineHeight: '1.4' }}
    >
      {/* ── Header ── */}
      <div className="text-center mb-2">
        <h1
          className="font-bold tracking-widest uppercase"
          style={{ fontSize: '22pt', letterSpacing: '0.12em' }}
        >
          {resume.name}
        </h1>
        <h2 className="font-bold mt-0.5" style={{ fontSize: '12pt' }}>
          {resume.title}
        </h2>
      </div>

      {/* ── Contact ── */}
      <div className="text-center mb-2" style={{ fontSize: '9pt' }}>
        <div className="flex flex-wrap justify-center gap-x-5 gap-y-0.5">
          {resume.contact.email    && <span>{resume.contact.email}</span>}
          {resume.contact.phone    && <span>{resume.contact.phone}</span>}
          {resume.contact.linkedin && <span>{resume.contact.linkedin}</span>}
          {resume.contact.github   && <span>{resume.contact.github}</span>}
          {resume.contact.website  && <span>{resume.contact.website}</span>}
          {resume.contact.location && <span>{resume.contact.location}</span>}
        </div>
      </div>

      <hr className="border-gray-900 mb-3" />

      {/* ── Summary ── */}
      {resume.summary && (
        <p className="italic mb-4 text-justify leading-relaxed" style={{ fontSize: '9.5pt' }}>
          {resume.summary}
        </p>
      )}

      {/* ── Work Experience ── */}
      {resume.workExperience.length > 0 && (
        <>
          <GapZone section="workExperience" {...gapProps} />
          <section className="mb-4" style={breakStyle('workExperience')}>
            <SectionHeader title="WORK EXPERIENCE" />
            {resume.workExperience.map((we, idx) => (
              <div key={we.id}>
                {idx > 0 && <GapZone section={we.id} {...gapProps} />}
                <div className="mb-3" style={idx > 0 ? breakStyle(we.id) : {}}>
                  <div className="flex justify-between items-baseline">
                    <div style={{ fontSize: '11pt' }}>
                      <span className="font-bold">{we.company}</span>
                      {we.role && <span className="font-normal"> — {we.role}</span>}
                    </div>
                    <span className="text-right" style={{ fontSize: '9pt' }}>{we.location}</span>
                  </div>
                  <p className="text-gray-600 mb-1" style={{ fontSize: '9pt' }}>
                    {we.startDate}{we.endDate ? ` – ${we.endDate}` : ''}
                  </p>
                  <ul className="list-disc list-outside space-y-0.5" style={{ marginLeft: '1.1em' }}>
                    {we.bullets.filter(Boolean).map((b, i) => (
                      <li key={i} style={{ fontSize: '9.5pt' }}>{b}</li>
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
          <section className="mb-4" style={breakStyle('projects')}>
            <SectionHeader title="PROJECTS" />
            {resume.projects.map((proj, idx) => (
              <div key={proj.id}>
                {idx > 0 && <GapZone section={proj.id} {...gapProps} />}
                <div className="mb-3" style={idx > 0 ? breakStyle(proj.id) : {}}>
                  <div className="flex justify-between items-baseline">
                    <span className="font-bold" style={{ fontSize: '11pt' }}>{proj.name}</span>
                    <span style={{ fontSize: '9pt' }}>
                      {proj.startDate}{proj.endDate ? ` – ${proj.endDate}` : ''}
                    </span>
                  </div>
                  {proj.link && (
                    <p style={{ fontSize: '8.5pt', color: '#64748b' }}>{proj.link}</p>
                  )}
                  <ul className="list-disc list-outside space-y-0.5 mt-1" style={{ marginLeft: '1.1em' }}>
                    {proj.bullets.filter(Boolean).map((b, i) => (
                      <li key={i} style={{ fontSize: '9.5pt' }}>{b}</li>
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
          <section className="mb-4" style={breakStyle('education')}>
            <SectionHeader title="EDUCATION" />
            {resume.education.map((edu, idx) => (
              <div key={edu.id}>
                {idx > 0 && <GapZone section={edu.id} {...gapProps} />}
                <div className="mb-2" style={idx > 0 ? breakStyle(edu.id) : {}}>
                  <div className="flex justify-between items-baseline">
                    <div style={{ fontSize: '11pt' }}>
                      <span className="font-bold">{edu.institution}</span>
                      {(edu.degree || edu.field) && (
                        <span className="font-normal">
                          {' '}— {edu.degree}{edu.field ? `, ${edu.field}` : ''}
                        </span>
                      )}
                    </div>
                    {(edu.startDate || edu.endDate) && (
                      <span style={{ fontSize: '9pt' }}>
                        {edu.startDate}{edu.endDate ? ` – ${edu.endDate}` : ''}
                      </span>
                    )}
                  </div>
                  {edu.cgpa && (
                    <p style={{ fontSize: '9.5pt' }}>CGPA: {edu.cgpa}</p>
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
          <section className="mb-4" style={breakStyle('skills')}>
            <SectionHeader title="SKILLS" />
            <ul className="list-disc list-outside space-y-0.5" style={{ marginLeft: '1.1em' }}>
              {resume.skills.filter((s) => s.value).map((skill) => (
                <li key={skill.id} style={{ fontSize: '9.5pt' }}>
                  <span className="font-semibold">{skill.label}:</span> {skill.value}
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </div>
  );
}

function SectionHeader({ title }: { title: string }) {
  return (
    <div className="mb-1.5">
      <h3 className="font-bold uppercase" style={{ fontSize: '10.5pt' }}>{title}</h3>
      <hr className="border-gray-900" />
    </div>
  );
}
