import { useState, type FC } from 'react';
import PdfViewerModal, { RESUME_URL, openResume } from './PdfViewerModal';
import { PROFILE } from '../content/site';

const Hero: FC = () => {
  const [pdfOpen, setPdfOpen] = useState(false);

  return (
    <section id="hero" className="hero" aria-labelledby="hero-title">
      <div className="hero-text">
        <h1 id="hero-title" className="hero-title">{PROFILE.fullName}</h1>
        <p className="hero-role">{PROFILE.role} · {PROFILE.company}</p>
        <p className="hero-lead">{PROFILE.summary}</p>
        <nav className="hero-links" aria-label="Links">
          <a href={`mailto:${PROFILE.email}`}>Email</a>
          <a href={PROFILE.github} target="_blank" rel="noreferrer">GitHub</a>
          <a href={PROFILE.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
          <a href="#writing">Writing</a>
          <a
            href={RESUME_URL}
            target="_blank"
            rel="noopener"
            onClick={(e) => openResume(e, () => setPdfOpen(true))}
          >
            Resume
          </a>
        </nav>
      </div>
      <div className="avatar-wrap">
        <img
          src={PROFILE.photo}
          alt={`${PROFILE.fullName} profile photo`}
          className="avatar"
          width={400}
          height={500}
          fetchPriority="high"
        />
        <div className="status-dot-wrap">
          <span className="status-dot" />
          <div className="status-tip">
            <div className="status-tip-title">{PROFILE.statusTitle}</div>
            <div className="status-tip-body">{PROFILE.statusDetail}</div>
          </div>
        </div>
      </div>
      <PdfViewerModal open={pdfOpen} onClose={() => setPdfOpen(false)} />
    </section>
  );
};

export default Hero;
