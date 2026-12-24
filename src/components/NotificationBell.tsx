"use client";
import { useEffect } from "react";
import Link from "next/link";
import { Bell } from "lucide-react";
import { api, useApi } from "@/lib/api";
import { dateTime } from "@/lib/format";

type Feed = { unread: number; items: { _id: string; title: string; message: string; link: string; read: boolean; createdAt: string }[] };

export function NotificationBell() {
  const { data, reload } = useApi<Feed>("/notifications");
  useEffect(() => {
    const t = setInterval(reload, 30000);
    return () => clearInterval(t);
  }, [reload]);
  const read = () => { if (data?.unread) api("/notifications/read", { method: "PATCH" }).then(reload).catch(() => {}); };
  return (
    <div className="dropdown dropdown-end" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) read(); }}>
      <button tabIndex={0} className="btn btn-ghost btn-circle" aria-label={`Notifications, ${data?.unread ?? 0} unread`}>
        <span className="indicator">{!!data?.unread && <span className="badge badge-secondary badge-xs indicator-item">{data.unread}</span>}<Bell className="size-5" /></span>
      </button>
      <ul tabIndex={0} className="dropdown-content fixed inset-x-3 top-16 z-50 max-h-96 overflow-y-auto rounded-box border border-base-300 bg-base-100 p-2 shadow-lg sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:w-80">
        {!data?.items.length && <li className="p-4 text-center text-sm">No notifications yet</li>}
        {data?.items.map((n) => (
          <li key={n._id}>
            <Link href={n.link} className={`block rounded-field p-3 text-sm hover:bg-base-200 ${n.read ? "opacity-70" : ""}`}>
              <b>{n.title}</b><span className="block">{n.message}</span><span className="text-xs opacity-60">{dateTime(n.createdAt)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
