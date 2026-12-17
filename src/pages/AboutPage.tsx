import layout from '../layout/AppLayout.module.css';
import ui from '../styles/ui.module.css';

export function AboutPage() {
  return (
    <main className={layout.main}>
      <h1 className={layout.panelTitle}>About</h1>
      <p>
        Built by <strong>kashapov</strong> as Task 2 (Routing) for the RS School React course.
      </p>
      <p>
        Course:{' '}
        <a
          className={ui.link}
          href="https://rs.school/courses/reactjs"
          target="_blank"
          rel="noreferrer"
        >
          RS School React
        </a>
      </p>
    </main>
  );
}
