import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { PublicHomePage } from './pages/public/PublicHomePage';
import { PublicLayout } from './pages/public/PublicLayout';
import { ProtectedRoute } from './routes/ProtectedRoute';

const AdminApp = lazy(() => import('./pages/AdminApp'));
const KitchenDashboard = lazy(() =>
  import('./pages/KitchenDashboard').then((module) => ({
    default: module.KitchenDashboard,
  }))
);
const CheckoutDashboard = lazy(() =>
  import('./pages/CheckoutDashboard').then((module) => ({
    default: module.CheckoutDashboard,
  }))
);
const LoginPage = lazy(() =>
  import('./pages/public/LoginPage').then((module) => ({
    default: module.LoginPage,
  }))
);
const RoomDetailsPage = lazy(() =>
  import('./pages/public/RoomDetailsPage').then((module) => ({
    default: module.RoomDetailsPage,
  }))
);
const PublicAboutPage = lazy(() =>
  import('./pages/public/PublicPages').then((module) => ({
    default: module.PublicAboutPage,
  }))
);
const PublicContactPage = lazy(() =>
  import('./pages/public/PublicPages').then((module) => ({
    default: module.PublicContactPage,
  }))
);
const PublicGalleryPage = lazy(() =>
  import('./pages/public/PublicPages').then((module) => ({
    default: module.PublicGalleryPage,
  }))
);
const PublicRestaurantPage = lazy(() =>
  import('./pages/public/RestaurantPage').then((module) => ({
    default: module.RestaurantPage,
  }))
);
const PublicRoomsPage = lazy(() =>
  import('./pages/public/PublicPages').then((module) => ({
    default: module.PublicRoomsPage,
  }))
);
const ExperiencesPage = lazy(() =>
  import('./pages/public/ExperiencesPage').then((module) => ({
    default: module.ExperiencesPage,
  }))
);

const PageLoading: React.FC = () => (
  <div
    role="status"
    className="grid min-h-[50vh] place-items-center bg-[#f7f4ed] px-6 text-sm text-[#315447]"
  >
    Loading Sun Shine Home Stay…
  </div>
);

export const App: React.FC = () => (
  <BrowserRouter>
    <Suspense fallback={<PageLoading />}>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<PublicHomePage />} />
          <Route path="rooms" element={<PublicRoomsPage />} />
          <Route path="rooms/:roomNumber" element={<RoomDetailsPage />} />
          <Route path="restaurant" element={<PublicRestaurantPage />} />
          <Route path="experiences" element={<ExperiencesPage />} />
          <Route path="gallery" element={<PublicGalleryPage />} />
          <Route path="about" element={<PublicAboutPage />} />
          <Route path="contact" element={<PublicContactPage />} />
          <Route path="booking" element={<Navigate to="/rooms" replace />} />
          <Route path="booking-confirmation/*" element={<Navigate to="/rooms" replace />} />
          <Route path="login" element={<LoginPage />} />
        </Route>

        <Route
          path="admin"
          element={
            <ProtectedRoute role="admin">
              {(user) => <AdminApp user={user} />}
            </ProtectedRoute>
          }
        />
        <Route
          path="kitchen"
          element={
            <ProtectedRoute role="kitchen">
              {(user) => <KitchenDashboard user={user} />}
            </ProtectedRoute>
          }
        />
        <Route
          path="checkout"
          element={
            <ProtectedRoute role="checkout">
              {(user) => <CheckoutDashboard user={user} />}
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  </BrowserRouter>
);

export default App;
