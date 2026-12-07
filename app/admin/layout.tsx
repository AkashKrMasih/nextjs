import { countUnseenAdminSupportReplies } from '@/lib/support-ticket-notifications';
import { AdminLayoutClient } from './admin-layout-client';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const unseenSupportReplies = await countUnseenAdminSupportReplies();

  return (
    <AdminLayoutClient unseenSupportReplies={unseenSupportReplies}>
      {children}
    </AdminLayoutClient>
  );
}