import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { validateGCPEnv } from "@/lib/env-validation";
import { Storage } from '@google-cloud/storage';

export default async function GCPDebugPage() {
  const { userId } = await auth();
  
  if (!userId) {
    redirect("/");
  }

  // Test environment variables
  let envStatus = "❌ Failed";
  let envError = "";
  let gcpConfig: any = null;
  
  try {
    gcpConfig = validateGCPEnv();
    envStatus = "✅ Valid";
  } catch (error) {
    envError = error instanceof Error ? error.message : "Unknown error";
  }

  // Test GCP connection
  let connectionStatus = "❌ Failed";
  let connectionError = "";
  let bucketInfo = null;

  if (gcpConfig) {
    try {
      const storage = new Storage({
        projectId: gcpConfig.GOOGLE_CLOUD_PROJECT_ID,
        keyFilename: gcpConfig.GOOGLE_APPLICATION_CREDENTIALS,
      });

      const bucket = storage.bucket(gcpConfig.GOOGLE_CLOUD_BUCKET);
      
      // Test bucket access
      const [exists] = await bucket.exists();
      if (exists) {
        connectionStatus = "✅ Connected";
        
        // Get some bucket metadata
        const [metadata] = await bucket.getMetadata();
        bucketInfo = {
          name: metadata.name,
          location: metadata.location,
          storageClass: metadata.storageClass,
          created: metadata.timeCreated,
        };
      } else {
        connectionStatus = "❌ Bucket not found";
        connectionError = "The specified bucket does not exist";
      }
    } catch (error) {
      connectionError = error instanceof Error ? error.message : "Unknown connection error";
    }
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">GCP Configuration Debug</h1>
        <p className="text-muted-foreground">
          Check your Google Cloud Storage configuration and connection.
        </p>
      </div>

      {/* Environment Variables Status */}
      <Card>
        <CardHeader>
          <CardTitle>Environment Variables</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <span>Status:</span>
            <Badge variant={envStatus.includes("✅") ? "default" : "destructive"}>
              {envStatus}
            </Badge>
          </div>
          
          {envError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded">
              <p className="text-red-700 text-sm">{envError}</p>
            </div>
          )}

          {gcpConfig && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm">Project ID:</span>
                <code className="text-sm bg-muted px-2 py-1 rounded">
                  {gcpConfig.GOOGLE_CLOUD_PROJECT_ID}
                </code>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Bucket Name:</span>
                <code className="text-sm bg-muted px-2 py-1 rounded">
                  {gcpConfig.GOOGLE_CLOUD_BUCKET}
                </code>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Credentials Path:</span>
                <code className="text-sm bg-muted px-2 py-1 rounded">
                  {gcpConfig.GOOGLE_APPLICATION_CREDENTIALS}
                </code>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* GCP Connection Status */}
      <Card>
        <CardHeader>
          <CardTitle>GCP Connection</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <span>Status:</span>
            <Badge variant={connectionStatus.includes("✅") ? "default" : "destructive"}>
              {connectionStatus}
            </Badge>
          </div>

          {connectionError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded">
              <p className="text-red-700 text-sm">{connectionError}</p>
            </div>
          )}

          {bucketInfo && (
            <div className="space-y-2">
              <h4 className="font-semibold">Bucket Information:</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium">Name:</span>
                  <p className="text-muted-foreground">{bucketInfo.name}</p>
                </div>
                <div>
                  <span className="font-medium">Location:</span>
                  <p className="text-muted-foreground">{bucketInfo.location}</p>
                </div>
                <div>
                  <span className="font-medium">Storage Class:</span>
                  <p className="text-muted-foreground">{bucketInfo.storageClass}</p>
                </div>
                <div>
                  <span className="font-medium">Created:</span>
                  <p className="text-muted-foreground">
                    {new Date(bucketInfo.created).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Setup Instructions */}
      <Card>
        <CardHeader>
          <CardTitle>Setup Instructions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-sm space-y-2">
            <p>If you're seeing errors, please ensure:</p>
            <ol className="list-decimal list-inside space-y-1 ml-4">
              <li>Your <code>.env.local</code> file contains all required GCP variables</li>
              <li>Your service account JSON file exists at the specified path</li>
              <li>Your service account has the correct permissions</li>
              <li>Your GCP bucket exists and is accessible</li>
            </ol>
          </div>
          
          <div className="p-3 bg-blue-50 border border-blue-200 rounded">
            <p className="text-blue-700 text-sm">
              <strong>Need help?</strong> Check the <code>GCP_SETUP_INSTRUCTIONS.md</code> file 
              in your project root for detailed setup instructions.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
