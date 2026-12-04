import { HashRouter, Navigate, Outlet, Route, Routes, useParams } from 'react-router-dom';
import Layout from './components/Layout';
import { CourseContext } from './lib/course-context';
import { getCourse } from './courses';
import Home from './pages/Home';
import CoursePage from './pages/CoursePage';
import WorldPage from './pages/WorldPage';
import LessonPage from './pages/LessonPage';
import BossPage from './pages/BossPage';
import Profile from './pages/Profile';

function CourseRoute() {
  const { course } = useParams();
  const c = getCourse(course);
  if (!c) return <Navigate to="/" replace />;
  return <CourseContext.Provider value={c}><Outlet /></CourseContext.Provider>;
}

export const AppRoutes = () => (
  <Routes>
    <Route element={<Layout />}>
      <Route index element={<Home />} />
      <Route path="c/:course" element={<CourseRoute />}>
        <Route index element={<CoursePage />} />
        <Route path="w/:world" element={<WorldPage />} />
        <Route path="l/:world/:idx" element={<LessonPage />} />
        <Route path="jefe" element={<BossPage />} />
      </Route>
      <Route path="perfil" element={<Profile />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Route>
  </Routes>
);

export default function App() {
  return <HashRouter><AppRoutes /></HashRouter>;
}
