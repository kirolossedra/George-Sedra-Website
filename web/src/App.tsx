import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import EngineeringPage from './pages/EngineeringPage';
import HomePage from './pages/HomePage';
import NotFoundPage from './pages/NotFoundPage';
import RealEstatePage from './pages/RealEstatePage';
import DatabaseCheckerPage from './pages/DatabaseCheckerPage';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="engineering" element={<EngineeringPage />} />
        <Route path="real-estate" element={<RealEstatePage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="contact" element={<ContactPage />} />
        <Route path="database-checker" element={<DatabaseCheckerPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
