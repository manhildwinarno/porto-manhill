"use client";

import { Button } from "@/components/ui/button";

export default function DeleteButton({ label = "Delete" }: { label?: string }) {
  return (
    <Button
      type="submit"
      variant="destructive"
      size="sm"
      onClick={(e) => {
        if (!window.confirm("Delete this item permanently?")) e.preventDefault();
      }}
    >
      {label}
    </Button>
  );
}
