"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { createVideoList } from "@/lib/actions/video-lists";
import type { CreateVideoListInput } from "@/lib/validations";

interface CreateVideoListFormProps {
  children?: React.ReactNode;
}

export function CreateVideoListForm({ children }: CreateVideoListFormProps) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  function handleSubmit(formData: FormData) {
    setError(null);
    
    // Extract and type the data properly
    const input: CreateVideoListInput = {
      title: formData.get("title") as string,
      description: formData.get("description") as string || undefined,
    };

    startTransition(async () => {
      try {
        const result = await createVideoList(input);
        if (result.success) {
          setOpen(false);
          // Reset form by closing dialog
        } else {
          setError("Failed to create video list");
        }
      } catch {
        setError("Failed to create video list");
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children || <Button>Create Video List</Button>}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Create New Video List</DialogTitle>
          <DialogDescription>
            Create a new video list to organize your video projects.
          </DialogDescription>
        </DialogHeader>
        <form action={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="title" className="text-sm font-medium">
              Title *
            </label>
            <Input
              id="title"
              name="title"
              placeholder="My Video Project"
              required
              disabled={isPending}
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="description" className="text-sm font-medium">
              Description
            </label>
            <Textarea
              id="description"
              name="description"
              placeholder="Description of your video project (optional)"
              disabled={isPending}
              rows={3}
            />
          </div>
          {error && (
            <div className="text-red-600 text-sm">{error}</div>
          )}
          <div className="flex justify-end space-x-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Creating..." : "Create"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
