"use client";

import { useState } from "react";
import { NotificationBell, type Notification } from "@/registry/dxbh-ui/ui/notification-bell/notification-bell";

const initial: Notification[] = [
  { id: "1", title: "Review requested", body: "A draft is waiting for your comments.", href: "#review", time: "2m" },
  { id: "2", title: "Export finished", body: "Your file is ready to download.", href: "#export", time: "1h" },
  { id: "3", title: "New sign-in", body: "A new device signed in to your account.", time: "3h", read: true },
];

export default function NotificationBellDemo() {
  const [items, setItems] = useState(initial);
  const unread = items.filter((n) => !n.read).length;
  const markRead = (id: string) => setItems((list) => list.map((n) => (n.id === id ? { ...n, read: true } : n)));

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-6">
      <div className="flex w-full items-center justify-between rounded-lg border bg-background px-3 py-1.5">
        <span className="text-sm font-medium">Workspace</span>
        <NotificationBell
          notifications={items}
          onMarkAllRead={() => setItems((list) => list.map((n) => ({ ...n, read: true })))}
          onSelect={(n) => markRead(n.id)}
          renderLink={({ href, className, onClick, children }) => (
            <a
              href={href}
              className={className}
              onClick={(e) => {
                e.preventDefault();
                onClick();
              }}
            >
              {children}
            </a>
          )}
        />
      </div>
      <button
        type="button"
        onClick={() => setItems(unread ? items.map((n) => ({ ...n, read: true })) : initial)}
        className="cursor-pointer rounded-md border px-2.5 py-1 text-xs text-muted-foreground outline-none transition-transform duration-(--duration-press,120ms) ease-out hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 active:scale-[0.97]"
      >
        {unread ? "Clear badge" : "Bring back unread"}
      </button>
    </div>
  );
}
