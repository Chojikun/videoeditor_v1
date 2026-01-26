import { auth } from "@clerk/nextjs/server"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { validateEnvironmentVariables, getFalApiKeyStatus } from "@/lib/env-validation"
import { CheckCircleIcon, XCircleIcon, AlertTriangleIcon } from "lucide-react"
import { db } from "@/db"
import { Video } from "@/db/schema"

export default async function DebugPage() {
  const { userId } = await auth()
  const envValidation = validateEnvironmentVariables()
  const falStatus = getFalApiKeyStatus()

  const envCheck = {
    DATABASE_URL: process.env.DATABASE_URL ? "Set (Hidden)" : "Not Set",
    CLERK_SECRET_KEY: process.env.CLERK_SECRET_KEY ? "Set (Hidden)" : "Not Set",
    // Tampilkan full value hanya jika benar-benar perlu debugging (HATI-HATI)
    ALL_ENV: process.env 
  };

  console.log("🚨🚨🚨 DEBUG ENV START 🚨🚨🚨");
  console.log(JSON.stringify(envCheck, null, 2));
  console.log("🚨🚨🚨 DEBUG ENV END 🚨🚨🚨");
  
  // Test database connection
  let dbStatus = { 
    connected: false, 
    error: null as string | null, 
    testCount: 0
  }
  try {
    await db()
    const testResult = await Video.find().limit(1).lean().exec()
    dbStatus = { connected: true, error: null, testCount: testResult.length }
  } catch (error) {
    dbStatus = { 
      connected: false, 
      error: error instanceof Error ? error.message : 'Unknown database error',
      testCount: 0
    }
  }

  return (
    <div className="container mx-auto py-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">System Debug</h1>
        <p className="text-muted-foreground">
          Diagnostic information for video generation services
        </p>
      </div>

      {/* Authentication Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Authentication Status
            {userId ? (
              <Badge variant="default" className="gap-1">
                <CheckCircleIcon className="h-3 w-3" />
                Authenticated
              </Badge>
            ) : (
              <Badge variant="destructive" className="gap-1">
                <XCircleIcon className="h-3 w-3" />
                Not Authenticated
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {userId ? (
            <div className="space-y-2">
              <p className="text-sm">
                <span className="font-medium">User ID:</span> {userId}
              </p>
              <p className="text-sm text-green-600">
                ✅ Authentication is working correctly
              </p>
            </div>
          ) : (
            <p className="text-sm text-red-600">
              ❌ You need to sign in to use video generation features
            </p>
          )}
        </CardContent>
      </Card>

      {/* Database Connection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Database Connection (MongoDB)
            {dbStatus.connected ? (
              <Badge variant="default" className="gap-1">
                <CheckCircleIcon className="h-3 w-3" />
                Connected
              </Badge>
            ) : (
              <Badge variant="destructive" className="gap-1">
                <XCircleIcon className="h-3 w-3" />
                Failed
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {dbStatus.connected ? (
            <div className="space-y-2">
              <p className="text-sm text-green-600">
                ✅ MongoDB connection is working correctly
              </p>
              <p className="text-xs text-muted-foreground">
                Test query returned {dbStatus.testCount} records
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-sm text-red-600">
                ❌ MongoDB connection failed
              </p>
              <div className="bg-destructive/10 p-3 rounded-lg">
                <p className="text-xs font-medium text-destructive">Error Details:</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {dbStatus.error}
                </p>
              </div>
              <div className="text-xs text-muted-foreground space-y-1">
                <p><strong>Common Solutions:</strong></p>
                <ul className="ml-4 space-y-1">
                  <li>• Check that MONGODB_KEY is correctly set in .env.local</li>
                  <li>• Verify your MongoDB cluster is running and accessible</li>
                  <li>• Check if your IP address is whitelisted in MongoDB Atlas</li>
                  <li>• Verify the connection string format</li>
                  <li>• Example: mongodb+srv://username:password@cluster.mongodb.net/dbname</li>
                </ul>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Environment Variables */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Environment Configuration
            {envValidation.isValid ? (
              <Badge variant="default" className="gap-1">
                <CheckCircleIcon className="h-3 w-3" />
                Valid
              </Badge>
            ) : (
              <Badge variant="destructive" className="gap-1">
                <XCircleIcon className="h-3 w-3" />
                Issues Found
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* FAL API Key */}
            <div className="flex items-center justify-between p-3 border rounded">
              <div>
                <p className="font-medium text-sm">FAL API Key</p>
                <p className="text-xs text-muted-foreground">
                  Required for video generation
                </p>
              </div>
              <div className="flex items-center gap-2">
                {falStatus.status === 'valid' && (
                  <Badge variant="default" className="gap-1">
                    <CheckCircleIcon className="h-3 w-3" />
                    Configured
                  </Badge>
                )}
                {falStatus.status === 'missing' && (
                  <Badge variant="destructive" className="gap-1">
                    <XCircleIcon className="h-3 w-3" />
                    Missing
                  </Badge>
                )}
                {falStatus.status === 'invalid' && (
                  <Badge variant="secondary" className="gap-1">
                    <AlertTriangleIcon className="h-3 w-3" />
                    Invalid
                  </Badge>
                )}
              </div>
            </div>

            {/* Other Environment Variables */}
            <div className="space-y-2">
              <EnvVariableStatus 
                name="NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY" 
                description="Clerk authentication"
                value={process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY}
              />
              <EnvVariableStatus 
                name="CLERK_SECRET_KEY" 
                description="Clerk server authentication"
                value={process.env.CLERK_SECRET_KEY}
                hideValue
              />
              <EnvVariableStatus 
                name="MONGODB_KEY" 
                description="MongoDB connection string"
                value={process.env.MONGODB_KEY}
                hideValue
              />
            </div>

            {!envValidation.isValid && (
              <div className="bg-red-50 border border-red-200 rounded p-4 mt-4">
                <h4 className="font-medium text-red-800 mb-2">Missing Variables:</h4>
                <ul className="text-sm text-red-700 space-y-1">
                  {envValidation.errors.map((error, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <XCircleIcon className="h-4 w-4 mt-0.5 flex-shrink-0" />
                      {error}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Next.js Environment */}
      <Card>
        <CardHeader>
          <CardTitle>Next.js Configuration</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-medium">Node Environment:</span>
              <Badge variant="outline" className="ml-2">
                {process.env.NODE_ENV}
              </Badge>
            </div>
            <div>
              <span className="font-medium">Turbopack:</span>
              <Badge variant="outline" className="ml-2">
                {process.env.TURBOPACK ? 'Enabled' : 'Disabled'}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Setup Instructions */}
      {!envValidation.isValid && (
        <Card className="border-amber-200 bg-amber-50">
          <CardHeader>
            <CardTitle className="text-amber-800">Setup Instructions</CardTitle>
          </CardHeader>
          <CardContent className="text-amber-700">
            <div className="space-y-3">
              <p className="text-sm">
                To fix the configuration issues, create a <code className="bg-amber-100 px-1 rounded">.env.local</code> file 
                in your project root with the following variables:
              </p>
              <pre className="bg-amber-100 p-3 rounded text-xs overflow-x-auto">
{`# fal.ai API for video generation
FAL_KEY=your_fal_api_key_here

# Clerk authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
CLERK_SECRET_KEY=your_clerk_secret_key

# MongoDB Connection String
MONGODB_KEY=mongodb+srv://username:password@cluster.mongodb.net/videoeditor

# Next.js App URL (for webhooks)
NEXT_PUBLIC_APP_URL=http://localhost:3000`}
              </pre>
              <p className="text-sm">
                After adding these variables, restart your development server.
              </p>
              <div className="mt-2 text-xs space-y-1">
                <p><strong>MongoDB Setup:</strong></p>
                <ul className="ml-4 space-y-1">
                  <li>• Create a free cluster at <a href="https://cloud.mongodb.com" className="underline" target="_blank" rel="noopener noreferrer">MongoDB Atlas</a></li>
                  <li>• Create a database user with read/write permissions</li>
                  <li>• Whitelist your IP address (or use 0.0.0.0/0 for development)</li>
                  <li>• Get your connection string from the "Connect" button</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function EnvVariableStatus({ 
  name, 
  description, 
  value, 
  hideValue = false 
}: { 
  name: string
  description: string
  value: string | undefined
  hideValue?: boolean 
}) {
  const isSet = Boolean(value)
  
  return (
    <div className="flex items-center justify-between p-3 border rounded">
      <div>
        <p className="font-medium text-sm">{name}</p>
        <p className="text-xs text-muted-foreground">{description}</p>
        {isSet && !hideValue && (
          <p className="text-xs font-mono bg-muted px-2 py-1 rounded mt-1">
            {value!.length > 50 ? `${value!.substring(0, 50)}...` : value}
          </p>
        )}
      </div>
      {isSet ? (
        <Badge variant="default" className="gap-1">
          <CheckCircleIcon className="h-3 w-3" />
          Set
        </Badge>
      ) : (
        <Badge variant="destructive" className="gap-1">
          <XCircleIcon className="h-3 w-3" />
          Missing
        </Badge>
      )}
    </div>
  )
}
