"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { deleteMessage, setMessageRead } from "@/app/admin/messages/actions";

export function MessageActions({ id, isRead }: { id: string; isRead: boolean }) {
  const [pending, start] = useTransition();
  return (
    <div className="flex items-center gap-2">
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={pending}
        onClick={() => start(() => setMessageRead(id, !isRead))}
      >
        {isRead ? "علامت‌گذاری نخوانده" : "خوانده شد"}
      </Button>
      <Button
        type="button"
        size="sm"
        variant="ghost"
        disabled={pending}
        className="text-destructive"
        onClick={() => {
          if (confirm("این پیام برای همیشه حذف شود؟")) start(() => deleteMessage(id));
        }}
      >
        حذف
      </Button>
    </div>
  );
}
