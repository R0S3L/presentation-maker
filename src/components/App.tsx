import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { PresentationsPage } from './pages/PresentationsPage';
import { EditorPage } from './pages/EditorPage';
import { ViewPage } from './pages/ViewPage';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<PresentationsPage />} />
          <Route path="/editor/:id?" element={<EditorPage />} />
          <Route path="/view/:id" element={<ViewPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
