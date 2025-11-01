"use client"

import { useState, useTransition } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Progress } from "@/components/ui/progress"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { uploadImageToGCP, type ImageUploadResult } from "@/lib/actions/image-upload"

interface ImageUploadFormProps {
  triggerButton?: React.ReactNode;
  onSuccess?: (result: ImageUploadResult & { success: true }) => void;
  onError?: (error: string) => void;
}

export function ImageUploadForm({ 
  triggerButton, 
  onSuccess, 
  onError 
}: ImageUploadFormProps) {
  const [isPending, startTransition] = useTransition()
  const [uploadProgress, setUploadProgress] = useState(0)
  const [uploadStatus, setUploadStatus] = useState<string>("")
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string>("")
  const [isOpen, setIsOpen] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({})

  function handleSubmit(formData: FormData) {
    setUploadStatus("Uploading...")
    setUploadProgress(0)
    setFieldErrors({})

    // Simulate progress for user feedback
    const progressInterval = setInterval(() => {
      setUploadProgress(prev => Math.min(prev + 10, 90))
    }, 200)

    startTransition(async () => {
      try {
        const result = await uploadImageToGCP(formData)
        
        clearInterval(progressInterval)
        
        if (result.success) {
          setUploadStatus(`Upload successful!`)
          setUploadProgress(100)
          setSelectedFile(null)
          setPreviewUrl("")
          
          // Reset form
          const form = document.getElementById('image-upload-form') as HTMLFormElement
          form?.reset()
          
          // Close dialog and call success callback
          setTimeout(() => {
            setIsOpen(false)
            onSuccess?.(result)
            setUploadStatus("")
            setUploadProgress(0)
          }, 1000)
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
      setFieldErrors({})
      
      // Validate file size (10MB limit)
      if (file.size > 10 * 1024 * 1024) {
        setUploadStatus("File size must be less than 10MB")
        return
      }
      
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setUploadStatus("Please select an image file")
        return
      }
      
      setSelectedFile(file)
      setUploadStatus("")
      
      // Create preview URL
      const reader = new FileReader()
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const defaultTrigger = (
    <Button>
      Upload Image
    </Button>
  )

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {triggerButton || defaultTrigger}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Upload Image to Cloud Storage</DialogTitle>
        </DialogHeader>
        
        <form id="image-upload-form" action={handleSubmit} className="space-y-4">
          {/* Image File Upload */}
          <div className="space-y-2">
            <Label htmlFor="image">Image File *</Label>
            <Input
              id="image"
              name="image"
              type="file"
              accept="image/*"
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

          {/* Image Preview */}
          {previewUrl && (
            <div className="space-y-2">
              <Label>Preview</Label>
              <div className="border rounded-md overflow-hidden bg-muted">
                <img 
                  src={previewUrl} 
                  alt="Preview" 
                  className="w-full h-auto max-h-48 object-contain"
                />
              </div>
            </div>
          )}

          {/* Image Title */}
          <div className="space-y-2">
            <Label htmlFor="title">Image Title *</Label>
            <Input
              id="title"
              name="title"
              placeholder="Enter image title"
              required
              disabled={isPending}
            />
            {fieldErrors.title && (
              <p className="text-sm text-red-600">{fieldErrors.title[0]}</p>
            )}
          </div>

          {/* Image Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description (Optional)</Label>
            <Textarea
              id="description"
              name="description"
              placeholder="Image description"
              disabled={isPending}
              rows={3}
            />
            {fieldErrors.description && (
              <p className="text-sm text-red-600">{fieldErrors.description[0]}</p>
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
          
          {/* Submit Buttons */}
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
              {isPending ? "Uploading..." : "Upload Image"}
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

