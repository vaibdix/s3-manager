import { Cloud, Link, LogOut, RefreshCw, Shield, User, Users } from "lucide-react";
import { useMemo, useState } from "react";

import authStore from "../../store/authStore";
import connectionStore from "../../store/connectionStore";
import ProfileManagerModal from "../modal/ProfileManagerModal";
import SharedLinksModal from "../modal/SharedLinksModal";
import { ModeToggle } from "../mode-toggle";
import { Button } from "../ui/button";

function Header({
  isConnected,
  s3Service,
  onRefresh,
  onDisconnect,
  isRefreshing,
  isAuthenticated,
  onShowAuth,
}) {

  const [showSharedLinks, setShowSharedLinks] = useState(false);
  const [showProfileManager, setShowProfileManager] = useState(false);
  const profiles = connectionStore((s) => s?.profiles ?? []);
  const currentProfileId = connectionStore((s) => s?.currentProfileId ?? null);
  const user = authStore((s) => s?.user ?? null);
  const signOut = authStore((s) => s?.signOut);
  const cognitoConfig = authStore((s) => s?.cognitoConfig ?? {});
  const profileCount = Array.isArray(profiles) ? profiles.length : 0;

  const currentProfile = useMemo(() => {
    if (!Array.isArray(profiles) || !currentProfileId) return null;
    const found = profiles.find((p) => p?.id === currentProfileId);
    return found ?? null;
  }, [profiles, currentProfileId]);

  const hasCognito = !!cognitoConfig?.userPoolId && !!cognitoConfig?.clientId;

  const activeLinkCount = useMemo(() => {
    if (!isConnected || !s3Service || typeof s3Service.getAllActiveLinks !== "function") {
      return 0;
    }
    try {
      const links = s3Service.getAllActiveLinks();
      if (!Array.isArray(links)) return 0;
      return links.filter((link) => !link?.isExpired).length;
    } catch {
      return 0;
    }
  }, [isConnected, s3Service]);

  return (
    <>
      <header className="border-b border-border bg-card/95 backdrop-blur-sm sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <div className="absolute inset-0 bg-primary/20 rounded-lg blur-sm" />
                <div className="relative bg-primary/10 p-2 rounded-lg border border-primary/20">
                  <Cloud className="w-6 h-6 text-primary" />
                </div>
              </div>
              <div>
                <h1 className="text-xl sm:text-xl font-bold text-foreground">S3 Storage Manager</h1>
                {isConnected && (
                  <p className="text-xs sm:text-sm text-muted-foreground">
                    Connected to{" "}
                    <span className="font-medium text-foreground">
                      {s3Service?.bucketName ?? "—"}
                    </span>
                    {currentProfile?.name && (
                      <span className="ml-2 text-xs text-primary">({currentProfile.name})</span>
                    )}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center space-x-2">
              {hasCognito ? (
                isAuthenticated ? (
                  <div className="flex items-center space-x-2">
                    <div className="flex items-center space-x-2 px-3 py-1 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-md">
                      <Shield className="w-4 h-4 text-green-600" />
                      <span className="text-sm text-green-800 dark:text-green-200 hidden sm:inline">
                        {user?.username || "Authenticated"}
                      </span>
                    </div>
                    <Button
                      variant="outline"
                      onClick={typeof signOut === "function" ? signOut : undefined}
                      className="text-red-600 border-red-300 hover:bg-red-50"
                      title="Sign out"
                    >
                      <LogOut className="w-3 h-3 sm:mr-2" />
                      <span className="hidden sm:inline">Sign Out</span>
                    </Button>
                  </div>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={onShowAuth}
                    className="text-blue-600 border-blue-300 hover:bg-blue-50"
                    title="Sign in with Cognito"
                  >
                    <User className="w-4 h-4 sm:mr-2" />
                    <span className="hidden sm:inline">Sign In</span>
                  </Button>
                )
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onShowAuth}
                  title="Set up AWS Cognito authentication"
                >
                  <Shield className="w-4 h-4 sm:mr-2" />
                  <span className="hidden sm:inline">Setup Auth</span>
                </Button>
              )}

              <div className="relative">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowProfileManager(true)}
                  className="flex items-center space-x-2"
                  title="Manage S3 profiles"
                >
                  <Users className="w-4 h-4" />
                  <span className="hidden sm:inline">Profiles</span>
                  {profileCount > 0 && (
                    <div className="flex items-center">
                      <span className="ml-1 text-xs">({profileCount})</span>
                      {profileCount > 1 && (
                        <div className="absolute -top-1 -right-1 w-2 h-2 bg-blue-500 rounded-full" />
                      )}
                    </div>
                  )}
                </Button>
              </div>

              {/* Connected-only actions */}
              {isConnected && (
                <>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={onRefresh}
                    disabled={isRefreshing}
                    className="hidden sm:flex"
                    title="Refresh files"
                  >
                    <RefreshCw className={`w-4 h-4 ${isRefreshing ? "animate-spin" : ""}`} />
                  </Button>

                  <div className="relative">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowSharedLinks(true)}
                      className="flex items-center space-x-2"
                      title="Manage shared links"
                    >
                      <Link className="w-4 h-4" />
                      <span className="hidden sm:inline">Shared Links</span>
                      {activeLinkCount > 0 && (
                        <div className="flex items-center">
                          <span className="ml-1 text-xs">({activeLinkCount})</span>
                          <div className="absolute -top-1 -right-1 w-2 h-2 bg-primary rounded-full" />
                        </div>
                      )}
                    </Button>
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={onDisconnect}
                    title="Disconnect"
                  >
                    <LogOut className="w-3 h-3" />
                  </Button>
                </>
              )}
              <ModeToggle />
            </div>
          </div>
        </div>
      </header>

      <SharedLinksModal
        isOpen={showSharedLinks}
        onClose={() => setShowSharedLinks(false)}
        s3Service={s3Service}
      />

      <ProfileManagerModal
        isOpen={showProfileManager}
        onClose={() => setShowProfileManager(false)}
      />
    </>
  );
}

export default Header;
