// src/App.jsx
import { Suspense, useEffect } from "react";

// Components
import ErrorBoundary from "./components/common/ErrorBoundary";
import FileBrowser from "./components/FileBrowser/FileBrowser";
import Footer from "./components/layout/Footer";
import Header from "./components/layout/Header";
import S3Configuration from "./components/S3Configuration/S3Configuration";
import { ThemeProvider } from "./components/theme-provider";

import connectionStore from "./store/connectionStore";

const LoadingOverlay = ({ message }) => (
  <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center">
    <div className="bg-card p-6 rounded-lg border shadow-lg">
      <div className="flex items-center space-x-3">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        <span className="text-sm font-medium">{message}</span>
      </div>
    </div>
  </div>
);

function AppContent() {
  const {
    isConnected,
    isConnecting,
    isRefreshing,
    connectionHealth,
    connectionConfig,
    connect,
    disconnect,
    refresh,
    startHealthMonitoring,
    autoReconnect,
    getS3Service,
  } = connectionStore();

  const s3Service =
    typeof getS3Service === "function" ? getS3Service() : undefined;

  // Auto-reconnect on app load
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!isConnected && !isConnecting && connectionConfig) {
        try {
          const result = await autoReconnect();
          if (!cancelled && result?.success) {
            console.log(
              `Successfully reconnected to S3 bucket "${connectionConfig.bucketName}"`
            );
          }
        } catch (error) {
          console.error("Auto-reconnect failed:", error);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isConnected, isConnecting, connectionConfig, autoReconnect]);

  // Health monitoring for active connections
  useEffect(() => {
    if (!isConnected) return;
    const interval = startHealthMonitoring?.();
    // optional: look at current health
    const ch = connectionStore.getState().connectionHealth;
    if (ch && !ch.healthy) console.error("Connection Issue:", ch.reason);
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isConnected, startHealthMonitoring]);

  // Global listeners
  useEffect(() => {
    const handleUnhandledRejection = (event) => {
      console.error("Unhandled promise rejection:", event.reason);
      if (event.reason?.message?.includes("S3") || event.reason?.code) {
        console.error(
          "Unexpected Error: An unexpected error occurred. Please try refreshing the page."
        );
      }
    };
    window.addEventListener("unhandledrejection", handleUnhandledRejection);
    return () => {
      window.removeEventListener(
        "unhandledrejection",
        handleUnhandledRejection
      );
    };
  }, []);

  useEffect(() => {
    const handleError = (event) => {
      if (event?.error?.name === "ChunkLoadError") {
        console.error(
          "Loading Error: Failed to load application resources. Please refresh the page."
        );
      }
    };
    window.addEventListener("error", handleError);
    return () => {
      window.removeEventListener("error", handleError);
    };
  }, []);

  // UI handlers
  const handleConnect = async (config) => {
    try {
      console.log(
        `Connecting to bucket "${config.bucketName}" in ${config.region}...`
      );
      await connect(config);
      console.log(`Successfully connected to S3 bucket "${config.bucketName}"`);
    } catch (error) {
      console.error("Connection error:", error);
      let errorTitle = "Connection Failed";
      let errorDescription = error.message;

      if (error.code === "NoSuchBucket") {
        errorTitle = "Bucket Not Found";
        errorDescription = `The bucket "${config.bucketName}" does not exist in ${config.region}`;
      } else if (error.code === "AccessDenied") {
        errorTitle = "Access Denied";
        errorDescription =
          "Please check your AWS credentials and bucket permissions";
      } else if (error.code === "InvalidAccessKeyId") {
        errorTitle = "Invalid Access Key";
        errorDescription = "The provided AWS Access Key ID is invalid";
      } else if (error.code === "SignatureDoesNotMatch") {
        errorTitle = "Invalid Secret Key";
        errorDescription = "The provided AWS Secret Access Key is invalid";
      } else if (error.retryable) {
        errorTitle = "Network Error";
        errorDescription =
          "Connection failed. Please check your internet connection and try again";
      }

      console.error(`${errorTitle}: ${errorDescription}`);
      throw error;
    }
  };

  const handleDisconnect = () => {
    if (
      window.confirm(
        "Disconnect from S3? Any ongoing uploads will be cancelled."
      )
    ) {
      try {
        const activeUploads = disconnect?.() || [];
        let message = "Disconnected from S3";
        if (activeUploads.length > 0) {
          message += `. ${activeUploads.length} active upload(s) were cancelled.`;
        }
        console.log(message);
      } catch (error) {
        console.error("Disconnect error:", error);
        console.error(
          "There was an issue disconnecting. Please refresh the page."
        );
      }
    }
  };

  const handleRefresh = () => {
    if (isRefreshing) return;
    const result = refresh?.();
    if (result?.success) {
      console.log("File list updated");
    } else {
      console.error("Refresh error:", result?.error);
      console.error("Could not refresh file list. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {isConnecting && <LoadingOverlay message="Connecting to S3..." />}

      <Suspense fallback={null}>
        <Header
          isConnected={isConnected}
          s3Service={s3Service}
          onRefresh={handleRefresh}
          onDisconnect={handleDisconnect}
          isRefreshing={isRefreshing}
          connectionHealth={connectionHealth}
          /* Auth props removed */
        />
      </Suspense>

      <main className="flex-1 ml-3 mr-3">
        <Suspense fallback={<LoadingOverlay message="Loading…" />}>
          {!isConnected ? (
            <ErrorBoundary>
              <S3Configuration
                onConnect={handleConnect}
                isConnecting={isConnecting}
                /* Auth props removed */
              />
            </ErrorBoundary>
          ) : (
            <ErrorBoundary>
              <FileBrowser
                s3Service={s3Service}
                onDisconnect={handleDisconnect}
              />
            </ErrorBoundary>
          )}
        </Suspense>
      </main>

      <Suspense fallback={null}>
        <Footer />
      </Suspense>
    </div>
  );
}

const App = () => {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
        <AppContent />
      </ThemeProvider>
    </ErrorBoundary>
  );
};

export default App;
