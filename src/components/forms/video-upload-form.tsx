"use client"

import { useState, useTransition } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Progress } from "@/components/ui/progress"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { uploadVideoToGCP, type UploadResult } from "@/lib/actions/gcp-upload"

interface VideoUploadFormProps {
  triggerButton?: React.ReactNode;
  onSuccess?: (result: UploadResult & { success: true }) => void;
  onError?: (error: string) => void;
}

export function VideoUploadForm({ 
  triggerButton, 
  onSuccess, 
  onError 
}: VideoUploadFormProps) {
  const [isPending, startTransition] = useTransition()
  const [uploadProgress, setUploadProgress] = useState(0)
  const [uploadStatus, setUploadStatus] = useState<string>("")
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isOpen, setIsOpen] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({})

  function handleSubmit(formData: FormData) {
    setUploadStatus("Uploading...")
    setUploadProgress(0)
    setFieldErrors({})

    // Simulate progress for user feedback
    const progressInterval = setInterval(() => {
      setUploadProgress(prev => Math.min(prev + 10, 90))
    }, 300)

    startTransition(async () => {
      try {
        const result = await uploadVideoToGCP(formData)
        
        clearInterval(progressInterval)
        
        if (result.success) {
          setUploadStatus(`Upload successful!`)
          setUploadProgress(100)
          setSelectedFile(null)
          
          // Reset form
          const form = document.getElementById('video-upload-form') as HTMLFormElement
          form?.reset()
          
          // Close dialog and call success callback
          setIsOpen(false)
          onSuccess?.(result)
          
          // Reset states after a delay
          setTimeout(() => {
            setUploadStatus("")
            setUploadProgress(0)
          }, 2000)
        } else {
          setUploadStatus(`Upload failed: ${result.error}`)
          setUploadProgress(0)
          if (result.fieldErrors) {
            setFieldErrors(result.fieldErrors)
          }
          onError?.(result.error)
        }
      } catch (error) {
        clearInterval(progressInterval)
        const errorMessage = error instanceof Error ? error.message : 'Unknown error'
        setUploadStatus(`Upload failed: ${errorMessage}`)
        setUploadProgress(0)
        onError?.(errorMessage)
      }
    })
  }

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      setSelectedFile(file)
      setUploadStatus("")
      setFieldErrors({})
      
      // Validate file size (500MB limit)
      if (file.size > 500 * 1024 * 1024) {
        setUploadStatus("File size must be less than 500MB")
        return
      }
      
      // Validate file type
      if (!file.type.startsWith('video/')) {
        setUploadStatus("Please select a video file")
        return
      }
    }
  }

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const defaultTrigger = (
    <Button>
      Upload Video
    </Button>
  )

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {triggerButton || defaultTrigger}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Upload Video to Cloud Storage</DialogTitle>
        </DialogHeader>
        
        <form id="video-upload-form" action={handleSubmit} className="space-y-4">
          {/* Video List Information */}
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="listTitle">Video List Title *</Label>
              <Input
                id="listTitle"
                name="listTitle"
                placeholder="e.g., My Video Collection"
                required
                disabled={isPending}
              />
              {fieldErrors.listTitle && (
                <p className="text-sm text-red-600">{fieldErrors.listTitle[0]}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="listDescription">Video List Description</Label>
              <Textarea
                id="listDescription"
                name="listDescription"
                placeholder="Description of your video collection (optional)"
                disabled={isPending}
                rows={2}
              />
              {fieldErrors.listDescription && (
                <p className="text-sm text-red-600">{fieldErrors.listDescription[0]}</p>
              )}
            </div>
          </div>

          {/* Video Information */}
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Video Title *</Label>
              <Input
                id="title"
                name="title"
                placeholder="Enter video title"
                required
                disabled={isPending}
              />
              {fieldErrors.title && (
                <p className="text-sm text-red-600">{fieldErrors.title[0]}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Video Description</Label>
              <Textarea
                id="description"
                name="description"
                placeholder="Video description (optional)"
                disabled={isPending}
                rows={3}
              />
              {fieldErrors.description && (
                <p className="text-sm text-red-600">{fieldErrors.description[0]}</p>
              )}
            </div>
          </div>

          {/* File Upload */}
          <div className="space-y-2">
            <Label htmlFor="video">Video File *</Label>
            <Input
              id="video"
              name="video"
              type="file"
              accept="video/*"
              onChange={handleFileChange}
              required
              disabled={isPending}
            />
            {selectedFile && (
              <div className="text-sm text-muted-foreground p-2 bg-muted rounded">
                <p><strong>Selected:</strong> {selectedFile.name}</p>
                <p><strong>Size:</strong> {formatFileSize(selectedFile.size)}</p>
                <p><strong>Type:</strong> {selectedFile.type}</p>
              </div>
            )}
            {fieldErrors.name && (
              <p className="text-sm text-red-600">{fieldErrors.name[0]}</p>
            )}
          </div>
          
          {/* Upload Progress */}
          {uploadProgress > 0 && (
            <div className="space-y-2">
              <Progress value={uploadProgress} className="w-full" />
              <p className="text-sm text-muted-foreground text-center">
                {uploadProgress}% uploaded
              </p>
            </div>
          )}
          
          {/* Submit Button */}
          <div className="flex justify-end space-x-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsOpen(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={isPending || !selectedFile}
            >
              {isPending ? "Uploading..." : "Upload Video"}
            </Button>
          </div>
          
          {/* Status Message */}
          {uploadStatus && (
            <div className={`text-sm p-2 rounded ${
              uploadStatus.includes('successful') 
                ? 'text-green-600 bg-green-50' 
                : uploadStatus.includes('failed')
                ? 'text-red-600 bg-red-50'
                : 'text-blue-600 bg-blue-50'
            }`}>
              {uploadStatus}
            </div>
          )}
        </form>
      </DialogContent>
    </Dialog>
  )
}

// Simple upload form for embedding in pages (without dialog)
export function VideoUploadFormInline({ onSuccess, onError }: Omit<VideoUploadFormProps, 'triggerButton'>) {
  const [isPending, startTransition] = useTransition()
  const [uploadProgress, setUploadProgress] = useState(0)
  const [uploadStatus, setUploadStatus] = useState<string>("")
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({})

  function handleSubmit(formData: FormData) {
    setUploadStatus("Uploading...")
    setUploadProgress(0)
    setFieldErrors({})

    const progressInterval = setInterval(() => {
      setUploadProgress(prev => Math.min(prev + 10, 90))
    }, 300)

    startTransition(async () => {
      try {
        const result = await uploadVideoToGCP(formData)
        
        clearInterval(progressInterval)
        
        if (result.success) {
          setUploadStatus(`Upload successful!`)
          setUploadProgress(100)
          setSelectedFile(null)
          
          const form = document.getElementById('inline-video-upload-form') as HTMLFormElement
          form?.reset()
          
          onSuccess?.(result)
          
          setTimeout(() => {
            setUploadStatus("")
            setUploadProgress(0)
          }, 3000)
        } else {
          setUploadStatus(`Upload failed: ${result.error}`)
          setUploadProgress(0)
          if (result.fieldErrors) {
            setFieldErrors(result.fieldErrors)
          }
          onError?.(result.error)
        }
      } catch (error) {
        clearInterval(progressInterval)
        const errorMessage = error instanceof Error ? error.message : 'Unknown error'
        setUploadStatus(`Upload failed: ${errorMessage}`)
        setUploadProgress(0)
        onError?.(errorMessage)
      }
    })
  }

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      setSelectedFile(file)
      setUploadStatus("")
      setFieldErrors({})
      
      if (file.size > 500 * 1024 * 1024) {
        setUploadStatus("File size must be less than 500MB")
        return
      }
      
      if (!file.type.startsWith('video/')) {
        setUploadStatus("Please select a video file")
        return
      }
    }
  }

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Upload Video to Cloud Storage</CardTitle>
      </CardHeader>
      <CardContent>
        <form id="inline-video-upload-form" action={handleSubmit} className="space-y-4">
          {/* Same form fields as dialog version */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="inline-listTitle">Video List Title *</Label>
              <Input
                id="inline-listTitle"
                name="listTitle"
                placeholder="e.g., My Video Collection"
                required
                disabled={isPending}
              />
              {fieldErrors.listTitle && (
                <p className="text-sm text-red-600">{fieldErrors.listTitle[0]}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="inline-title">Video Title *</Label>
              <Input
                id="inline-title"
                name="title"
                placeholder="Enter video title"
                required
                disabled={isPending}
              />
              {fieldErrors.title && (
                <p className="text-sm text-red-600">{fieldErrors.title[0]}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="inline-listDescription">Video List Description</Label>
              <Textarea
                id="inline-listDescription"
                name="listDescription"
                placeholder="Description (optional)"
                disabled={isPending}
                rows={2}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="inline-description">Video Description</Label>
              <Textarea
                id="inline-description"
                name="description"
                placeholder="Video description (optional)"
                disabled={isPending}
                rows={2}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="inline-video">Video File *</Label>
            <Input
              id="inline-video"
              name="video"
              type="file"
              accept="video/*"
              onChange={handleFileChange}
              required
              disabled={isPending}
            />
            {selectedFile && (
              <div className="text-sm text-muted-foreground p-2 bg-muted rounded">
                <p><strong>Selected:</strong> {selectedFile.name}</p>
                <p><strong>Size:</strong> {formatFileSize(selectedFile.size)}</p>
                <p><strong>Type:</strong> {selectedFile.type}</p>
              </div>
            )}
          </div>
          
          {uploadProgress > 0 && (
            <div className="space-y-2">
              <Progress value={uploadProgress} className="w-full" />
              <p className="text-sm text-muted-foreground text-center">
                {uploadProgress}% uploaded
              </p>
            </div>
          )}
          
          <Button 
            type="submit" 
            disabled={isPending || !selectedFile}
            className="w-full"
          >
            {isPending ? "Uploading..." : "Upload Video"}
          </Button>
          
          {uploadStatus && (
            <div className={`text-sm p-2 rounded ${
              uploadStatus.includes('successful') 
                ? 'text-green-600 bg-green-50' 
                : uploadStatus.includes('failed')
                ? 'text-red-600 bg-red-50'
                : 'text-blue-600 bg-blue-50'
            }`}>
              {uploadStatus}
            </div>
          )}
        </form>
      </CardContent>
    </Card>
  )
}
