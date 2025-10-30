/**
 * Basic routing system separating public and private routes.
 * Private routes are protected by authentication guard.
 *
 * Based on patterns from: https://github.com/fasvald/react-burger (my old pet project)
 */

import type { JSX } from "react";

import { enableMapSet } from "immer";
import Container from "react-bootstrap/Container";
import { Routes, Route, Navigate, Outlet, useLocation } from "react-router-dom";

import { Header } from "@/components/index.ts";
import {
  LoginPage,
  InvoiceDetailsPage,
  InvoiceListPage,
  InvoiceCreatePage,
  NotFoundPage,
} from "@/pages/index.ts";

enableMapSet();

export function App(): JSX.Element {
  return (
    <Routes>
      {/* Public routes - redirect if already authenticated */}
      <Route element={<PublicRoute />}>
        <Route path="/login" element={<LoginPage />} />
      </Route>
      {/* Protected routes - require authentication */}
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="*" element={<NotFoundPage />} />
          <Route path="/" element={<InvoiceListPage />} />
          <Route path="/invoice/:id" element={<InvoiceDetailsPage />} />
          <Route path="/invoice/new" element={<InvoiceCreatePage />} />
        </Route>
      </Route>
    </Routes>
  );
}

export function PublicRoute(): JSX.Element {
  const location = useLocation();

  const isAuthenticated = sessionStorage.getItem("isAuthenticated") === "true";

  if (isAuthenticated) {
    const from = location.state?.from?.pathname || "/";
    return <Navigate to={from} replace />;
  }

  return <Outlet />;
}

export function ProtectedRoute(): JSX.Element {
  const location = useLocation();

  const isAuthenticated = sessionStorage.getItem("isAuthenticated") === "true";

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
}

export function Layout(): JSX.Element {
  return (
    <div className="d-flex flex-column min-vh-100 py-1">
      <Container fluid="md" className="d-flex flex-column flex-grow-1">
        <Header />
        <main className="flex-grow-1 py-4">
          <Outlet />
        </main>
      </Container>
    </div>
  );
}
