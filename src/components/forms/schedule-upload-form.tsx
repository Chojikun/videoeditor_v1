"use client"

import { useState, useTransition } from "react"
import { format } from "date-fns"
import { Calendar as CalendarIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"
import { createScheduledUpload, type CreateScheduledUploadInput } from "@/lib/actions/scheduled-uploads"

interface ScheduleUploadFormProps {
  video: {
    _id: string;
    title: string;
    videoUrl: string;
    listTitle: string;
  };
}

export function ScheduleUploadForm({ video }: ScheduleUploadFormProps) {
  const [isPending, startTransition] = useTransition();
  const [date, setDate] = useState<Date>();
  const [time, setTime] = useState("12:00");
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  
  // Platform settings
  const [tiktokEnabled, setTiktokEnabled] = useState(true);
  const [tiktokCaption, setTiktokCaption] = useState("");
  
  const [youtubeEnabled, setYoutubeEnabled] = useState(true);
  const [youtubeCaption, setYoutubeCaption] = useState("");
  
  const [instagramEnabled, setInstagramEnabled] = useState(true);
  const [instagramCaption, setInstagramCaption] = useState("");

  function handleSubmit() {
    if (!date) {
      setError("Please select a date");
      return;
    }

    setError(null);

    const input: CreateScheduledUploadInput = {
      videoId: video._id,
      videoTitle: video.title,
      videoUrl: video.videoUrl,
      listTitle: video.listTitle,
      scheduledDate: format(date, "yyyy-MM-dd"),
      scheduledTime: time,
      platforms: [
        {
          platform: "tiktok",
          enabled: tiktokEnabled,
          caption: tiktokCaption,
          visibility: "public",
        },
        {
          platform: "youtube",
          enabled: youtubeEnabled,
          caption: youtubeCaption,
          visibility: "public",
        },
        {
          platform: "instagram",
          enabled: instagramEnabled,
          caption: instagramCaption,
          visibility: "public",
        },
      ],
    };

    startTransition(async () => {
      try {
        const result = await createScheduledUpload(input);
        if (result.success) {
          // Reset form
          setDate(undefined);
          setTime("12:00");
          setTiktokCaption("");
          setYoutubeCaption("");
          setInstagramCaption("");
          setOpen(false);
        }
      } catch (error: any) {
        setError(error.message || "Failed to schedule upload");
      }
    });
  }

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="pt-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-sm truncate">{video.title}</h3>
            <p className="text-xs text-muted-foreground mt-1">
              From: {video.listTitle}
            </p>
          </div>
          
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2 shrink-0">
                <CalendarIcon className="h-4 w-4" />
                Schedule
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Schedule Upload: {video.title}</DialogTitle>
              </DialogHeader>
              
              <div className="space-y-6 mt-4">
                {/* Date and Time Selection */}
                <div className="space-y-4">
                  <div>
                    <Label>Date</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn(
                            "w-full justify-start text-left font-normal",
                            !date && "text-muted-foreground"
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {date ? format(date, "PPP") : "Pick a date"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={date}
                          onSelect={setDate}
                          disabled={(date) => date < new Date()}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </div>

                  <div>
                    <Label htmlFor="time">Time</Label>
                    <Input
                      id="time"
                      type="time"
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      disabled={isPending}
                    />
                  </div>
                </div>

                <Separator />

                {/* Platform Settings */}
                <div className="space-y-4">
                  <h4 className="font-semibold">Platform Settings</h4>
                  
                  {/* TikTok */}
                  <div className="space-y-2 p-4 border rounded-lg">
                    <div className="flex items-center gap-2">
                      <Checkbox
                        id="tiktok-enabled"
                        checked={tiktokEnabled}
                        onCheckedChange={(checked) => setTiktokEnabled(checked as boolean)}
                      />
                      <Label htmlFor="tiktok-enabled" className="font-medium">
                        TikTok
                      </Label>
                    </div>
                    {tiktokEnabled && (
                      <div>
                        <Label htmlFor="tiktok-caption" className="text-sm">Caption</Label>
                        <Textarea
                          id="tiktok-caption"
                          placeholder="Enter caption for TikTok..."
                          value={tiktokCaption}
                          onChange={(e) => setTiktokCaption(e.target.value)}
                          disabled={isPending}
                          className="mt-1"
                        />
                      </div>
                    )}
                  </div>

                  {/* YouTube */}
                  <div className="space-y-2 p-4 border rounded-lg">
                    <div className="flex items-center gap-2">
                      <Checkbox
                        id="youtube-enabled"
                        checked={youtubeEnabled}
                        onCheckedChange={(checked) => setYoutubeEnabled(checked as boolean)}
                      />
                      <Label htmlFor="youtube-enabled" className="font-medium">
                        YouTube
                      </Label>
                    </div>
                    {youtubeEnabled && (
                      <div>
                        <Label htmlFor="youtube-caption" className="text-sm">Caption</Label>
                        <Textarea
                          id="youtube-caption"
                          placeholder="Enter caption for YouTube..."
                          value={youtubeCaption}
                          onChange={(e) => setYoutubeCaption(e.target.value)}
                          disabled={isPending}
                          className="mt-1"
                        />
                      </div>
                    )}
                  </div>

                  {/* Instagram */}
                  <div className="space-y-2 p-4 border rounded-lg">
                    <div className="flex items-center gap-2">
                      <Checkbox
                        id="instagram-enabled"
                        checked={instagramEnabled}
                        onCheckedChange={(checked) => setInstagramEnabled(checked as boolean)}
                      />
                      <Label htmlFor="instagram-enabled" className="font-medium">
                        Instagram
                      </Label>
                    </div>
                    {instagramEnabled && (
                      <div>
                        <Label htmlFor="instagram-caption" className="text-sm">Caption</Label>
                        <Textarea
                          id="instagram-caption"
                          placeholder="Enter caption for Instagram..."
                          value={instagramCaption}
                          onChange={(e) => setInstagramCaption(e.target.value)}
                          disabled={isPending}
                          className="mt-1"
                        />
                      </div>
                    )}
                  </div>
                </div>

                {error && (
                  <div className="text-red-600 text-sm bg-red-50 p-3 rounded-md">
                    {error}
                  </div>
                )}

                <div className="flex gap-2">
                  <Button
                    onClick={handleSubmit}
                    disabled={isPending || !date}
                    className="flex-1"
                  >
                    {isPending ? "Scheduling..." : "Schedule Upload"}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setOpen(false)}
                    disabled={isPending}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </CardContent>
    </Card>
  );
}

