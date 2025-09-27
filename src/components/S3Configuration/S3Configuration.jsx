// components/S3Configuration/S3Configuration.jsx
import {
  AlertTriangle,
  CheckCircle,
  Cloud,
  Copy,
  ExternalLink,
  Loader2,
  Shield,
  Users
} from "lucide-react";
import React, { useCallback, useState } from "react";

import useLocalStorage from "../../hooks/useLocalStorage";
import connectionStore from "../../store/connectionStore";
import { CORS_POLICY, REGIONS } from "../../utils/constants";
import { Button } from "../ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Checkbox } from "../ui/checkbox";
import { Input } from "../ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";

/**
 * Props:
 * - onConnect(config): Promise<void>  // should configure S3Service with provided credentials
 * - isConnecting: boolean
 */
function S3Configuration({ onConnect, isConnecting }) {
  const [config, setConfig] = useLocalStorage("s3-config", {
    accessKeyId: "",
    secretAccessKey: "",
    region: "us-east-1",
    bucketName: "",
  });

  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [activeTab, setActiveTab] = useState("config");
  const [testingConnection, setTestingConnection] = useState(false);
  const [saveAsProfile, setSaveAsProfile] = useState(false);
  const [profileName, setProfileName] = useState("");

  const { profiles, saveProfile, connectToProfile } = connectionStore();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      // Validate required fields
      if (!config.accessKeyId?.trim()) {
        throw new Error("Access Key ID is required");
      }
      if (!config.secretAccessKey?.trim()) {
        throw new Error("Secret Access Key is required");
      }
      if (!config.bucketName?.trim()) {
        throw new Error("Bucket name is required");
      }
      if (!config.region?.trim()) {
        throw new Error("Region is required");
      }

      // Save as profile if requested
      if (saveAsProfile) {
        if (!profileName.trim()) {
          throw new Error("Profile name is required when saving as profile");
        }
        const profile = {
          name: profileName.trim(),
          ...config,
        };
        saveProfile(profile);
        console.log(`Profile Saved: "${profileName}"`);
      }

      console.log("Connecting to S3…");
      await onConnect(config);
    } catch (err) {
      setError(err.message);
      if (err.message.toLowerCase().includes("required")) {
        console.error("Validation Error:", err.message);
      }
    }
  };

  const handleInputChange = useCallback(
    (field, value) => {
      setConfig((prev) => ({ ...prev, [field]: value }));
      setError("");
    },
    [setConfig]
  );

  const clearConfig = useCallback(() => {
    setConfig({
      accessKeyId: "",
      secretAccessKey: "",
      region: "us-east-1",
      bucketName: "",
    });
    setSaveAsProfile(false);
    setProfileName("");
    setError("");
    console.log("Configuration Cleared: credentials removed from localStorage");
  }, [setConfig]);

  const testConnection = useCallback(async () => {
    // Quick sanity checks before test
    if (!config.accessKeyId || !config.secretAccessKey || !config.bucketName || !config.region) {
      setError("Please fill in Access Key, Secret Key, Region and Bucket before testing");
      return;
    }
    setTestingConnection(true);
    setError("");

    try {
      // If you expose an `onTest` prop you can call that instead.
      // For now we just attempt a configure/connect and rely on onConnect to validate.
      console.log("Testing Connection: attempting to connect with provided credentials…");
      await onConnect(config);
      console.log("Connection Test Successful");
    } catch (err) {
      setError(err.message || "Connection test failed");
      console.error("Connection Test Failed:", err);
    } finally {
      setTestingConnection(false);
    }
  }, [config, onConnect]);

  const copyToClipboard = (text) => {
    navigator.clipboard
      .writeText(text)
      .then(() => console.log("Copied to Clipboard"))
      .catch(() => console.error("Copy Failed"));
  };

  const isFormValid =
    Boolean(config.accessKeyId) &&
    Boolean(config.secretAccessKey) &&
    Boolean(config.region) &&
    Boolean(config.bucketName);

  return (
    <div className="container mx-auto px-2 py-4 max-w-5xl">
      {/* Hero */}
      <div className="text-center mb-8">
        <div className="relative inline-block mb-4">
          <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl scale-125" />
          <div className="relative bg-gradient-to-br from-primary/20 to-primary/10 p-4 rounded-2xl border border-primary/20">
            <Cloud className="w-12 h-12 text-primary mx-auto" />
          </div>
        </div>
        <h1 className="text-2xl font-bold mb-2">Connect to AWS S3</h1>
        <p className="text-sm text-muted-foreground mb-4 max-w-xl mx-auto">
          Securely manage your S3 buckets using credentials stored locally in your browser.
        </p>
      </div>

      <Card className="max-w-3xl mx-auto border shadow-md">
        <CardHeader className="text-center">
          <CardTitle className="text-lg">Configuration Setup</CardTitle>
          <CardDescription className="text-sm">Enter your AWS credentials to continue.</CardDescription>
        </CardHeader>

        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList
              className="grid grid-cols-3 w-full mb-4 text-sm gap-0
               bg-[var(--color-background)]
               rounded-md"
            >
              <TabsTrigger
                value="config"
                className="w-full h-10
                 rounded-none
                 border border-[var(--color-border)]
                 bg-[var(--color-card)]
                 text-[var(--color-foreground)]
                 transition-colors
                 hover:bg-[var(--color-secondary)]
                 data-[state=active]:bg-[var(--color-primary)]
                 data-[state=active]:text-[var(--color-primary-foreground)]
                 data-[state=active]:shadow-none
                 focus-visible:outline-none
                 focus-visible:ring-2 focus-visible:ring-[var(--color-ring)]
                 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-background)]
                 first:rounded-l-md last:rounded-r-md"
              >
                Configuration
              </TabsTrigger>

              <TabsTrigger
                value="help"
                className="w-full h-10
                 rounded-none
                 border border-[var(--color-border)] -ml-px
                 bg-[var(--color-card)]
                 text-[var(--color-foreground)]
                 transition-colors
                 hover:bg-[var(--color-secondary)]
                 data-[state=active]:bg-[var(--color-primary)]
                 data-[state=active]:text-[var(--color-primary-foreground)]
                 data-[state=active]:shadow-none
                 focus-visible:outline-none
                 focus-visible:ring-2 focus-visible:ring-[var(--color-ring)]
                 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-background)]"
              >
                Setup Guide
              </TabsTrigger>

              <TabsTrigger
                value="security"
                className="w-full h-10
                 rounded-none
                 border border-[var(--color-border)] -ml-px
                 bg-[var(--color-card)]
                 text-[var(--color-foreground)]
                 transition-colors
                 hover:bg-[var(--color-secondary)]
                 data-[state=active]:bg-[var(--color-primary)]
                 data-[state=active]:text-[var(--color-primary-foreground)]
                 data-[state=active]:shadow-none
                 focus-visible:outline-none
                 focus-visible:ring-2 focus-visible:ring-[var(--color-ring)]
                 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-background)]
                 last:rounded-r-md"
              >
                Security
              </TabsTrigger>
            </TabsList>

            <TabsContent value="config">
              {error && (
                <div className="mb-4 p-4 bg-destructive/10 border border-destructive/20 rounded-lg text-sm">
                  <div className="flex items-start">
                    <AlertTriangle className="w-4 h-4 text-destructive mr-3 mt-0.5" />
                    <div className="flex-1">
                      <p className="font-semibold text-destructive mb-1">Connection Failed</p>
                      <p className="text-destructive/80 mb-2">{error}</p>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setError("")}
                        className="text-destructive border-destructive hover:bg-destructive/10"
                      >
                        Dismiss
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Access Key ID */}
                  <div>
                    <label className="text-sm font-medium">Access Key ID *</label>
                    <input
                      type="text"
                      value={config.accessKeyId}
                      onChange={(e) => handleInputChange("accessKeyId", e.target.value)}
                      placeholder="AKIA..."
                      className="w-full px-3 py-2 border border-border rounded-md text-sm bg-background placeholder:text-muted-foreground"
                      disabled={isConnecting}
                      autoComplete="off"
                    />
                  </div>

                  {/* Secret Access Key */}
                  <div className="relative">
                    <label className="text-sm font-medium">Secret Access Key *</label>
                    <input
                      type={showPassword ? "text" : "password"}
                      value={config.secretAccessKey}
                      onChange={(e) => handleInputChange("secretAccessKey", e.target.value)}
                      placeholder="Secret key"
                      className="w-full px-3 py-2 border border-border rounded-md text-sm bg-background pr-10 placeholder:text-muted-foreground"
                      disabled={isConnecting}
                      autoComplete="off"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => setShowPassword((s) => !s)}
                      className="absolute right-1 top-6 h-8 w-8"
                      disabled={isConnecting}
                      aria-label={showPassword ? "Hide secret" : "Show secret"}
                    >
                      {showPassword ? (
                        // Using Shield as a neutral icon for "hide"; swap for EyeOff if you prefer
                        <Shield className="w-4 h-4" />
                      ) : (
                        <Shield className="w-4 h-4" />
                      )}
                    </Button>
                  </div>

                  {/* Region */}
                  <div>
                    <label className="text-sm font-medium">AWS Region *</label>
                    <select
                      value={config.region}
                      onChange={(e) => handleInputChange("region", e.target.value)}
                      className="w-full px-3 py-2 border border-border rounded-md text-sm bg-background"
                      disabled={isConnecting}
                    >
                      {REGIONS.map(({ value, label }) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Bucket Name */}
                  <div>
                    <label className="text-sm font-medium">Bucket Name *</label>
                    <input
                      type="text"
                      value={config.bucketName}
                      onChange={(e) => handleInputChange("bucketName", e.target.value.toLowerCase())}
                      placeholder="my-bucket"
                      className="w-full px-3 py-2 border border-border rounded-md text-sm bg-background placeholder:text-muted-foreground"
                      disabled={isConnecting}
                      autoComplete="off"
                    />
                  </div>
                </div>

                {/* Profile Options */}
                <div className="border-t pt-4 space-y-4">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="saveAsProfile"
                      checked={saveAsProfile}
                      onCheckedChange={(v) => setSaveAsProfile(Boolean(v))}
                    />
                    <label htmlFor="saveAsProfile" className="text-sm font-medium cursor-pointer">
                      Save as profile for quick access
                    </label>
                  </div>

                  {saveAsProfile && (
                    <div>
                      <label className="text-sm font-medium">Profile Name *</label>
                      <Input
                        type="text"
                        value={profileName}
                        onChange={(e) => setProfileName(e.target.value)}
                        placeholder="e.g., Production, Development"
                        className="mt-1"
                      />
                    </div>
                  )}

                  {/* Quick Profile Selection */}
                  {profiles.length > 0 && (
                    <div>
                      <label className="text-sm font-medium mb-2 block">Or connect using saved profile:</label>
                      <div className="grid gap-2">
                        {profiles.map((profile) => (
                          <div
                            key={profile.id}
                            className="flex items-center justify-between p-3 border rounded-md hover:bg-muted/50"
                          >
                            <div className="flex-1">
                              <div className="font-medium text-sm">{profile.name}</div>
                              <div className="text-xs text-muted-foreground">
                                {profile.bucketName} • {profile.region}
                              </div>
                            </div>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={async () => {
                                try {
                                  await connectToProfile(profile.id);
                                  console.log(`Connected to "${profile.name}"`);
                                } catch (err) {
                                  setError(err.message);
                                  console.error("Connection Failed:", err.message);
                                }
                              }}
                              disabled={isConnecting}
                              className="text-green-600 border-green-300 hover:bg-green-50 dark:text-green-400 dark:border-green-700"
                            >
                              <Users className="w-4 h-4 mr-1" />
                              Connect
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row gap-3">
                  <Button type="submit" className="flex-1 h-11 text-sm" disabled={isConnecting || !isFormValid}>
                    {isConnecting ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Connecting...
                      </>
                    ) : (
                      <>
                        <Cloud className="w-4 h-4 mr-2" />
                        Connect
                      </>
                    )}
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={testConnection}
                    className="h-11 text-sm"
                    disabled={isConnecting || testingConnection || !isFormValid}
                  >
                    {testingConnection ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Testing...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Test
                      </>
                    )}
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={clearConfig}
                    className="h-11 text-sm"
                    disabled={isConnecting}
                  >
                    Clear
                  </Button>
                </div>
              </form>
            </TabsContent>

            <TabsContent value="help" className="space-y-4">
              <div className="bg-blue-50 dark:bg-blue-950/20 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
                <h4 className="font-medium text-blue-800 dark:text-blue-200 mb-3">🚀 Quick Setup Guide</h4>
                <ol className="text-sm text-blue-700 dark:text-blue-300 space-y-2 list-decimal list-inside">
                  <li>Sign in to your AWS Console</li>
                  <li>Navigate to IAM → Users → Create User</li>
                  <li>Attach a minimally‑privileged S3 policy (avoid full admin in production)</li>
                  <li>Generate Access Keys in the Security Credentials tab</li>
                  <li>Copy the Access Key ID and Secret Access Key here</li>
                  <li>Enter your S3 bucket name and region</li>
                </ol>
              </div>

              <div className="bg-yellow-50 dark:bg-yellow-950/20 rounded-lg p-4 border border-yellow-200 dark:border-yellow-800">
                <h4 className="font-medium text-yellow-800 dark:text-yellow-200 mb-3">⚠️ CORS Configuration</h4>
                <p className="text-sm text-yellow-700 dark:text-yellow-300 mb-3">
                  Your S3 bucket needs CORS configuration to work with this app:
                </p>
                <div className="bg-white dark:bg-gray-900 rounded border p-3 mb-3">
                  <pre className="text-xs text-gray-800 dark:text-gray-200 overflow-x-auto">{CORS_POLICY}</pre>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => copyToClipboard(CORS_POLICY)}
                    className="text-yellow-800 border-yellow-300"
                  >
                    <Copy className="w-3 h-3 mr-1" />
                    Copy CORS Policy
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      window.open("https://docs.aws.amazon.com/AmazonS3/latest/userguide/cors.html", "_blank")
                    }
                    className="text-yellow-800 border-yellow-300"
                  >
                    <ExternalLink className="w-3 h-3 mr-1" />
                    AWS Docs
                  </Button>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="security" className="space-y-4">
              <div className="bg-green-50 dark:bg-green-950/20 rounded-lg p-4 border border-green-200 dark:border-green-800">
                <h4 className="font-medium text-green-800 dark:text-green-200 mb-3">🔒 Security Notes</h4>
                <ul className="text-sm text-green-700 dark:text-green-300 space-y-2">
                  <li>• Credentials are saved in your browser’s <strong>localStorage</strong>.</li>
                  <li>• Anyone with local access or an injected script could read them.</li>
                  <li>• Prefer short‑lived keys if possible; rotate regularly.</li>
                  <li>• Use HTTPS only and restrict S3 IAM permissions to the minimum needed.</li>
                </ul>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}

export default React.memo(S3Configuration);
