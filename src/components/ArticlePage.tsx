import { useEffect, type FC } from 'react';
import type { Post } from '../types/post';
import { PROFILE } from '../content/site';
import { formatDate } from '../lib/utils';

interface ArticlePageProps {
  post: Post | null;
  loading: boolean;
  onNavigate: (path: string) => void;
}

const readingMinutes = (html: string) =>
  Math.max(1, Math.round(html.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length / 220));

const ArticlePage: FC<ArticlePageProps> = ({ post, loading, onNavigate }) => {
  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = post ? `${post.title} — ${PROFILE.fullName}` : PROFILE.fullName;
    return () => {
      document.title = `${PROFILE.fullName} — ${PROFILE.role}`;
    };
  }, [post]);

  const go = (path: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <div className="ar">
      <header className="ar-bar">
        <a className="ar-brand" href="/" onClick={go('/')}>{PROFILE.fullName}</a>
        <a href="/#writing" onClick={go('/#writing')}>All writing</a>
      </header>
      <article className="ar-wrap">
        {post ? (
          <>
            <div className="ar-kicker">{post.category || 'note'}</div>
            <h1 className="ar-title">{post.title || 'Untitled'}</h1>
            {post.excerpt ? <p className="ar-dek">{post.excerpt}</p> : null}
            <div className="ar-author">
              <img src={PROFILE.photo} alt="" />
              <div>
                <b>{PROFILE.fullName}</b>
                <span>{formatDate(post.created_at)} · {readingMinutes(post.content || '')} min read</span>
              </div>
            </div>
            <div className="ar-body" dangerouslySetInnerHTML={{ __html: post.content || '' }} />
            <div className="ar-foot">
              <a href="/#writing" onClick={go('/#writing')}>← More writing</a>
            </div>
          </>
        ) : (
          <p className="ar-dek">{loading ? 'Loading…' : 'This post could not be found.'}</p>
        )}
      </article>
    </div>
  );
};

export default ArticlePage;
