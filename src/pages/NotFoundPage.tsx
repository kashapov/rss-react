import { Link } from 'react-router';

export function NotFoundPage() {
  return (
    <section aria-labelledby="not-found-heading">
      <h2 id="not-found-heading">Page not found</h2>
      <p>The page you are looking for does not exist.</p>
      <Link to="/">Back to catalog</Link>
    </section>
  );
}
