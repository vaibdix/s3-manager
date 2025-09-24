import { create } from 'zustand';
import { createJSONStorage,persist } from 'zustand/middleware';

import { S3Service } from '../services/S3Service';

const connectionStore = create(
  persist(
    (set, get) => ({
      // Connection state
      isConnected: false,
      isConnecting: false,
      isRefreshing: false,
      connectionHealth: null,
      s3Service: new S3Service(),
      
      // Persisted connection config
      connectionConfig: null,
      
      // Profile management
      profiles: [], // Array of saved profiles
      currentProfileId: null,

      // Actions
      setConnecting: (connecting) => set({ isConnecting: connecting }),
      
      setRefreshing: (refreshing) => set({ isRefreshing: refreshing }),
      
      setConnectionHealth: (health) => set({ connectionHealth: health }),

      // Connect to S3
      connect: async (config, profileId = null) => {
        const { s3Service } = get();
        set({ isConnecting: true });
        
        try {
          await s3Service.configure(config);
          set({ 
            isConnected: true,
            connectionConfig: config, // Persist the config
            currentProfileId: profileId // Track which profile is active
          });
          
          // Perform health check
          const health = await s3Service.healthCheck();
          set({ connectionHealth: health });
          
          return { success: true };
        } catch (error) {
          set({ isConnected: false, connectionHealth: null, connectionConfig: null, currentProfileId: null });
          throw error;
        } finally {
          set({ isConnecting: false });
        }
      },

      // Disconnect from S3
      disconnect: () => {
        const { s3Service } = get();
        const activeUploads = s3Service.getActiveUploads?.() || [];
        
        s3Service.disconnect();
        set({ 
          isConnected: false, 
          connectionHealth: null,
          connectionConfig: null, // Clear persisted config
          currentProfileId: null // Clear active profile
        });
        
        return activeUploads;
      },

      // Refresh file list
      refresh: () => {
        const { s3Service, isRefreshing } = get();
        
        if (isRefreshing) return;
        
        set({ isRefreshing: true });
        
        try {
          if (s3Service.clearCache) {
            s3Service.clearCache();
          }
          
          // Trigger custom event for file refresh
          window.dispatchEvent(new CustomEvent("refreshFiles"));
          
          return { success: true };
        } catch (error) {
          return { success: false, error };
        } finally {
          // Reset refreshing state after a delay
          setTimeout(() => set({ isRefreshing: false }), 1000);
        }
      },

      // Perform health check
      checkHealth: async () => {
        const { s3Service, isConnected } = get();
        
        if (!isConnected) return;
        
        try {
          const health = await s3Service.healthCheck();
          set({ connectionHealth: health });
          return health;
        } catch (error) {
          set({ connectionHealth: { healthy: false, reason: error.message } });
          return { healthy: false, reason: error.message };
        }
      },

      // Start periodic health checks
      startHealthMonitoring: () => {
        const { checkHealth } = get();
        
        // Initial check
        checkHealth();
        
        // Set up interval
        const interval = setInterval(checkHealth, 5 * 60 * 1000); // 5 minutes
        
        return interval;
      },

      // Auto-reconnect using persisted config
      autoReconnect: async () => {
        const { connectionConfig, s3Service, isConnected, isConnecting } = get();
        
        // Don't reconnect if already connected or connecting
        if (isConnected || isConnecting || !connectionConfig) {
          return { success: false, reason: 'No stored config or already connected' };
        }
        
        try {
          set({ isConnecting: true });
          await s3Service.configure(connectionConfig);
          set({ isConnected: true });
          
          // Perform health check
          const health = await s3Service.healthCheck();
          set({ connectionHealth: health });
          
          return { success: true };
        } catch (error) {
          // If reconnection fails, clear the stored config
          set({ 
            isConnected: false, 
            connectionHealth: null, 
            connectionConfig: null,
            currentProfileId: null
          });
          return { success: false, error };
        } finally {
          set({ isConnecting: false });
        }
      },

      // Profile management methods
      saveProfile: (profile) => {
        const { profiles } = get();
        const profileId = profile.id || `profile_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        const newProfile = { ...profile, id: profileId, createdAt: new Date() };
        
        // Check if profile with same name already exists
        const existingIndex = profiles.findIndex(p => p.name === profile.name);
        
        if (existingIndex >= 0) {
          // Update existing profile
          const updatedProfiles = [...profiles];
          updatedProfiles[existingIndex] = { ...newProfile, createdAt: profiles[existingIndex].createdAt };
          set({ profiles: updatedProfiles });
          return updatedProfiles[existingIndex];
        } else {
          // Add new profile
          const updatedProfiles = [...profiles, newProfile];
          set({ profiles: updatedProfiles });
          return newProfile;
        }
      },
      
      deleteProfile: (profileId) => {
        const { profiles, currentProfileId } = get();
        const updatedProfiles = profiles.filter(p => p.id !== profileId);
        
        // If deleting current profile, disconnect
        if (currentProfileId === profileId) {
          get().disconnect();
        }
        
        set({ profiles: updatedProfiles });
        return updatedProfiles;
      },
      
      connectToProfile: async (profileId) => {
        const { profiles, connect } = get();
        const profile = profiles.find(p => p.id === profileId);
        
        if (!profile) {
          throw new Error('Profile not found');
        }
        
        const config = {
          accessKeyId: profile.accessKeyId,
          secretAccessKey: profile.secretAccessKey,
          region: profile.region,
          bucketName: profile.bucketName
        };
        
        return await connect(config, profileId);
      },
      
      updateProfile: (profileId, updates) => {
        const { profiles } = get();
        const profileIndex = profiles.findIndex(p => p.id === profileId);
        
        if (profileIndex >= 0) {
          const updatedProfiles = [...profiles];
          updatedProfiles[profileIndex] = { ...updatedProfiles[profileIndex], ...updates };
          set({ profiles: updatedProfiles });
          return updatedProfiles[profileIndex];
        }
        
        return null;
      },
      
      getProfiles: () => get().profiles,
      
      getCurrentProfile: () => {
        const { profiles, currentProfileId } = get();
        return profiles.find(p => p.id === currentProfileId) || null;
      },

      // Get S3 service instance
      getS3Service: () => get().s3Service,
    }),
    {
      name: 's3-connection-storage',
      storage: createJSONStorage(() => localStorage),
      // Persist profiles and connection config
      partialize: (state) => ({ 
        connectionConfig: state.connectionConfig,
        profiles: state.profiles,
        currentProfileId: state.currentProfileId
      }),
    }
  )
);

export default connectionStore;