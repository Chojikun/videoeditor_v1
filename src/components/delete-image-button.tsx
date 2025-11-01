"use client"

import { useState, useTransition } from "react"
import { Button } from "@/components/ui/button"
import { TrashIcon } from "lucide-react"
import { deleteImageFromGCP } from "@/lib/actions/image-upload"

interface DeleteImageButtonProps {
  imageId: string;
}

export function DeleteImageButton({ imageId }: DeleteImageButtonProps) {
  const [isPending, startTransition] = useTransition()
  const [showConfirm, setShowConfirm] = useState(false)

  function handleDelete() {
    if (!showConfirm) {
      setShowConfirm(true)
      // Reset confirmation after 3 seconds
      setTimeout(() => setShowConfirm(false), 3000)
      return
    }

    startTransition(async () => {
      try {
        await deleteImageFromGCP(imageId)
        // Success - page will revalidate automatically
      } catch (error) {
        console.error("Failed to delete image:", error)
        alert("Failed to delete image. Please try again.")
      }
    })
  }

  return (
    <Button
      variant={showConfirm ? "destructive" : "secondary"}
      size="sm"
      onClick={handleDelete}
      disabled={isPending}
      className="shadow-md"
    >
      <TrashIcon className="h-4 w-4" />
      {showConfirm ? "Confirm?" : ""}
    </Button>
  )
}

