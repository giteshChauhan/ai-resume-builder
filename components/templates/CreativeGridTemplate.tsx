'use client';

import { Globe, Mail, MapPin, Phone } from 'lucide-react';
import localFont from 'next/font/local';
import type { TemplateProps } from './types';

const YELLOW = '#ffde32';
const INK = '#121212';
const HAND = '"Ubuntu Sans", "Trebuchet MS", sans-serif';
const pacifico = localFont({
  src: '../../public/fonts/Pacifico-Regular.ttf',
  weight: '400',
  style: 'normal',
  display: 'swap',
});
const caveat = localFont({
  src: '../../public/fonts/Caveat-Variable.ttf',
  weight: '400 700',
  style: 'normal',
  display: 'swap',
});

export default function CreativeGridTemplate({ resume, breakStyle, GapZone, gapProps }: TemplateProps) {
  const firstName = resume.name.trim().split(/\s+/)[0] ?? '';
  const restOfName = resume.name.trim().split(/\s+/).slice(1).join(' ');
  const softwareLogos = resume.softwareLogos ?? [];
  const photoSize = (resume.photoSize ?? 100) / 100;
  const photoZoom = resume.photoZoom ?? 100;
  const photoPosition = `${resume.photoPositionX ?? 50}% ${resume.photoPositionY ?? 50}%`;
  const shortBio = shorten(resume.summary, 170);
  const compactSkills = resume.skills
    .flatMap((skill) => skill.value.split(',').map((value) => value.trim()).filter(Boolean))
    .slice(0, 6);
  const contacts = [
    { value: resume.contact.email, Icon: Mail },
    { value: resume.contact.phone, Icon: Phone },
    { value: resume.contact.location, Icon: MapPin },
    { value: resume.contact.linkedin || resume.contact.website || resume.contact.github, Icon: Globe },
  ].filter((item) => item.value).slice(0, 3);

  return (
    <div
      id="resume-preview"
      className="resume-template-creative-grid bg-white shadow-2xl mx-auto"
      style={{
        width: '210mm', height: '297mm', padding: '8mm', boxSizing: 'border-box', color: INK,
        fontFamily: 'Arial, Helvetica, sans-serif', overflow: 'hidden',
        backgroundColor: '#f8f8f5',
        backgroundImage: 'linear-gradient(#dfe3df 0.25mm, transparent 0.25mm), linear-gradient(90deg, #dfe3df 0.25mm, transparent 0.25mm)',
        backgroundSize: '8mm 8mm',
      }}
    >
      <div style={{ height: '100%', border: '0.45mm solid #1b1b1b', borderRadius: '5mm', display: 'grid', gridTemplateColumns: '78mm 1fr' }}>
        <aside style={{ borderRight: '0.45mm solid #1b1b1b', display: 'grid', gridTemplateRows: '50mm 105mm 50mm 1fr', minHeight: 0 }}>
          <section style={{ padding: '7mm 7mm 3mm', position: 'relative' }}>
            <h1 className={caveat.className} style={{ margin: 0, fontSize: '43pt', lineHeight: 0.76, fontWeight: 500, transform: 'rotate(-5deg)', letterSpacing: '-0.04em' }}>
              <span style={{ display: 'block' }}>{firstName}</span>
              <span style={{ display: 'block', marginLeft: '12mm' }}>{restOfName}</span>
            </h1>
            <p style={{ margin: '7mm 2mm 0 0', textAlign: 'right', fontSize: '12pt', lineHeight: 1.2 }}>.{resume.title}.</p>
          </section>

          <section style={{ position: 'relative', overflow: 'hidden', padding: '2mm 4mm 0' }}>
            {resume.photo ? (
              <div style={{ position: 'absolute', left: '5%', bottom: 0, width: '90%', height: '96%', overflow: 'hidden', transform: `scale(${photoSize})`, transformOrigin: 'center bottom', filter: 'drop-shadow(1mm 1mm 0 white) drop-shadow(-1mm -1mm 0 white)' }}>
                <div style={{ width: '100%', height: '100%', backgroundImage: `url(${resume.photo})`, backgroundRepeat: 'no-repeat', backgroundPosition: photoPosition, backgroundSize: photoZoom === 100 ? 'contain' : `${photoZoom}% auto` }} />
              </div>
            ) : (
              <div style={{ width: '56mm', height: '82mm', margin: '8mm auto 0', borderRadius: '45% 55% 38% 42%', background: '#202020', border: '1.4mm solid white', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontFamily: HAND, fontSize: '25pt', transform: 'rotate(-3deg)' }}>
                {resume.name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase()}
              </div>
            )}
            <HandArrow style={{ position: 'absolute', right: '2mm', top: '8mm', rotate: '45deg' }} />
          </section>

          <section style={{ borderTop: '0.45mm solid #1b1b1b', padding: '0 7mm 4mm', textAlign: 'center' }}>
            <TapeHeading rotate={2} style={{ marginTop: '-5mm', left: '10%' }}>Personal Bio</TapeHeading>
            <p style={{ margin: '6mm auto 0', maxWidth: '57mm', fontSize: '10pt', lineHeight: 1.4, fontWeight: 600 }}>{shortBio}</p>
          </section>

          <section style={{ borderTop: '0.45mm solid #1b1b1b', padding: '0 7mm 5mm', minHeight: 0 }}>
            <GapZone section="skills" {...gapProps} />
            <div style={breakStyle('skills')}>
              <TapeHeading rotate={-5} style={{ marginTop: '-5mm', left: '30%' }}>Skills</TapeHeading>
              <ul style={{ margin: '7mm 0 0', paddingLeft: '5mm', fontSize: '9.2pt', lineHeight: 1.45 }}>
                {compactSkills.map((skill, index) => (
                  <li key={`${skill}-${index}`} style={{ marginBottom: '2mm' }}>
                    {skill}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </aside>

        <main style={{ display: 'grid', gridTemplateRows: '112mm 70mm 34mm 1fr', minHeight: 0 }}>
          <section style={{ padding: '0 8mm 5mm', minHeight: 0 }}>
            <GapZone section="workExperience" {...gapProps} />
            <div style={breakStyle('workExperience')}>
              <TapeHeading rotate={-3} style={{ marginTop: '-5mm', left: '30%' }}>Experience</TapeHeading>
              <div style={{ marginTop: '5mm' }}>
                {resume.workExperience.slice(0, 3).map((work, index) => (
                  <div key={work.id}>
                    {index > 0 && <GapZone section={work.id} {...gapProps} />}
                    <TimelineItem
                      date={[work.endDate, work.startDate].filter(Boolean).join('\n')}
                      title={[work.role, work.company].filter(Boolean).join(' | ')}
                      text={shorten(work.bullets.find(Boolean) ?? '', 125)}
                      style={index > 0 ? breakStyle(work.id) : undefined}
                    />
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section style={{ borderTop: '0.45mm solid #1b1b1b', padding: '0 8mm 4mm', minHeight: 0 }}>
            <GapZone section="education" {...gapProps} />
            <div style={breakStyle('education')}>
              <TapeHeading rotate={3} style={{ marginTop: '-5mm', left: '30%' }}>Education</TapeHeading>
              <div style={{ marginTop: '5mm' }}>
                {resume.education.slice(0, 2).map((education, index) => (
                  <div key={education.id}>
                    {index > 0 && <GapZone section={education.id} {...gapProps} />}
                    <TimelineItem
                      date={[education.endDate, education.startDate].filter(Boolean).join('\n') || '—'}
                      title={[education.degree, education.field].filter(Boolean).join(' in ')}
                      text={shorten(`${education.institution}${education.cgpa ? ` · CGPA ${education.cgpa}` : ''}`, 100)}
                      style={index > 0 ? breakStyle(education.id) : undefined}
                    />
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section style={{ borderTop: '0.45mm solid #1b1b1b', padding: '0 7mm 3mm', minHeight: 0 }}>
            <TapeHeading rotate={2} style={{ marginTop: '-5mm',left: '30%' }}>Softwares</TapeHeading>
            <div style={{ display: 'flex', alignItems: 'center', gap: '3mm', marginTop: '4mm', minHeight: '16mm', overflow: 'hidden' }}>
              {softwareLogos.length > 0 ? softwareLogos.slice(0, 6).map((software) => (
                <div key={software.id} style={{ width: '15mm', textAlign: 'center', flexShrink: 0 }}>
                  <div style={{ width: '13mm', height: '13mm', margin: '0 auto', borderRadius: '3mm', background: software.image ? `white url(${software.image}) center / contain no-repeat` : '#202020', border: '0.35mm solid #222', boxShadow: '0.8mm 0.8mm 0 rgba(0,0,0,.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 800, fontSize: '8pt' }}>
                    {!software.image && software.name.slice(0, 2).toUpperCase()}
                  </div>
                  <span style={{ display: 'block', marginTop: '.8mm', fontSize: '6.5pt', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{software.name}</span>
                </div>
              )) : (
                <span style={{ fontFamily: HAND, color: '#555', fontSize: '9pt' }}>Add your software logos in the editor</span>
              )}
            </div>
          </section>

          <section style={{ borderTop: '0.45mm solid #1b1b1b', display: 'grid', gridTemplateColumns: '37mm 1fr', alignItems: 'center', padding: '4mm 7mm' }}>
            <p className={caveat.className} style={{ margin: 0, fontSize: '30pt', fontWeight: 500, lineHeight: 0.85, transform: 'rotate(-3deg)' }}>Contact<br />me!</p>
            <div className='d-flex flex-wrap'>
              {contacts.map(({ value, Icon }) => (
                <div key={value} className="my-3" style={{ display: 'flex', alignItems: 'center', gap: '2mm', minWidth: 0 }}>
                  <Icon height={18} />
                  <span style={{ fontSize: '10pt', overflowWrap: 'anywhere' }}>{value}</span>
                </div>
              ))}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}

function TapeHeading({ children, rotate = 0, style }: { children: React.ReactNode; rotate?: number; style?: React.CSSProperties }) {
  return (
    <h3 className={caveat.className} style={{ position: 'relative', zIndex: 2, display: 'table', margin: 0, padding: '1.8mm 6mm 2.2mm', background: YELLOW, fontSize: '19pt', letterSpacing: '0', lineHeight: 1.15, fontWeight: 500, transform: `rotate(${rotate}deg)`, boxShadow: '0 .6mm 0 rgba(0,0,0,.08)', ...style }}>
      {children}
    </h3>
  );
}

function TimelineItem({ date, title, text, style }: { date: string; title: string; text: string; style?: React.CSSProperties }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '18mm 1fr', gap: '3mm', marginBottom: '5mm', ...style }}>
      <p style={{ margin: 0, whiteSpace: 'pre-line', fontSize: '9pt', lineHeight: 1.18, fontWeight: 700, textAlign: 'right' }}>{date}</p>
      <div>
        <h4 style={{ margin: 0, fontSize: '10pt', lineHeight: 1.15 }}>{title}</h4>
        <p style={{ margin: '1.5mm 0 0', fontSize: '8.4pt', lineHeight: 1.3 }}>{text}</p>
      </div>
    </div>
  );
}

function HandArrow({ style }: { style?: React.CSSProperties }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 80 80" style={{ width: '23mm', height: '23mm', ...style }}>
      <path d="M69 69 C73 37 59 17 27 18" fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
      <path d="M38 9 L26 18 L37 27" fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function shorten(value: string, limit: number): string {
  const normalized = value.replace(/\s+/g, ' ').trim();
  if (normalized.length <= limit) return normalized;
  return `${normalized.slice(0, limit).replace(/[,;:\s]+$/, '')}…`;
}
