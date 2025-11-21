'use client';

import { useState, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { SparklesIcon, Loader2Icon } from 'lucide-react';
import { renderAndUploadVideo } from '@/lib/actions/video-render-actions';
import type { VideoClip } from '@/remotion/compositions/MultiVideoComposition';

interface RenderVideoDialogProps {
  clips: VideoClip[];
  children?: React.ReactNode;
}

export function RenderVideoDialog({ clips, children }: RenderVideoDialogProps) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(formData: FormData) {
    setError(null);

    const input = {
      title: formData.get('title') as string,
      description: formData.get('description') as string || undefined,
      listTitle: formData.get('listTitle') as string,
      listDescription: formData.get('listDescription') as string || undefined,
      clips: clips.map(clip => ({
        id: clip.id,
        videoUrl: clip.videoUrl,
        title: clip.title,
        transition: clip.transition || 'fade',
      })),
    };

    startTransition(async () => {
      try {
        const result = await renderAndUploadVideo(input);
        if (result.success) {
          setOpen(false);
          // Show success message or redirect
          window.location.href = `/videos/${result.data.videoId}`;
        } else {
          setError(result.error || 'Failed to render video');
        }
      } catch (err) {
        setError('Failed to render video. Please try again.');
        console.error(err);
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children || (
          <Button className="w-full" size="lg">
            <SparklesIcon className="h-4 w-4 mr-2" />
            Render Video
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Render Video Composition</DialogTitle>
          <DialogDescription>
            Create a new video from your selected clips. This process may take a few minutes.
          </DialogDescription>
        </DialogHeader>

        <form action={handleSubmit} className="space-y-4">
          {/* Video Title */}
          <div className="space-y-2">
            <Label htmlFor="title">Video Title *</Label>
            <Input
              id="title"
              name="title"
              placeholder="My Awesome Video"
              required
              disabled={isPending}
            />
          </div>

          {/* Video Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description (Optional)</Label>
            <Textarea
              id="description"
              name="description"
              placeholder="Describe your video..."
              disabled={isPending}
              className="min-h-[80px]"
            />
          </div>

          {/* List Title (Category) */}
          <div className="space-y-2">
            <Label htmlFor="listTitle">Video Category/List *</Label>
            <Input
              id="listTitle"
              name="listTitle"
              placeholder="e.g., Marketing Videos, Tutorials, etc."
              required
              disabled={isPending}
            />
            <p className="text-xs text-muted-foreground">
              The category/list where this video will be saved
            </p>
          </div>

          {/* List Description */}
          <div className="space-y-2">
            <Label htmlFor="listDescription">Category Description (Optional)</Label>
            <Textarea
              id="listDescription"
              name="listDescription"
              placeholder="Description for this category..."
              disabled={isPending}
              className="min-h-[60px]"
            />
          </div>

          {/* Clips Summary */}
          <div className="rounded-md bg-muted p-3">
            <p className="text-sm font-medium mb-1">Composition Summary</p>
            <p className="text-xs text-muted-foreground">
              {clips.length} clip{clips.length !== 1 ? 's' : ''} selected
            </p>
            <ul className="mt-2 space-y-1">
              {clips.map((clip, index) => (
                <li key={clip.id} className="text-xs text-muted-foreground">
                  {index + 1}. {clip.title}
                </li>
              ))}
            </ul>
          </div>

          {error && (
            <div className="text-sm text-red-600 bg-red-50 p-3 rounded-md">
              {error}
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={isPending}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending} className="flex-1">
              {isPending ? (
                <>
                  <Loader2Icon className="h-4 w-4 mr-2 animate-spin" />
                  Rendering...
                </>
              ) : (
                <>
                  <SparklesIcon className="h-4 w-4 mr-2" />
                  Render Video
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

