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
  getAuth,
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
import { auth, storage } from "../firebaseConfig"; // Ensure storage is exported
import * as ImagePicker from "expo-image-picker";
import { Camera, Image as ImageIcon, X } from "lucide-react-native"; // Optional: npm install lucide-react-native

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

  // Password change states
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
      mediaTypes: ["images"], // Current way (2026)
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
      return; // Don't delete default or Google photos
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
        // Delete old custom photo
        await deletePreviousPhoto(photoURL);

        // Upload new photo
        setUploading(true);
        newPhotoURL = await uploadNewPhoto(tempPhotoUri);
        setUploading(false);

        if (!newPhotoURL) throw new Error("Upload failed");

        setPhotoURL(newPhotoURL);
        setTempPhotoUri(null);
      }

      // Update Firebase Auth profile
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
    <ScrollView contentContainerStyle={styles.container}>
      

      <Text style={styles.title}>My Profile</Text>

      {/* Avatar */}
      <View style={styles.avatarContainer}>
        <Image source={{ uri: currentDisplayPhoto }} style={styles.avatar} />
        {tempPhotoUri && (
          <TouchableOpacity style={styles.removeButton} onPress={removeTempPhoto}>
            <X size={20} color="#fff" />
          </TouchableOpacity>
        )}
      </View>

      {!tempPhotoUri ? (
        <View style={styles.photoOptions}>
          <TouchableOpacity style={styles.photoButton} onPress={takePhoto}>
            <Camera size={28} color="#4CAF50" />
            <Text style={styles.photoText}>Take Photo</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.photoButton} onPress={pickImageFromGallery}>
            <ImageIcon size={28} color="#2196F3" />
            <Text style={styles.photoText}>Choose from Gallery</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      {/* Name */}
      <Text style={styles.label}>Display Name</Text>
      <TextInput
        style={styles.input}
        value={displayName}
        onChangeText={setDisplayName}
        placeholder="Your name"
      />

      {/* Email */}
      <Text style={styles.label}>Email</Text>
      <TextInput style={styles.input} value={email} editable={false} />

      {/* Update Profile Button */}
      <TouchableOpacity
        style={[styles.updateButton, (saving || uploading) && styles.disabledButton]}
        onPress={handleUpdateProfile}
        disabled={saving || uploading}
      >
        {uploading || saving ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Update Profile</Text>
        )}
      </TouchableOpacity>

      {/* Change Password Section */}
      <TouchableOpacity
        style={styles.togglePasswordButton}
        onPress={() => setShowPasswordChange(!showPasswordChange)}
      >
        <Text style={styles.togglePasswordText}>
          {showPasswordChange ? "Hide" : "Change Password"}
        </Text>
      </TouchableOpacity>

      {showPasswordChange && (
        <View style={styles.passwordSection}>
          <Text style={styles.label}>Current Password</Text>
          <TextInput
            style={styles.input}
            value={currentPassword}
            onChangeText={setCurrentPassword}
            secureTextEntry
            placeholder="Enter current password"
          />

          <Text style={styles.label}>New Password (min 6 chars)</Text>
          <TextInput
            style={styles.input}
            value={newPassword}
            onChangeText={setNewPassword}
            secureTextEntry
            placeholder="Enter new password"
          />

          <Text style={styles.label}>Confirm New Password</Text>
          <TextInput
            style={styles.input}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
            placeholder="Confirm new password"
          />

          <TouchableOpacity
            style={[styles.passwordButton, passwordLoading && styles.disabledButton]}
            onPress={handleChangePassword}
            disabled={passwordLoading}
          >
            {passwordLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Change Password</Text>
            )}
          </TouchableOpacity>
        </View>
      )}

      {/* Logout */}
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.buttonText}>Logout</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    backgroundColor: "#f8fafc",
  },
  rewardsButton: {
    position: "absolute",
    top: 40,
    right: 20,
    backgroundColor: "#fff",
    padding: 10,
    borderRadius: 30,
    elevation: 4,
    zIndex: 10,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    color: "#1e293b",
    marginTop: 60,
    marginBottom: 30,
  },
  avatarContainer: {
    alignSelf: "center",
    position: "relative",
    marginBottom: 20,
  },
  avatar: {
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 4,
    borderColor: "#4CAF50",
    backgroundColor: "#e2e8f0",
  },
  removeButton: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: "rgba(0,0,0,0.7)",
    padding: 8,
    borderRadius: 20,
  },
  photoOptions: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 24,
    marginBottom: 30,
  },
  photoButton: {
    alignItems: "center",
    padding: 16,
    backgroundColor: "#fff",
    borderRadius: 16,
    elevation: 4,
    width: 140,
  },
  photoText: {
    marginTop: 10,
    fontSize: 15,
    fontWeight: "500",
    color: "#475569",
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    color: "#334155",
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 12,
    padding: 14,
    backgroundColor: "#fff",
    fontSize: 16,
  },
  updateButton: {
    backgroundColor: "#4CAF50",
    padding: 18,
    borderRadius: 16,
    alignItems: "center",
    marginTop: 30,
  },
  disabledButton: {
    backgroundColor: "#94a3b8",
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  togglePasswordButton: {
    alignItems: "center",
    marginTop: 20,
  },
  togglePasswordText: {
    color: "#3b82f6",
    fontSize: 16,
    fontWeight: "600",
  },
  passwordSection: {
    marginTop: 10,
  },
  passwordButton: {
    backgroundColor: "#2196F3",
    padding: 18,
    borderRadius: 16,
    alignItems: "center",
    marginTop: 20,
  },
  logoutButton: {
    backgroundColor: "#CE5A67",
    padding: 18,
    borderRadius: 16,
    alignItems: "center",
    marginTop: 20,
    marginBottom: 40,
  },
});