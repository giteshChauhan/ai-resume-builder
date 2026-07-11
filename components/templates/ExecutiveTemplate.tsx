'use client';

import { CodeXml, Globe, Link, Mail, MapPin, Phone } from 'lucide-react';
import type { TemplateProps } from './types';

const NAVY = '#203a5b';
const INK = '#172033';
const MUTED = '#536172';

export default function ExecutiveTemplate({ resume, breakStyle, GapZone, gapProps }: TemplateProps) {
  const photoSize = (resume.photoSize ?? 100) / 100;
  const photoZoom = (resume.photoZoom ?? 100) / 100;
  const photoPositionX = resume.photoPositionX ?? 50;
  const photoPositionY = resume.photoPositionY ?? 50;
  const initials = resume.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  const contacts = [
    { value: resume.contact.phone, icon: Phone },
    { value: resume.contact.email, icon: Mail },
    { value: resume.contact.linkedin, icon: Link },
    { value: resume.contact.github, icon: CodeXml },
    { value: resume.contact.website, icon: Globe },
    { value: resume.contact.location, icon: MapPin },
  ].filter((item) => item.value);

  return (
    <div
      id="resume-preview"
      className="resume-template-executive bg-white shadow-2xl mx-auto"
      style={{ width: '210mm', minHeight: '297mm', color: INK, fontFamily: 'Arial, Helvetica, sans-serif', boxSizing: 'border-box' }}
    >
      <header style={{ height: '60mm', position: 'relative', overflow: 'hidden' }}>
        <div style={{ padding: '11mm 0 0 13mm', width: '112mm', position: 'relative', zIndex: 2 }}>
          <h1 style={{ margin: 0, textTransform: 'uppercase', letterSpacing: '0.055em', lineHeight: 0.96 }}>
            {resume.name.split(/\s+/).map((part, index) => (
              <span key={`${part}-${index}`} style={{ display: 'block', fontSize: index === 0 ? '22pt' : '23pt', fontWeight: index === 0 ? 300 : 800, color: NAVY }}>
                {part}
              </span>
            ))}
          </h1>
          {resume.title && <p style={{ margin: '3mm 0 0', fontSize: '10.5pt', fontWeight: 600, letterSpacing: '0.05em', color: '#111' }}>{resume.title}</p>}
        </div>

        <div style={{ position: 'absolute', right: 0, top: 0, width: '94mm', height: '58mm', background: NAVY, borderBottomLeftRadius: '30mm' }} />
        <div style={{
          position: 'absolute', zIndex: 2, right: '20mm', top: '7mm', width: '46mm', height: '46mm', borderRadius: '50%',
          border: '1.4mm solid white', background: '#e5ebf0', display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: NAVY, fontWeight: 800, fontSize: '25pt', letterSpacing: '0.08em', boxShadow: '0 1mm 2mm rgba(15, 23, 42, .12)',
          overflow: 'hidden', transform: `scale(${photoSize})`, transformOrigin: 'center',
        }} aria-label={`${resume.name} portrait placeholder`}>
          {resume.photo ? (
            <div style={{
              position: 'absolute', inset: 0,
              backgroundImage: `url(${resume.photo})`, backgroundRepeat: 'no-repeat', backgroundSize: 'cover',
              backgroundPosition: `${photoPositionX}% ${photoPositionY}%`,
              transform: `scale(${photoZoom})`,
              transformOrigin: `${photoPositionX}% ${photoPositionY}%`,
            }} />
          ) : (initials || 'CV')}
        </div>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: '74mm 1fr', alignItems: 'stretch', minHeight: '237mm' }}>
        <aside style={{ background: NAVY, color: 'white', borderTopRightRadius: '30mm', padding: '12mm 10mm 8mm 12mm' }}>
          {resume.summary && (
            <section style={{ marginBottom: '5mm' }}>
              <SideHeading>About Me</SideHeading>
              <p style={{ margin: 0, fontSize: '6.7pt', lineHeight: 1.3, color: '#eef3f8' }}>{resume.summary}</p>
            </section>
          )}

          {contacts.length > 0 && (
            <section style={{ marginBottom: '5mm' }}>
              <SideHeading>Contact</SideHeading>
              <div style={{ display: 'grid', gap: '2mm' }}>
                {contacts.map(({ value, icon: Icon }, index) => (
                  <div key={`${value}-${index}`} style={{ display: 'flex', alignItems: 'center', gap: '2.5mm', minWidth: 0 }}>
                    <span style={{ width: '4.2mm', height: '4.2mm', borderRadius: '1mm', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'white', color: NAVY, flexShrink: 0 }}>
                      <Icon size={9} strokeWidth={2.5} />
                    </span>
                    <span style={{ fontSize: '6.4pt', lineHeight: 1.15, overflowWrap: 'anywhere' }}>{value}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {resume.skills.length > 0 && (
            <>
              <GapZone section="skills" {...gapProps} />
              <section style={{ ...breakStyle('skills') }}>
                <SideHeading>Skills</SideHeading>
                <div style={{ display: 'grid', gap: '2.2mm' }}>
                  {resume.skills.filter((skill) => skill.value).map((skill) => (
                    <div key={skill.id}>
                      <p style={{ margin: '0 0 .5mm', fontSize: '7pt', fontWeight: 700 }}>{skill.label}</p>
                      <p style={{ margin: 0, color: '#e5edf5', fontSize: '6.3pt', lineHeight: 1.25 }}>{skill.value}</p>
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}
        </aside>

        <main style={{ padding: '10mm 10mm 8mm 9mm', minWidth: 0 }}>
          {resume.workExperience.length > 0 && (
            <>
              <GapZone section="workExperience" {...gapProps} />
              <section style={{ ...breakStyle('workExperience'), marginBottom: '3mm' }}>
                <MainHeading>Experience</MainHeading>
                {resume.workExperience.map((work, index) => (
                  <div key={work.id}>
                    {index > 0 && <GapZone section={work.id} {...gapProps} />}
                    <div style={{ ...(index > 0 ? breakStyle(work.id) : {}), marginBottom: '2.4mm' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '4mm', alignItems: 'baseline' }}>
                        <div style={{ minWidth: 0 }}>
                          <p style={{ margin: 0, fontSize: '7.2pt', fontWeight: 700 }}>{work.role}</p>
                          <p style={{ margin: '.3mm 0 0', fontSize: '8.5pt', fontWeight: 800 }}>{work.company}</p>
                        </div>
                        <span style={{ fontSize: '6.7pt', fontWeight: 700, whiteSpace: 'nowrap' }}>{work.startDate}{work.endDate ? ` – ${work.endDate}` : ''}</span>
                      </div>
                      {work.location && <p style={{ margin: '.4mm 0 0', fontSize: '6.5pt', color: MUTED }}>{work.location}</p>}
                      <BulletList bullets={work.bullets} />
                    </div>
                  </div>
                ))}
              </section>
            </>
          )}

          {resume.projects.length > 0 && (
            <>
              <GapZone section="projects" {...gapProps} />
              <section style={{ ...breakStyle('projects'), marginBottom: '3mm' }}>
                <MainHeading>Projects</MainHeading>
                {resume.projects.map((project, index) => (
                  <div key={project.id}>
                    {index > 0 && <GapZone section={project.id} {...gapProps} />}
                    <div style={{ ...(index > 0 ? breakStyle(project.id) : {}), marginBottom: '2.4mm' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '4mm' }}>
                        <p style={{ margin: 0, fontSize: '8.3pt', fontWeight: 800 }}>{project.name}</p>
                        <span style={{ fontSize: '6.7pt', fontWeight: 700, whiteSpace: 'nowrap' }}>{project.startDate}{project.endDate ? ` – ${project.endDate}` : ''}</span>
                      </div>
                      {project.link && <p style={{ margin: '.8mm 0 0', fontSize: '7.2pt', color: MUTED }}>{project.link}</p>}
                      <BulletList bullets={project.bullets} />
                    </div>
                  </div>
                ))}
              </section>
            </>
          )}

          {resume.education.length > 0 && (
            <>
              <GapZone section="education" {...gapProps} />
              <section style={{ ...breakStyle('education') }}>
                <MainHeading>Education</MainHeading>
                {resume.education.map((education, index) => (
                  <div key={education.id}>
                    {index > 0 && <GapZone section={education.id} {...gapProps} />}
                    <div style={{ ...(index > 0 ? breakStyle(education.id) : {}), marginBottom: '3mm' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '4mm' }}>
                        <p style={{ margin: 0, fontSize: '8.3pt', fontWeight: 800 }}>{education.institution}</p>
                        {(education.startDate || education.endDate) && <span style={{ fontSize: '6.7pt', fontWeight: 700, whiteSpace: 'nowrap' }}>{education.startDate}{education.endDate ? ` – ${education.endDate}` : ''}</span>}
                      </div>
                      <p style={{ margin: '.5mm 0 0', fontSize: '7pt', color: MUTED }}>
                        {[education.degree, education.field].filter(Boolean).join(' in ')}{education.cgpa ? ` · CGPA ${education.cgpa}` : ''}
                      </p>
                    </div>
                  </div>
                ))}
              </section>
            </>
          )}
        </main>
      </div>
    </div>
  );
}

function SideHeading({ children }: { children: React.ReactNode }) {
  return <h3 style={{ margin: '0 0 2mm', fontSize: '10pt', letterSpacing: '0.04em', fontWeight: 800 }}>{children}</h3>;
}

function MainHeading({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ height: '7mm', border: '0.4mm solid #aebbc3', borderRadius: '4mm', display: 'flex', alignItems: 'center', padding: '0 3mm', marginBottom: '2.2mm' }}>
      <h3 style={{ margin: 0, fontSize: '9.5pt', letterSpacing: '0.06em', color: NAVY }}>{children}</h3>
    </div>
  );
}

function BulletList({ bullets }: { bullets: string[] }) {
  return (
    <ul style={{ margin: '.8mm 0 0', paddingLeft: '4mm', fontSize: '6.7pt', lineHeight: 1.25, color: '#344052' }}>
      {bullets.filter(Boolean).map((bullet, index) => <li key={index} style={{ marginBottom: '.35mm' }}>{bullet}</li>)}
    </ul>
  );
}
