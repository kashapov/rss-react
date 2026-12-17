import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppLayout } from './layout/AppLayout.tsx';
import { AboutPage } from './pages/AboutPage.tsx';
import { CharacterDetailPage } from './pages/CharacterDetailPage.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { NotFoundPage } from './pages/NotFoundPage.tsx';
import ui from './styles/ui.module.css';
import { getRouterBasename } from './utils/routerBasename.ts';

function DetailEmptyState() {
  return <p className={ui.muted}>Select a character to see details.</p>;
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<AppLayout />}>
        <Route element={<HomePage />}>
          <Route index element={<DetailEmptyState />} />
          <Route path="character/:id" element={<CharacterDetailPage />} />
        </Route>
        <Route path="about" element={<AboutPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export function App() {
  return (
    <BrowserRouter basename={getRouterBasename()}>
      <AppRoutes />
    </BrowserRouter>
  );
}
