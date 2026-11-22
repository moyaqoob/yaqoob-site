import { useEffect, useMemo, useState } from 'react';
import { usePosts } from './hooks/usePosts';
import { STATIC_POSTS } from './content/articles';
import { postPath } from './lib/utils';
import Sheet from './components/Sheet';
import ArticlePage from './components/ArticlePage';
import AuthModal from './components/AuthModal';
import EditorModal from './components/EditorModal';
import './App.css';
import './Sheet.css';
import './Article.css';

export default function App() {
  const { posts, published, loading, savePost, deletePost, fetchPosts } = usePosts();
  const allPublished = useMemo(() => {
    const ids = new Set(published.map((p) => p.id));
    const extras = STATIC_POSTS.filter((p) => !ids.has(p.id));
    return [...extras, ...published].sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    );
  }, [published]);
  const [authOpen, setAuthOpen] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editorUnlocked, setEditorUnlocked] = useState(false);
  const [path, setPath] = useState(window.location.pathname);

  useEffect(() => {
    const onPop = () => setPath(window.location.pathname);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = (to: string) => {
    window.history.pushState(null, '', to);
    setPath(window.location.pathname);
    if (to.includes('#')) {
      // let the page render, then jump to the anchor
      setTimeout(() => document.getElementById(to.split('#')[1])?.scrollIntoView(), 0);
    } else {
      window.scrollTo(0, 0);
    }
  };

  const slug = path.match(/^\/writings\/([^/]+)\/?$/)?.[1];
  const article = slug
    ? allPublished.find((p) => postPath(p) === `/writings/${slug}`) ?? null
    : null;

  const handleOpenEditor = () => {
    if (editorUnlocked) setEditorOpen(true);
    else setAuthOpen(true);
  };

  const handleAuthSuccess = () => {
    setEditorUnlocked(true);
    setAuthOpen(false);
    setEditorOpen(true);
  };

  return (
    <>
      {slug ? (
        <ArticlePage post={article} loading={loading} onNavigate={navigate} />
      ) : (
        <Sheet
          posts={allPublished}
          onNavigate={navigate}
          onOpenEditor={handleOpenEditor}
        />
      )}
      <AuthModal
        open={authOpen}
        onSuccess={handleAuthSuccess}
        onClose={() => setAuthOpen(false)}
      />
      <EditorModal
        open={editorOpen}
        posts={posts}
        onClose={() => setEditorOpen(false)}
        onSave={savePost}
        onDelete={deletePost}
        onRefresh={fetchPosts}
      />
    </>
  );
}
