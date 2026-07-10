import { Link, useParams } from 'react-router-dom';
import { posts } from '../data/blog';

export default function BlogDetalle() {
  const { id } = useParams();
  const post = posts.find((p) => p.id === id);

  if (!post) {
    return (
      <div className="container py-5 text-center">
        <p className="text-muted">Artículo no encontrado.</p>
        <Link to="/blog" className="btn btn-chocolate">Volver al blog</Link>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <Link to="/blog" className="small text-chocolate text-decoration-none">← Volver al blog</Link>
      <div className="bg-white rounded shadow-sm p-4 mt-3 mx-auto" style={{ maxWidth: 720 }}>
        <div className="fs-1 mb-2">{post.emoji}</div>
        <h1 className="font-brand text-chocolate">{post.title}</h1>
        <p className="text-muted small">{new Date(post.date).toLocaleDateString('es-CL')}</p>
        <p>{post.content}</p>
      </div>
    </div>
  );
}
