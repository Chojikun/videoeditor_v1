import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { VideoUploadFormInline } from "@/components/forms/video-upload-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function TestUploadPage() {
  const { userId } = await auth();
  
  if (!userId) {
    redirect("/");
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Test Video Upload</h1>
        <p className="text-muted-foreground">
          Test the video upload functionality to Google Cloud Storage.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Upload Form */}
        <div>
          <VideoUploadFormInline 
            onSuccess={(result) => {
              console.log("Upload successful:", result);
              alert(`Upload successful! Video URL: ${result.videoUrl}`);
            }}
            onError={(error) => {
              console.error("Upload error:", error);
              alert(`Upload failed: ${error}`);
            }}
          />
        </div>

        {/* Instructions */}
        <Card>
          <CardHeader>
            <CardTitle>Testing Instructions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <h4 className="font-semibold">Before Testing:</h4>
              <ol className="list-decimal list-inside text-sm space-y-1">
                <li>Ensure your <code>.env.local</code> contains GCP configuration</li>
                <li>Verify your service account key file exists</li>
                <li>Check that your GCP bucket is created and accessible</li>
              </ol>
            </div>

            <div className="space-y-2">
              <h4 className="font-semibold">Test Steps:</h4>
              <ol className="list-decimal list-inside text-sm space-y-1">
                <li>Fill in all required fields in the form</li>
                <li>Select a video file (max 500MB)</li>
                <li>Click "Upload Video"</li>
                <li>Watch for progress and success/error messages</li>
              </ol>
            </div>

            <div className="space-y-2">
              <h4 className="font-semibold">Expected Results:</h4>
              <ul className="list-disc list-inside text-sm space-y-1">
                <li>Progress bar shows upload progress</li>
                <li>Success message shows video URL</li>
                <li>Video is stored in GCP bucket under <code>videos/[userId]/</code></li>
                <li>Video metadata is saved to MongoDB</li>
              </ul>
            </div>

            <div className="p-3 bg-blue-50 border border-blue-200 rounded">
              <p className="text-blue-700 text-sm">
                <strong>Debug Help:</strong> Visit <code>/debug/gcp</code> to check your 
                GCP configuration status.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
