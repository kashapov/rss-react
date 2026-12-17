import { Link } from 'react-router-dom';
import layout from '../layout/AppLayout.module.css';
import ui from '../styles/ui.module.css';

export function NotFoundPage() {
  return (
    <main className={layout.main}>
      <h1 className={layout.panelTitle}>404 — Page not found</h1>
      <p>This route does not exist in the Character Catalog.</p>
      <p>
        <Link className={ui.button} to="/?page=1">
          Back to Home
        </Link>
      </p>
    </main>
  );
}
