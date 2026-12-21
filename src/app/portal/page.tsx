/**
 * @file page.tsx
 * @module app-portal
 * @tags @tag:ui:screen @tag:flow:client-portal @tag:data:client_projects
 * @summary Ruta /portal que muestra los proyectos asignados al cliente autenticado.
 */
import { PortalProjectsPage } from '@/components/portal/PortalProjectsPage';

export default function PortalIndexRoutePage() {
  return <PortalProjectsPage />;
}
