import { exigirAdmin } from '@/lib/acceso'

// Todo lo que cuelga de /admin se protege en el servidor. Las páginas
// vuelven a llamar a exigirAdmin() antes de leer datos (ver lib/acceso.ts).
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await exigirAdmin()
  return children
}
