import { Link } from 'react-router-dom';
import { posts } from '../data/blog';

export default function Blog() {
  return (
    <div className="container py-4">
      <h1 className="font-brand text-chocolate mb-4">📝 Blog</h1>
      <div className="row g-4">
        {posts.map((post) => (
          <div className="col-md-6" key={post.id}>
            <div className="card h-100 border-0 shadow-sm">
              <div className="card-body">
                <div className="fs-1 mb-2">{post.emoji}</div>
                <h5 className="fw-bold">{post.title}</h5>
                <p className="text-muted small">{post.excerpt}</p>
                <p className="text-muted" style={{ fontSize: '0.78rem' }}>{new Date(post.date).toLocaleDateString('es-CL')}</p>
                <Link to={`/blog/${post.id}`} className="btn btn-outline-chocolate btn-sm">Leer más →</Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
