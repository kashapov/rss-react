import { Link, useParams, useSearchParams } from 'react-router-dom';
import layout from '../layout/AppLayout.module.css';
import ui from '../styles/ui.module.css';

/** Placeholder detail route — fetch + loading UI in the detail slice. */
export function CharacterDetailPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();

  const closeTo = {
    pathname: '/',
    search: searchParams.toString(),
  };

  return (
    <div>
      <h2 className={layout.panelTitle}>Character {id}</h2>
      <p className={ui.muted}>Detail content comes next (Feature 4).</p>
      <p>
        <Link className={`${ui.button} ${ui.buttonGhost}`} to={closeTo}>
          Close
        </Link>
      </p>
    </div>
  );
}
