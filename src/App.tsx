import { lazy, Suspense } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AdminLayout } from "./components/AdminLayout";
import { Layout } from "./components/Layout";
import { experienceEnabled } from "./experience/flags";
import { Admin } from "./pages/admin/Admin";
import { ArticleDetail } from "./pages/ArticleDetail";
import { Articles } from "./pages/Articles";
import { Contact } from "./pages/Contact";
import { ExperienceDetail } from "./pages/ExperienceDetail";
import { Experiences } from "./pages/Experiences";
import { Home } from "./pages/Home";
import { LeadSelf } from "./pages/LeadSelf";
import { Live } from "./pages/Live";
import { ProjectDetail } from "./pages/ProjectDetail";
import { Projects } from "./pages/Projects";
import { Resume } from "./pages/Resume";

const XpLayout = lazy(() => import("./experience/shell/XpLayout"));
const XpLab = lazy(() => import("./pages/XpLab"));
const XpStageSandbox = lazy(() => import("./pages/XpStageSandbox"));

function PublicRoutes({ isXp }: { isXp: boolean }) {
  return (
    <>
      <Route index element={<Home />} />
      <Route path="projects" element={<Projects />} />
      <Route path="projects/:slug" element={<ProjectDetail />} />
      <Route path="experiences" element={<Experiences />} />
      <Route path="experiences/:slug" element={<ExperienceDetail />} />
      <Route path="lead-self" element={<LeadSelf />} />
      <Route path="resume" element={<Resume />} />
      <Route path="systems" element={<Live />} />
      <Route path="live" element={<Navigate to="/systems" replace />} />
      <Route path="contact" element={<Contact />} />
      <Route path="articles" element={<Articles />} />
      <Route path="articles/:slug" element={<ArticleDetail />} />
      {import.meta.env.DEV && isXp ? (
        <>
          <Route
            path="xp-lab"
            element={
              <Suspense fallback={null}>
                <XpLab />
              </Suspense>
            }
          />
          <Route
            path="xp-stage"
            element={
              <Suspense fallback={null}>
                <XpStageSandbox />
              </Suspense>
            }
          />
        </>
      ) : null}
      <Route path="*" element={<Navigate to="/" replace />} />
    </>
  );
}

export default function App() {
  const location = useLocation();
  const isXp = experienceEnabled(location.search);

  return (
    <Routes>
      <Route element={<AdminLayout />}>
        <Route path="admin" element={<Admin />} />
      </Route>
      {isXp ? (
        <Route
          element={
            <Suspense fallback={null}>
              <XpLayout />
            </Suspense>
          }
        >
          {PublicRoutes({ isXp: true })}
        </Route>
      ) : (
        <Route element={<Layout />}>{PublicRoutes({ isXp: false })}</Route>
      )}
    </Routes>
  );
}
