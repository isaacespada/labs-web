/**
 * @file page.tsx
 * @module app-brain-clients
 * @tags @tag:ui:screen @tag:flow:client-admin @tag:data:client_projects
 * @summary Ruta privada /brain/clients de administración de leads y proyectos del Portal Cliente.
 */
import { ClientsAdminPage } from '@/components/clients/ClientsAdminPage';

export default function BrainClientsRoutePage() {
  return <ClientsAdminPage />;
}
