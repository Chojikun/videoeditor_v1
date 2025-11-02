"use client"

import { useState, useTransition } from "react"
import { format } from "date-fns"
import { Calendar, Clock, Trash2, XCircle, CheckCircle2, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { deleteScheduledUpload, cancelScheduledUpload } from "@/lib/actions/scheduled-uploads"
import type { ScheduledUpload } from "@/db/scheduled-uploads-schema"

interface ScheduledUploadsListProps {
  uploads: (ScheduledUpload & { _id?: string })[];
}

export function ScheduledUploadsList({ uploads }: ScheduledUploadsListProps) {
  const [isPending, startTransition] = useTransition();
  const [processingId, setProcessingId] = useState<string | null>(null);

  function handleDelete(uploadId: string) {
    setProcessingId(uploadId);
    startTransition(async () => {
      try {
        await deleteScheduledUpload(uploadId);
      } catch (error) {
        console.error("Failed to delete upload:", error);
      } finally {
        setProcessingId(null);
      }
    });
  }

  function handleCancel(uploadId: string) {
    setProcessingId(uploadId);
    startTransition(async () => {
      try {
        await cancelScheduledUpload(uploadId);
      } catch (error) {
        console.error("Failed to cancel upload:", error);
      } finally {
        setProcessingId(null);
      }
    });
  }

  if (uploads.length === 0) {
    return (
      <div className="text-center py-12">
        <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <p className="text-muted-foreground">
          No scheduled uploads yet. Schedule a video to see it here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4 max-h-[600px] overflow-y-auto">
      {uploads.map((upload) => (
        <Card key={upload._id} className="hover:shadow-md transition-shadow">
          <CardContent className="pt-6">
            <div className="space-y-3">
              {/* Video Info */}
              <div>
                <h3 className="font-semibold text-sm">{upload.videoTitle}</h3>
                <p className="text-xs text-muted-foreground">
                  From: {upload.listTitle}
                </p>
              </div>

              {/* Schedule Info */}
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-1 text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  <span>
                    {format(new Date(upload.scheduledDate), "MMM dd, yyyy")}
                  </span>
                </div>
                <div className="flex items-center gap-1 text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  <span>{upload.scheduledTime}</span>
                </div>
              </div>

              {/* Status Badge */}
              <div>
                <Badge
                  variant={
                    upload.status === "completed"
                      ? "default"
                      : upload.status === "failed"
                      ? "destructive"
                      : upload.status === "cancelled"
                      ? "secondary"
                      : "outline"
                  }
                >
                  {upload.status === "pending" && (
                    <Clock className="h-3 w-3 mr-1" />
                  )}
                  {upload.status === "processing" && (
                    <AlertCircle className="h-3 w-3 mr-1 animate-pulse" />
                  )}
                  {upload.status === "completed" && (
                    <CheckCircle2 className="h-3 w-3 mr-1" />
                  )}
                  {upload.status === "failed" && (
                    <XCircle className="h-3 w-3 mr-1" />
                  )}
                  {upload.status.charAt(0).toUpperCase() + upload.status.slice(1)}
                </Badge>
              </div>

              {/* Platforms */}
              <div className="flex flex-wrap gap-2">
                {upload.platforms.map((platform) => (
                  <Badge
                    key={platform.platform}
                    variant={platform.enabled ? "default" : "secondary"}
                    className="text-xs"
                  >
                    {platform.platform.charAt(0).toUpperCase() + platform.platform.slice(1)}
                    {platform.enabled ? (
                      <CheckCircle2 className="h-3 w-3 ml-1" />
                    ) : (
                      <XCircle className="h-3 w-3 ml-1" />
                    )}
                  </Badge>
                ))}
              </div>

              {/* Actions */}
              {upload.status === "pending" && (
                <div className="flex gap-2 pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleCancel(upload._id!)}
                    disabled={isPending && processingId === upload._id}
                    className="flex-1"
                  >
                    <XCircle className="h-4 w-4 mr-1" />
                    Cancel
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDelete(upload._id!)}
                    disabled={isPending && processingId === upload._id}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              )}

              {upload.status === "cancelled" && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDelete(upload._id!)}
                  disabled={isPending && processingId === upload._id}
                  className="w-full"
                >
                  <Trash2 className="h-4 w-4 mr-1" />
                  Delete
                </Button>
              )}

              {/* Upload Results */}
              {upload.uploadResults && upload.uploadResults.length > 0 && (
                <div className="pt-2 space-y-2">
                  <p className="text-xs font-medium">Upload Results:</p>
                  {upload.uploadResults.map((result, idx) => (
                    <div
                      key={idx}
                      className="text-xs flex items-start gap-2 p-2 bg-muted rounded"
                    >
                      {result.success ? (
                        <CheckCircle2 className="h-3 w-3 text-green-600 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="h-3 w-3 text-red-600 shrink-0 mt-0.5" />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="font-medium">
                          {result.platform.charAt(0).toUpperCase() + result.platform.slice(1)}
                        </p>
                        {result.postUrl && (
                          <a
                            href={result.postUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:underline break-all"
                          >
                            View Post
                          </a>
                        )}
                        {result.error && (
                          <p className="text-red-600">{result.error}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

