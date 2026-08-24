import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
  StyleSheet,
  ScrollView,
} from "react-native";
import { useState, useEffect } from "react";
import { useRouter } from "expo-router";
import {
  updateProfile,
  signOut,
  reauthenticateWithCredential,
  EmailAuthProvider,
  updatePassword,
} from "firebase/auth";
import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from "firebase/storage";
import { auth, storage } from "../firebaseConfig";
import * as ImagePicker from "expo-image-picker";
import { Camera, Image as ImageIcon, X, User, Mail, Lock, ShieldCheck } from "lucide-react-native";

const DEFAULT_AVATAR = "https://via.placeholder.com/150?text=User";

export default function Profile() {
  const router = useRouter();
  const user = auth.currentUser;

  const [displayName, setDisplayName] = useState(user?.displayName || "");
  const [email, setEmail] = useState(user?.email || "");
  const [photoURL, setPhotoURL] = useState<string>(user?.photoURL || DEFAULT_AVATAR);
  const [tempPhotoUri, setTempPhotoUri] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [showPasswordChange, setShowPasswordChange] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setDisplayName(user.displayName || "");
      setEmail(user.email || "");
      setPhotoURL(user.photoURL || DEFAULT_AVATAR);
    }
  }, [user]);

  const pickImageFromGallery = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission Needed", "Allow access to your photos.");
      return;
    }

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      setTempPhotoUri(result.assets[0].uri);
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission Needed", "Allow camera access.");
      return;
    }

    let result = await ImagePicker.launchCameraAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      setTempPhotoUri(result.assets[0].uri);
    }
  };

  const removeTempPhoto = () => {
    setTempPhotoUri(null);
  };

  const deletePreviousPhoto = async (currentUrl: string) => {
    if (!currentUrl || currentUrl === DEFAULT_AVATAR || currentUrl.includes("googleusercontent.com")) {
      return;
    }

    try {
      const oldRef = ref(storage, currentUrl);
      await deleteObject(oldRef);
    } catch (error: any) {
      if (error.code !== "storage/object-not-found") {
        console.warn("Could not delete old photo:", error);
      }
    }
  };

  const uploadNewPhoto = async (uri: string) => {
    if (!user) return null;

    const response = await fetch(uri);
    const blob = await response.blob();

    const storageRef = ref(storage, `profiles/${user.uid}/avatar.jpg`);

    await uploadBytes(storageRef, blob);
    return await getDownloadURL(storageRef);
  };

  const handleUpdateProfile = async () => {
    if (!user) {
      Alert.alert("Error", "Not logged in");
      return;
    }

    setSaving(true);
    try {
      let newPhotoURL: string | null = photoURL;

      if (tempPhotoUri) {
        await deletePreviousPhoto(photoURL);
        setUploading(true);
        newPhotoURL = await uploadNewPhoto(tempPhotoUri);
        setUploading(false);

        if (!newPhotoURL) throw new Error("Upload failed");

        setPhotoURL(newPhotoURL);
        setTempPhotoUri(null);
      }

      await updateProfile(user, {
        displayName: displayName.trim() || "Anonymous",
        photoURL: newPhotoURL,
      });

      Alert.alert("Success 🎉", "Profile updated successfully!");
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to update profile");
    } finally {
      setSaving(false);
      setUploading(false);
    }
  };

  const handleChangePassword = async () => {
    if (newPassword.length < 6) {
      Alert.alert("Error", "New password must be at least 6 characters");
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert("Error", "New passwords do not match");
      return;
    }

    if (!user || !user.email) {
      Alert.alert("Error", "User not found");
      return;
    }

    setPasswordLoading(true);
    try {
      const credential = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(user, credential);

      await updatePassword(user, newPassword);

      Alert.alert("Success 🎉", "Password changed successfully!");
      setShowPasswordChange(false);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error: any) {
      if (error.code === "auth/wrong-password") {
        Alert.alert("Error", "Current password is incorrect");
      } else {
        Alert.alert("Error", error.message || "Failed to change password");
      }
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    router.replace("/");
  };

  const currentDisplayPhoto = tempPhotoUri || photoURL;

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.badgeTag}>
            <View style={styles.badgeDot} />
            <Text style={styles.badgeText}>Account Center</Text>
          </View>
          <Text style={styles.title}>My Profile</Text>
          <Text style={styles.subtitle}>Manage your details and credentials</Text>
        </View>

        {/* Profile Glass Card */}
        <View style={styles.cardContainer}>
          {/* Avatar */}
          <View style={styles.avatarContainer}>
            <Image source={{ uri: currentDisplayPhoto }} style={styles.avatar} />
            {tempPhotoUri && (
              <TouchableOpacity style={styles.removeButton} onPress={removeTempPhoto}>
                <X size={16} color="#fff" />
              </TouchableOpacity>
            )}
          </View>

          {!tempPhotoUri && (
            <View style={styles.photoOptionsGrid}>
              <TouchableOpacity style={styles.photoOptionCard} onPress={takePhoto}>
                <Camera size={22} color="#10b981" />
                <Text style={styles.photoOptionText}>Take Photo</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.photoOptionCard} onPress={pickImageFromGallery}>
                <ImageIcon size={22} color="#06b6d4" />
                <Text style={styles.photoOptionText}>Gallery</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Name */}
          <Text style={styles.label}>Display Name</Text>
          <View style={styles.inputWrapper}>
            <User size={18} color="#64748b" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              value={displayName}
              onChangeText={setDisplayName}
              placeholder="Your full name"
              placeholderTextColor="#64748b"
            />
          </View>

          {/* Email */}
          <Text style={styles.label}>Email Address (Read-only)</Text>
          <View style={[styles.inputWrapper, styles.disabledInputWrapper]}>
            <Mail size={18} color="#64748b" style={styles.inputIcon} />
            <TextInput style={[styles.input, styles.disabledInput]} value={email} editable={false} />
          </View>

          {/* Update Profile Button */}
          <TouchableOpacity
            style={[styles.updateButton, (saving || uploading) && styles.disabledButton]}
            onPress={handleUpdateProfile}
            disabled={saving || uploading}
            activeOpacity={0.85}
          >
            {uploading || saving ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Save Profile Updates ✨</Text>
            )}
          </TouchableOpacity>

          {/* Password Drawer Toggle */}
          <TouchableOpacity
            style={styles.togglePasswordButton}
            onPress={() => setShowPasswordChange(!showPasswordChange)}
          >
            <ShieldCheck size={18} color="#818cf8" />
            <Text style={styles.togglePasswordText}>
              {showPasswordChange ? "Hide Password Security" : "Security & Password"}
            </Text>
          </TouchableOpacity>

          {showPasswordChange && (
            <View style={styles.passwordSection}>
              <Text style={styles.label}>Current Password</Text>
              <View style={styles.inputWrapper}>
                <Lock size={18} color="#64748b" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  value={currentPassword}
                  onChangeText={setCurrentPassword}
                  secureTextEntry
                  placeholder="Current password"
                  placeholderTextColor="#64748b"
                />
              </View>

              <Text style={styles.label}>New Password (min 6 chars)</Text>
              <View style={styles.inputWrapper}>
                <Lock size={18} color="#64748b" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  value={newPassword}
                  onChangeText={setNewPassword}
                  secureTextEntry
                  placeholder="New password"
                  placeholderTextColor="#64748b"
                />
              </View>

              <Text style={styles.label}>Confirm New Password</Text>
              <View style={styles.inputWrapper}>
                <Lock size={18} color="#64748b" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry
                  placeholder="Confirm new password"
                  placeholderTextColor="#64748b"
                />
              </View>

              <TouchableOpacity
                style={[styles.passwordButton, passwordLoading && styles.disabledButton]}
                onPress={handleChangePassword}
                disabled={passwordLoading}
                activeOpacity={0.85}
              >
                {passwordLoading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.buttonText}>Change Password 🔒</Text>
                )}
              </TouchableOpacity>
            </View>
          )}

          {/* Logout */}
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout} activeOpacity={0.85}>
            <Text style={styles.logoutButtonText}>Sign Out of Account</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#0a0e1a",
  },
  container: {
    padding: 20,
    maxWidth: 550,
    alignSelf: "center",
    width: "100%",
  },
  header: {
    marginBottom: 24,
    marginTop: 10,
  },
  badgeTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(245, 158, 11, 0.12)",
    borderColor: "rgba(245, 158, 11, 0.3)",
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 14,
    alignSelf: "flex-start",
    marginBottom: 10,
  },
  badgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#f59e0b",
  },
  badgeText: {
    color: "#fbbf24",
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  title: {
    fontSize: 30,
    fontWeight: "800",
    color: "#f8fafc",
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    color: "#94a3b8",
    marginTop: 4,
  },
  cardContainer: {
    backgroundColor: "rgba(17, 24, 39, 0.75)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.08)",
    borderRadius: 24,
    padding: 22,
    marginBottom: 40,
  },
  avatarContainer: {
    alignSelf: "center",
    position: "relative",
    marginBottom: 18,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 3,
    borderColor: "#6366f1",
    backgroundColor: "#1e293b",
  },
  removeButton: {
    position: "absolute",
    top: 4,
    right: 4,
    backgroundColor: "rgba(239, 68, 68, 0.9)",
    padding: 6,
    borderRadius: 16,
  },
  photoOptionsGrid: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 20,
  },
  photoOptionCard: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.6)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.08)",
    borderRadius: 14,
    padding: 12,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
  },
  photoOptionText: {
    color: "#cbd5e1",
    fontSize: 13,
    fontWeight: "600",
  },
  label: {
    fontSize: 13,
    fontWeight: "700",
    color: "#cbd5e1",
    marginBottom: 8,
    marginTop: 12,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(15, 23, 42, 0.6)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
    borderRadius: 14,
    paddingHorizontal: 14,
    marginBottom: 8,
  },
  disabledInputWrapper: {
    opacity: 0.6,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    paddingVertical: 14,
    color: "#f8fafc",
    fontSize: 15,
  },
  disabledInput: {
    color: "#94a3b8",
  },
  updateButton: {
    backgroundColor: "#6366f1",
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
    marginTop: 20,
    shadowColor: "#6366f1",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
  },
  disabledButton: {
    opacity: 0.5,
  },
  buttonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "800",
  },
  togglePasswordButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 24,
    paddingVertical: 10,
  },
  togglePasswordText: {
    color: "#818cf8",
    fontSize: 14,
    fontWeight: "700",
  },
  passwordSection: {
    marginTop: 10,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.08)",
  },
  passwordButton: {
    backgroundColor: "#2563eb",
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 14,
  },
  logoutButton: {
    backgroundColor: "rgba(239, 68, 68, 0.15)",
    borderWidth: 1,
    borderColor: "rgba(239, 68, 68, 0.3)",
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
    marginTop: 24,
  },
  logoutButtonText: {
    color: "#f87171",
    fontSize: 15,
    fontWeight: "700",
  },
});