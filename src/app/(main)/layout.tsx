import { BottomNav } from "@/components/layout/bottom-nav";
import { getUnreadChatCountCached } from "@/lib/chat/unread.server";
import { requireUser } from "@/lib/auth/session";
import { getCoupleContextForUser } from "@/lib/couple/context.server";
import { loadUnreadNotificationCount } from "@/lib/notifications/actions";

export default async function MainLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const { supabase, user } = await requireUser();
  const [context, unreadNotifications] = await Promise.all([
    getCoupleContextForUser(user.id),
    loadUnreadNotificationCount(supabase, user.id),
  ]);
  const unread =
    context?.isComplete
      ? await getUnreadChatCountCached(supabase, user.id, context.coupleId)
      : 0;

  return (
    <>
      {children}
      <BottomNav
        coupleId={context?.isComplete ? context.coupleId : null}
        initialUnread={unread}
        initialUnreadNotifications={unreadNotifications}
        userId={user.id}
      />
    </>
  );
}
