import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AdminLayout } from '@/app/layouts/AdminLayout';
import { AuthLayout } from '@/app/layouts/AuthLayout';
import { MainLayout } from '@/app/layouts/MainLayout';
import { ShowcaseLayout } from '@/app/layouts/ShowcaseLayout';
import { GuestRoute, ProtectedRoute } from '@/app/routes/ProtectedRoute';
import { Card } from '@/components/ui';
import { ChangePasswordPage } from '@/modules/auth/pages/ChangePasswordPage';
import { UsersPage } from '@/modules/administration/pages/UsersPage';
import { LoginPage } from '@/modules/auth/pages/LoginPage';
import { ProjectMeetingPage } from '@/modules/projects/pages/ProjectMeetingPage';

function PlaceholderView({ title, description }: { title: string; description: string }) {
  return (
    <Card>
      <h1 className="text-xl font-bold text-fg">{title}</h1>
      <p className="mt-2 text-sm text-fg-secondary">{description}</p>
    </Card>
  );
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Guest-only Auth Routes */}
        <Route element={<GuestRoute />}>
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
          </Route>
        </Route>

        {/* Authenticated Auth Routes (provisional or voluntary password update) */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AuthLayout />}>
            <Route path="/change-password" element={<ChangePasswordPage />} />
          </Route>
        </Route>

        {/* Public Corporate Showcase (RN-13 / RN-14 / RF-23) */}
        <Route element={<ShowcaseLayout />}>
          <Route
            path="/showcase/:token"
            element={
              <PlaceholderView
                title="Portal Corporativo"
                description="Vista pública de shortlist bilingüe protegida por token (HU-29)."
              />
            }
          />
        </Route>

        {/* Protected Main 3-Column App Layout */}
        <Route element={<ProtectedRoute />}>
          <Route element={<MainLayout />}>
            <Route
              path="/"
              element={
                <PlaceholderView
                  title="Feed de Comunidad"
                  description="Feed General y de Clan/Ruta con moderación asistida por IA (HU-14)."
                />
              }
            />
            <Route
              path="/coders"
              element={
                <PlaceholderView
                  title="Explorar Coders"
                  description="Directorio de compañeros aislado a tu cohorte activa (HU-13)."
                />
              }
            />
            <Route
              path="/projects"
              element={
                <PlaceholderView
                  title="Proyectos Integradores"
                  description="Catálogo, postulación y salas Jitsi con Excalidraw (HU-19 a HU-25)."
                />
              }
            />
            <Route element={<ProtectedRoute allowedRoles={['CODER', 'TL', 'ADMIN']} />}>
              <Route
                path="/projects/:projectId/meeting"
                element={<ProjectMeetingPage />}
              />
            </Route>
            <Route
              path="/messages"
              element={
                <PlaceholderView
                  title="Mensajes"
                  description="Chat directo 1 a 1 y canales grupales de proyecto en tiempo real (HU-23)."
                />
              }
            />
            <Route
              path="/notifications"
              element={
                <PlaceholderView
                  title="Notificaciones"
                  description="Centro de alertas contextuales en tiempo real (HU-26)."
                />
              }
            />
            <Route
              path="/profile"
              element={
                <PlaceholderView
                  title="Mi Perfil Técnico"
                  description="Perfil bilingüe ES/EN, skills, badges y descarga de CV en PDF (HU-09 / HU-10)."
                />
              }
            />
            <Route
              path="/saved"
              element={
                <PlaceholderView
                  title="Publicaciones Guardadas"
                  description="Tu colección privada de publicaciones guardadas (HU-16)."
                />
              }
            />
          </Route>
        </Route>

        {/* Protected Admin & TL Supervision Layout */}
        <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'TL']} />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route
              index
              element={
                <PlaceholderView
                  title="Gestión Académica"
                  description="Cohortes, clanes/rutas y asignación de Team Leaders (HU-06)."
                />
              }
            />
            <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
              <Route path="users" element={<UsersPage />} />
            </Route>
            <Route
              path="moderation"
              element={
                <PlaceholderView
                  title="Cola de Moderación"
                  description="Revisión de posts en UNDER_REVIEW y REPORTED (HU-18)."
                />
              }
            />
            <Route
              path="employability"
              element={
                <PlaceholderView
                  title="Talento y Shortlists"
                  description="Buscador avanzado de talento y emisión de enlaces corporativos (HU-27 / HU-28)."
                />
              }
            />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
