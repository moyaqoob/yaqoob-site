import { useState, type FC } from 'react';
import type { Post } from '../types/post';
import { postPath } from '../lib/utils';
import PdfViewerModal, { RESUME_URL, openResume } from './PdfViewerModal';
import { ABOUT, EXPERIENCE, PROFILE, PROJECTS, SKILL_GROUPS } from '../content/site';

interface SheetProps {
  posts: Post[];
  onNavigate: (path: string) => void;
  onOpenEditor: () => void;
}

const range = (start: string, end: string) => (start === end ? start : `${start} - ${end}`);

const Sheet: FC<SheetProps> = ({ posts, onNavigate, onOpenEditor }) => {
  const [pdfOpen, setPdfOpen] = useState(false);
  const mail = `mailto:${PROFILE.email}`;

  return (
    <main className="page">
      <article className="sheet" aria-label={`${PROFILE.fullName} portfolio`}>
        <nav className="topnav" aria-label="Primary navigation">
          <a className="active" href="#/">{PROFILE.fullName}</a>
          <a href="#writing">Writing</a>
          <a href="#about">About</a>
          <button type="button" className="topnav-right" onClick={onOpenEditor}>Editor</button>
        </nav>

        <header className="intro">
          <h1>{PROFILE.fullName}</h1>
          <p className="subname">{PROFILE.role}</p>
          <p className="summary">{PROFILE.summary}</p>
          <p className="quicklinks">
            Links:{' '}
            <a href={mail}>Email</a>{' '}
            <a href={PROFILE.github}>GitHub</a>{' '}
            <a href={PROFILE.linkedin}>LinkedIn</a>{' '}
            <a
              href={RESUME_URL}
              target="_blank"
              rel="noopener"
              onClick={(e) => openResume(e, () => setPdfOpen(true))}
            >
              Resume
            </a>
          </p>
          <img className="portrait" src={PROFILE.photo} alt={PROFILE.fullName} />
        </header>

        <section id="about">
          <h2>About</h2>
          <div className="copy">
            <p>{ABOUT.body}</p>
          </div>
        </section>

        <section>
          <h2>Experience</h2>
          <div className="entries">
            {EXPERIENCE.map((job) => (
              <div className="entry" key={job.id}>
                <p className="time">{range(job.start, job.end)}</p>
                <div>
                  <h3>{job.role}, {job.company}</h3>
                  <ul>
                    {job.bullets.slice(0, 3).map((b) => <li key={b}>{b}</li>)}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2>Selected Work</h2>
          <div className="entries">
            {PROJECTS.map((p) => (
              <div className="entry" key={p.id}>
                <div>
                  <h3><a href={p.href}>{p.name}</a></h3>
                  <p className="muted">{p.stack.join(', ')}</p>
                  <p>{p.oneLiner}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2>Skills</h2>
          <p className="skills">{SKILL_GROUPS.flatMap((g) => g.items).join(' / ')}</p>
        </section>

        <section id="writing">
          <h2>Writing</h2>
          <div className="links">
            {posts.length === 0 ? <span className="muted">Nothing published yet.</span> : null}
            {posts.map((p) => (
              <a
                key={p.id}
                href={postPath(p)}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(postPath(p));
                }}
              >
                {p.title || 'Untitled'}
              </a>
            ))}
          </div>
        </section>

        <section>
          <h2>Links</h2>
          <div className="links">
            <a href={mail}>{PROFILE.email}</a>
            <a href={PROFILE.github}>GitHub</a>
            <a href={PROFILE.linkedin}>LinkedIn</a>
          </div>
        </section>
      </article>
      <PdfViewerModal open={pdfOpen} onClose={() => setPdfOpen(false)} />
    </main>
  );
};

export default Sheet;
