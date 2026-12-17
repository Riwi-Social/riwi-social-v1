import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AdminLayout } from '@/app/layouts/AdminLayout';
import { AuthLayout } from '@/app/layouts/AuthLayout';
import { MainLayout } from '@/app/layouts/MainLayout';
import { ShowcaseLayout } from '@/app/layouts/ShowcaseLayout';
import { ProfilePage } from '@/modules/profile/pages/ProfilePage';

function PlaceholderView({ title, description }: { title: string; description: string }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6">
      <h1 className="text-xl font-bold text-riwi-dark">{title}</h1>
      <p className="mt-2 text-sm text-slate-600">{description}</p>
    </section>
  );
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Auth Routes */}
        <Route element={<AuthLayout />}>
          <Route
            path="/login"
            element={
              <PlaceholderView
                title="Iniciar sesión"
                description="Módulo de autenticación JWT (HU-07)."
              />
            }
          />
          <Route
            path="/change-password"
            element={
              <PlaceholderView
                title="Cambiar contraseña"
                description="Cambio obligatorio de credencial provisional (HU-07)."
              />
            }
          />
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

        {/* Main 3-Column App Layout */}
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
              <ProfilePage />
            }
          />
          <Route
            path="/profile/edit"
            element={
              <PlaceholderView
                title="Editar Perfil"
                description="Formulario de edición de perfil bilingüe con validación y subida de avatar (HU-09 / HU-10)."
              />
            }
          />
          
        </Route>

        {/* Admin & TL Supervision Layout */}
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
          <Route
            path="users"
            element={
              <PlaceholderView
                title="Usuarios y Carga CSV"
                description="Aprovisionamiento masivo CSV (~200 coders), desactivación y graduación (HU-08 / HU-12)."
              />
            }
          />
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

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
