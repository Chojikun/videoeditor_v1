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
import { updateVideoList } from "@/lib/actions/video-lists";
import type { UpdateVideoListInput } from "@/lib/validations";

interface VideoList {
  listTitle: string;
  listDescription: string | null;
}

interface EditVideoListFormProps {
  videoList: VideoList;
  children?: React.ReactNode;
}

export function EditVideoListForm({ videoList, children }: EditVideoListFormProps) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  function handleSubmit(formData: FormData) {
    setError(null);
    
    // Extract and type the data properly
    const input: UpdateVideoListInput = {
      title: formData.get("title") as string,
      description: formData.get("description") as string || undefined,
    };

    startTransition(async () => {
      try {
        const result = await updateVideoList(input);
        if (result.success) {
          setOpen(false);
          // Form will reset automatically when dialog closes
        } else {
          setError("Failed to update video list");
        }
      } catch {
        setError("Failed to update video list");
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children || <Button variant="outline">Edit</Button>}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Edit Video List</DialogTitle>
          <DialogDescription>
            Update the title and description of your video list.
          </DialogDescription>
        </DialogHeader>
        <form action={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="edit-title" className="text-sm font-medium">
              Title *
            </label>
            <Input
              id="edit-title"
              name="title"
              defaultValue={videoList.listTitle}
              placeholder="My Video Project"
              required
              disabled={isPending}
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="edit-description" className="text-sm font-medium">
              Description
            </label>
            <Textarea
              id="edit-description"
              name="description"
              defaultValue={videoList.listDescription || ""}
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
              {isPending ? "Updating..." : "Update"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
