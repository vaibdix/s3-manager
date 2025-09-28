import { Check, Cloud, Edit2, Plus, Settings, Trash2 } from 'lucide-react';
import { useState } from 'react';

import connectionStore from '../../store/connectionStore';
import { REGIONS } from '../../utils/constants';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';


const ProfileManagerModal = ({ isOpen, onClose }) => {
  const {
    profiles,
    currentProfileId,
    isConnected,
    saveProfile,
    deleteProfile,
    connectToProfile,
    updateProfile,
    disconnect
  } = connectionStore();


  const [showAddForm, setShowAddForm] = useState(false);
  const [editingProfile, setEditingProfile] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    accessKeyId: '',
    secretAccessKey: '',
    region: 'us-east-1',
    bucketName: ''
  });

  const resetForm = () => {
    setFormData({
      name: '',
      accessKeyId: '',
      secretAccessKey: '',
      region: 'us-east-1',
      bucketName: ''
    });
    setShowAddForm(false);
    setEditingProfile(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingProfile) {
        // Update existing profile
        updateProfile(editingProfile.id, formData);
        console.log(`Profile Updated: Profile "${formData.name}" has been updated successfully.`);
      } else {
        // Save new profile
        saveProfile(formData);
        console.log(`Profile Saved: Profile "${formData.name}" has been saved successfully.`);
      }

      resetForm();
    } catch (error) {
      console.error("Error:", error.message || "Failed to save profile.");
    }
  };

  const handleEdit = (profile) => {
    setFormData({
      name: profile.name,
      accessKeyId: profile.accessKeyId,
      secretAccessKey: profile.secretAccessKey,
      region: profile.region,
      bucketName: profile.bucketName
    });
    setEditingProfile(profile);
    setShowAddForm(true);
  };

  const handleDelete = (profile) => {
    if (window.confirm(`Are you sure you want to delete profile "${profile.name}"?`)) {
      deleteProfile(profile.id);
      console.log(`Profile Deleted: Profile "${profile.name}" has been deleted.`);
    }
  };

  const handleConnect = async (profile) => {
    try {
      await connectToProfile(profile.id);
      console.log(`Connected: Successfully connected to "${profile.name}" (${profile.bucketName})`);
    } catch (error) {
      console.error("Connection Failed:", error.message || "Failed to connect to the selected profile.");
    }
  };

  const handleDisconnect = () => {
    if (window.confirm("Disconnect from current S3 bucket?")) {
      disconnect();
      console.log("Disconnected: Successfully disconnected from S3.");
    }
  };

  const getCurrentProfileName = () => {
    const currentProfile = profiles.find(p => p.id === currentProfileId);
    return currentProfile?.name || 'Unknown Profile';
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Settings className="w-5 h-5" />
            <span>S3 Profile Manager</span>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Current Connection Status */}
          {isConnected && (
            <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                  <div>
                    <p className="font-medium text-green-800 dark:text-green-200">
                      Connected to &quot;{getCurrentProfileName()}&quot;
                    </p>
                    <p className="text-sm text-green-600 dark:text-green-400">
                      Bucket: {connectionStore.getState().s3Service?.bucketName}
                    </p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleDisconnect}
                  className="border-green-300 text-green-700 hover:bg-green-100 dark:border-green-700 dark:text-green-300 dark:hover:bg-green-900/30"
                >
                  Disconnect
                </Button>
              </div>
            </div>
          )}

          {/* Profiles List */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Saved Profiles ({profiles.length})</h3>
              <Button
                onClick={() => setShowAddForm(true)}
                size="sm"
                className="flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Add Profile</span>
              </Button>
            </div>

            {profiles.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Cloud className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No profiles saved yet.</p>
                <p className="text-sm">Create your first profile to get started.</p>
              </div>
            ) : (
              <div className="grid gap-3">
                {profiles.map((profile) => (
                  <div
                    key={profile.id}
                    className={`border rounded-lg p-4 ${profile.id === currentProfileId
                        ? 'border-primary bg-primary/5'
                        : 'border-border'
                      }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <h4 className="font-medium">{profile.name}</h4>
                          {profile.id === currentProfileId && (
                            <Badge variant="secondary" className="text-xs">
                              <Check className="w-3 h-3 mr-1" />
                              Active
                            </Badge>
                          )}
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm text-muted-foreground">
                          <div>
                            <span className="font-medium">Bucket:</span> {profile.bucketName}
                          </div>
                          <div>
                            <span className="font-medium">Region:</span> {profile.region}
                          </div>
                          <div>
                            <span className="font-medium">Access Key:</span> {profile.accessKeyId?.substring(0, 8)}...
                          </div>
                          <div>
                            <span className="font-medium">Created:</span> {new Date(profile.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2 ml-4">
                        {profile.id !== currentProfileId ? (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleConnect(profile)}
                            className="text-green-600 border-green-300 hover:bg-green-50 dark:text-green-400 dark:border-green-700 dark:hover:bg-green-900/30"
                          >
                            Connect
                          </Button>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            disabled
                            className="text-green-600 border-green-300"
                          >
                            Connected
                          </Button>
                        )}

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(profile)}
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDelete(profile)}
                          className="text-red-600 border-red-300 hover:bg-red-50 dark:text-red-400 dark:border-red-700 dark:hover:bg-red-900/30"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Add/Edit Profile Form */}
          {showAddForm && (
            <div className="border-t pt-6">
              <h3 className="text-lg font-semibold mb-4">
                {editingProfile ? 'Edit Profile' : 'Add New Profile'}
              </h3>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">Profile Name</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="e.g., Production, Development"
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="region">AWS Region</Label>
                    <Select
                      value={formData.region}
                      onValueChange={(value) => setFormData(prev => ({ ...prev, region: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {REGIONS.map((region) => (
                          <SelectItem key={region.value} value={region.value}>
                            {region.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="bucketName">S3 Bucket Name</Label>
                  <Input
                    id="bucketName"
                    value={formData.bucketName}
                    onChange={(e) => setFormData(prev => ({ ...prev, bucketName: e.target.value }))}
                    placeholder="my-s3-bucket"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="accessKeyId">AWS Access Key ID</Label>
                  <Input
                    id="accessKeyId"
                    value={formData.accessKeyId}
                    onChange={(e) => setFormData(prev => ({ ...prev, accessKeyId: e.target.value }))}
                    placeholder="AKIA..."
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="secretAccessKey">AWS Secret Access Key</Label>
                  <Input
                    id="secretAccessKey"
                    type="password"
                    value={formData.secretAccessKey}
                    onChange={(e) => setFormData(prev => ({ ...prev, secretAccessKey: e.target.value }))}
                    placeholder="Enter your secret access key"
                    required
                  />
                </div>

                <div className="flex items-center space-x-3">
                  <Button type="submit">
                    {editingProfile ? 'Update Profile' : 'Save Profile'}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={resetForm}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ProfileManagerModal;