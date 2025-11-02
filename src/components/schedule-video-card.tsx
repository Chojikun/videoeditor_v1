"use client";

import { useState, useTransition } from "react";
import { format } from "date-fns";
import { Calendar as CalendarIcon, Check, X, Clock, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { 
  createScheduledUpload, 
  cancelScheduledUpload 
} from "@/lib/actions/scheduled-uploads";
import type { SocialMediaAccount } from "@/db/social-media-schema";
import type { ScheduledUpload } from "@/db/scheduled-upload-schema";
import { cn } from "@/lib/utils";

interface ScheduleVideoCardProps {
  video: {
    _id: string;
    title: string;
    videoUrl: string;
    thumbnailUrl?: string;
    listTitle: string;
  };
  connectedPlatforms: {
    tiktok?: SocialMediaAccount;
    youtube?: SocialMediaAccount;
    instagram?: SocialMediaAccount;
  };
  existingSchedule?: ScheduledUpload;
  hasAnySocialMediaConnected: boolean;
}

export function ScheduleVideoCard({ 
  video, 
  connectedPlatforms,
  existingSchedule,
  hasAnySocialMediaConnected 
}: ScheduleVideoCardProps) {
  const [isPending, startTransition] = useTransition();
  const [isOpen, setIsOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(
    existingSchedule ? new Date(existingSchedule.scheduledDate) : undefined
  );
  const [selectedTime, setSelectedTime] = useState<string>(
    existingSchedule 
      ? format(new Date(existingSchedule.scheduledDate), "HH:mm")
      : "12:00"
  );
  
  // Platform settings
  const [tiktokEnabled, setTiktokEnabled] = useState(
    existingSchedule?.platforms.tiktok?.enabled ?? !!connectedPlatforms.tiktok
  );
  const [tiktokCaption, setTiktokCaption] = useState(
    existingSchedule?.platforms.tiktok?.caption ?? ""
  );
  
  const [youtubeEnabled, setYoutubeEnabled] = useState(
    existingSchedule?.platforms.youtube?.enabled ?? !!connectedPlatforms.youtube
  );
  const [youtubeTitle, setYoutubeTitle] = useState(
    existingSchedule?.platforms.youtube?.title ?? video.title
  );
  const [youtubeDescription, setYoutubeDescription] = useState(
    existingSchedule?.platforms.youtube?.description ?? ""
  );
  
  const [instagramEnabled, setInstagramEnabled] = useState(
    existingSchedule?.platforms.instagram?.enabled ?? !!connectedPlatforms.instagram
  );
  const [instagramCaption, setInstagramCaption] = useState(
    existingSchedule?.platforms.instagram?.caption ?? ""
  );

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSchedule = () => {
    if (!selectedDate) {
      setError("Please select a date");
      return;
    }

    if (!tiktokEnabled && !youtubeEnabled && !instagramEnabled) {
      setError("Please enable at least one platform");
      return;
    }

    setError(null);
    setSuccess(null);

    // Combine date and time
    const [hours, minutes] = selectedTime.split(":").map(Number);
    const scheduledDateTime = new Date(selectedDate);
    scheduledDateTime.setHours(hours, minutes, 0, 0);

    // Check if date is in the future
    if (scheduledDateTime <= new Date()) {
      setError("Scheduled date must be in the future");
      return;
    }

    startTransition(async () => {
      try {
        const result = await createScheduledUpload({
          videoId: video._id,
          videoTitle: video.title,
          videoUrl: video.videoUrl,
          thumbnailUrl: video.thumbnailUrl,
          scheduledDate: scheduledDateTime,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          platforms: {
            ...(tiktokEnabled && connectedPlatforms.tiktok ? {
              tiktok: {
                enabled: true,
                caption: tiktokCaption || video.title,
                privacy: "public" as const,
              }
            } : {}),
            ...(youtubeEnabled && connectedPlatforms.youtube ? {
              youtube: {
                enabled: true,
                title: youtubeTitle || video.title,
                description: youtubeDescription,
                privacy: "public" as const,
              }
            } : {}),
            ...(instagramEnabled && connectedPlatforms.instagram ? {
              instagram: {
                enabled: true,
                caption: instagramCaption || video.title,
              }
            } : {}),
          },
        });

        if (result.success) {
          setSuccess("Upload scheduled successfully!");
          setIsOpen(false);
          // Reload page to show updated schedule
          window.location.reload();
        }
      } catch (error) {
        setError("Failed to schedule upload. Please try again.");
      }
    });
  };

  const handleCancelSchedule = () => {
    if (!existingSchedule?._id) return;

    setError(null);
    setSuccess(null);

    startTransition(async () => {
      try {
        const result = await cancelScheduledUpload({
          scheduledUploadId: existingSchedule._id!,
        });

        if (result.success) {
          setSuccess("Scheduled upload cancelled");
          // Reload page to show updated status
          window.location.reload();
        }
      } catch (error) {
        setError("Failed to cancel scheduled upload");
      }
    });
  };

  return (
    <Card className={cn(
      "hover:shadow-md transition-shadow",
      existingSchedule && "border-blue-300 bg-blue-50/50"
    )}>
      <CardHeader>
        <CardTitle className="line-clamp-2 leading-tight text-base">
          {video.title}
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          From: {video.listTitle}
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Existing Schedule Badge */}
        {existingSchedule && (
          <Badge variant="outline" className="w-full justify-center bg-blue-100 text-blue-700 border-blue-300">
            <Clock className="h-3 w-3 mr-1" />
            Scheduled for {format(new Date(existingSchedule.scheduledDate), "PPP 'at' p")}
          </Badge>
        )}

        {/* Schedule Button */}
        <Popover open={isOpen} onOpenChange={setIsOpen}>
          <PopoverTrigger asChild>
            <Button 
              variant={existingSchedule ? "outline" : "default"} 
              className="w-full gap-2"
              disabled={!hasAnySocialMediaConnected || isPending}
            >
              <CalendarIcon className="h-4 w-4" />
              {existingSchedule ? "Reschedule Upload" : "Schedule Upload"}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <div className="p-4 space-y-4">
              <div className="space-y-2">
                <h4 className="font-medium leading-none">Schedule Upload</h4>
                <p className="text-sm text-muted-foreground">
                  Select date and time for upload
                </p>
              </div>

              <Separator />

              {/* Date Picker */}
              <div className="space-y-2">
                <Label>Date</Label>
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={setSelectedDate}
                  disabled={(date) => date < new Date()}
                  initialFocus
                />
              </div>

              {/* Time Picker */}
              <div className="space-y-2">
                <Label htmlFor="time">Time</Label>
                <input
                  id="time"
                  type="time"
                  value={selectedTime}
                  onChange={(e) => setSelectedTime(e.target.value)}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
                />
              </div>

              <Separator />

              {/* Platform Selection */}
              <div className="space-y-3">
                <Label>Platforms</Label>
                
                {/* TikTok */}
                {connectedPlatforms.tiktok && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="tiktok"
                        checked={tiktokEnabled}
                        onChange={(e) => setTiktokEnabled(e.target.checked)}
                        className="h-4 w-4"
                      />
                      <Label htmlFor="tiktok" className="font-normal">
                        TikTok
                      </Label>
                    </div>
                    {tiktokEnabled && (
                      <Textarea
                        placeholder="Caption (optional)"
                        value={tiktokCaption}
                        onChange={(e) => setTiktokCaption(e.target.value)}
                        className="text-sm"
                        rows={2}
                      />
                    )}
                  </div>
                )}

                {/* YouTube */}
                {connectedPlatforms.youtube && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="youtube"
                        checked={youtubeEnabled}
                        onChange={(e) => setYoutubeEnabled(e.target.checked)}
                        className="h-4 w-4"
                      />
                      <Label htmlFor="youtube" className="font-normal">
                        YouTube
                      </Label>
                    </div>
                    {youtubeEnabled && (
                      <div className="space-y-2">
                        <input
                          type="text"
                          placeholder="Title (optional)"
                          value={youtubeTitle}
                          onChange={(e) => setYoutubeTitle(e.target.value)}
                          className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm"
                        />
                        <Textarea
                          placeholder="Description (optional)"
                          value={youtubeDescription}
                          onChange={(e) => setYoutubeDescription(e.target.value)}
                          className="text-sm"
                          rows={2}
                        />
                      </div>
                    )}
                  </div>
                )}

                {/* Instagram */}
                {connectedPlatforms.instagram && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="instagram"
                        checked={instagramEnabled}
                        onChange={(e) => setInstagramEnabled(e.target.checked)}
                        className="h-4 w-4"
                      />
                      <Label htmlFor="instagram" className="font-normal">
                        Instagram
                      </Label>
                    </div>
                    {instagramEnabled && (
                      <Textarea
                        placeholder="Caption (optional)"
                        value={instagramCaption}
                        onChange={(e) => setInstagramCaption(e.target.value)}
                        className="text-sm"
                        rows={2}
                      />
                    )}
                  </div>
                )}
              </div>

              {/* Error/Success Messages */}
              {error && (
                <div className="text-sm text-red-600 bg-red-50 p-2 rounded">
                  {error}
                </div>
              )}
              {success && (
                <div className="text-sm text-green-600 bg-green-50 p-2 rounded flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4" />
                  {success}
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-2">
                <Button
                  onClick={handleSchedule}
                  disabled={isPending}
                  className="flex-1"
                >
                  <Check className="h-4 w-4 mr-2" />
                  Schedule
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setIsOpen(false)}
                  disabled={isPending}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </PopoverContent>
        </Popover>

        {/* Cancel Scheduled Upload */}
        {existingSchedule && (
          <Button
            variant="destructive"
            size="sm"
            className="w-full"
            onClick={handleCancelSchedule}
            disabled={isPending}
          >
            Cancel Scheduled Upload
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

