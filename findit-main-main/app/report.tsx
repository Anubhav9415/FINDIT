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
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, auth, storage } from "../firebaseConfig";
import * as ImagePicker from "expo-image-picker";
import { Camera, Image as ImageIcon, X, MapPin, Tag, FileText, CheckCircle2, AlertCircle } from "lucide-react-native";
import { Feather } from "@expo/vector-icons";

export default function Report() {
  const [object, setObject] = useState("");
  const [description, setDescription] = useState("");
  const [place, setPlace] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("I lost it😥");
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    const user = auth.currentUser;
    if (user) setUserId(user.uid);
  }, []);

  const pickImageFromGallery = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission Needed", "Please allow access to your photo library.");
      return;
    }

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission Needed", "Please allow camera access to take photos.");
      return;
    }

    let result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  const removeImage = () => {
    setImageUri(null);
  };

  const uploadImageToFirebase = async (uri: string) => {
    const response = await fetch(uri);
    const blob = await response.blob();

    const filename = `lostitems/${userId}/${Date.now()}_${Math.random()
      .toString(36)
      .substring(7)}.jpg`;
    const imageRef = ref(storage, filename);

    const snapshot = await uploadBytes(imageRef, blob);
    return await getDownloadURL(snapshot.ref);
  };

  const uploadItemData = async () => {
    if (!object.trim() || !description.trim() || !place.trim()) {
      Alert.alert("Missing Fields", "Please fill all required fields: Item Name, Description, and Location.");
      return;
    }

    if (!userId) {
      Alert.alert("Authentication Required", "You must be logged in to report an item.");
      return;
    }

    setLoading(true);

    try {
      let uploadedImageUrl: string | null = null;

      if (imageUri) {
        uploadedImageUrl = await uploadImageToFirebase(imageUri);
      }

      await addDoc(collection(db, "lostItems"), {
        object: object.trim(),
        description: description.trim(),
        place: place.trim(),
        message: message.trim(),
        status,
        imageUrl: uploadedImageUrl,
        userId,
        createdAt: serverTimestamp(),
      });

      Alert.alert("Report Published 🎉", "Your item report has been uploaded. AI is scanning for matches!");

      setObject("");
      setDescription("");
      setPlace("");
      setMessage("");
      setStatus("I lost it😥");
      setImageUri(null);
    } catch (error: any) {
      console.error(error);
      Alert.alert("Upload Failed", error.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const isLost = status.includes("lost");

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.badgeTag}>
            <View style={styles.badgeDot} />
            <Text style={styles.badgeText}>Report Engine</Text>
          </View>
          <Text style={styles.title}>Post an Item</Text>
          <Text style={styles.subtitle}>Our AI automatically scans for matching items</Text>
        </View>

        {/* Card Form Container */}
        <View style={styles.formCard}>
          {/* Status Switcher Grid Box */}
          <Text style={styles.label}>Item Status *</Text>
          <View style={styles.statusGrid}>
            <TouchableOpacity
              style={[
                styles.statusBox,
                isLost && styles.statusBoxActiveLost,
              ]}
              onPress={() => setStatus("I lost it😥")}
              activeOpacity={0.85}
            >
              <AlertCircle size={22} color={isLost ? "#ffffff" : "#f87171"} style={{ marginBottom: 6 }} />
              <Text style={[styles.statusBoxTitle, isLost && styles.statusTextActive]}>I Lost It 😥</Text>
              <Text style={[styles.statusBoxSub, isLost && styles.statusSubActive]}>Item is missing</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.statusBox,
                !isLost && styles.statusBoxActiveFound,
              ]}
              onPress={() => setStatus("I found it🤨")}
              activeOpacity={0.85}
            >
              <CheckCircle2 size={22} color={!isLost ? "#ffffff" : "#34d399"} style={{ marginBottom: 6 }} />
              <Text style={[styles.statusBoxTitle, !isLost && styles.statusTextActive]}>I Found It 🤨</Text>
              <Text style={[styles.statusBoxSub, !isLost && styles.statusSubActive]}>Found someone's item</Text>
            </TouchableOpacity>
          </View>

          {/* Item Name */}
          <Text style={styles.label}>Item Name *</Text>
          <View style={styles.inputWrapper}>
            <Tag size={18} color="#64748b" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              value={object}
              onChangeText={setObject}
              placeholder="e.g. Black iPhone 16, Leather Wallet, Keys"
              placeholderTextColor="#64748b"
            />
          </View>

          {/* Location */}
          <Text style={styles.label}>Location / Place *</Text>
          <View style={styles.inputWrapper}>
            <MapPin size={18} color="#64748b" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              value={place}
              onChangeText={setPlace}
              placeholder="Where was it lost or found? (e.g. Library 2nd Floor)"
              placeholderTextColor="#64748b"
            />
          </View>

          {/* Description */}
          <Text style={styles.label}>Detailed Description *</Text>
          <View style={[styles.inputWrapper, styles.multilineWrapper]}>
            <FileText size={18} color="#64748b" style={[styles.inputIcon, { marginTop: 14 }]} />
            <TextInput
              style={[styles.input, styles.multilineInput]}
              value={description}
              onChangeText={setDescription}
              placeholder="Provide key details, brand, color, distinguishing marks..."
              placeholderTextColor="#64748b"
              multiline
              numberOfLines={4}
            />
          </View>

          {/* Viewer Message */}
          <Text style={styles.label}>Additional Message (Optional)</Text>
          <TextInput
            style={[styles.inputStandalone, styles.multilineInputShort]}
            value={message}
            onChangeText={setMessage}
            placeholder="Contact preference or instructions..."
            placeholderTextColor="#64748b"
            multiline
            maxLength={500}
          />

          {/* Photo Section */}
          <Text style={styles.label}>Item Photo (Recommended)</Text>
          {!imageUri ? (
            <View style={styles.photoOptionsGrid}>
              <TouchableOpacity style={styles.photoOptionCard} onPress={takePhoto} activeOpacity={0.8}>
                <Camera size={26} color="#10b981" />
                <Text style={styles.photoOptionTitle}>Take Photo</Text>
                <Text style={styles.photoOptionSub}>Use Camera</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.photoOptionCard} onPress={pickImageFromGallery} activeOpacity={0.8}>
                <ImageIcon size={26} color="#06b6d4" />
                <Text style={styles.photoOptionTitle}>Upload Photo</Text>
                <Text style={styles.photoOptionSub}>From Gallery</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.previewContainer}>
              <Image source={{ uri: imageUri }} style={styles.previewImage} />
              <TouchableOpacity style={styles.removeButton} onPress={removeImage}>
                <X size={18} color="#fff" />
              </TouchableOpacity>
            </View>
          )}

          {/* Submit Button */}
          <TouchableOpacity
            style={[styles.submitButton, loading && styles.submitButtonDisabled]}
            onPress={uploadItemData}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.submitButtonText}>Publish Item Report 🚀</Text>
            )}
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
    maxWidth: 600,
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
    backgroundColor: "rgba(99, 102, 241, 0.12)",
    borderColor: "rgba(99, 102, 241, 0.3)",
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
    backgroundColor: "#6366f1",
  },
  badgeText: {
    color: "#818cf8",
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
  formCard: {
    backgroundColor: "rgba(17, 24, 39, 0.75)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.08)",
    borderRadius: 24,
    padding: 22,
    marginBottom: 40,
  },
  label: {
    fontSize: 13,
    fontWeight: "700",
    color: "#cbd5e1",
    marginBottom: 8,
    marginTop: 14,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  statusGrid: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 8,
  },
  statusBox: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.6)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
    borderRadius: 16,
    padding: 14,
    alignItems: "center",
  },
  statusBoxActiveLost: {
    backgroundColor: "#ef4444",
    borderColor: "#ef4444",
  },
  statusBoxActiveFound: {
    backgroundColor: "#10b981",
    borderColor: "#10b981",
  },
  statusBoxTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#cbd5e1",
  },
  statusBoxSub: {
    fontSize: 11,
    color: "#64748b",
    marginTop: 2,
  },
  statusTextActive: {
    color: "#ffffff",
  },
  statusSubActive: {
    color: "rgba(255, 255, 255, 0.8)",
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(15, 23, 42, 0.6)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
    borderRadius: 14,
    paddingHorizontal: 14,
  },
  multilineWrapper: {
    alignItems: "flex-start",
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
  inputStandalone: {
    backgroundColor: "rgba(15, 23, 42, 0.6)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
    borderRadius: 14,
    padding: 14,
    color: "#f8fafc",
    fontSize: 15,
  },
  multilineInput: {
    height: 90,
    textAlignVertical: "top",
  },
  multilineInputShort: {
    height: 70,
    textAlignVertical: "top",
  },
  photoOptionsGrid: {
    flexDirection: "row",
    gap: 12,
    marginVertical: 4,
  },
  photoOptionCard: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.6)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
  },
  photoOptionTitle: {
    color: "#f8fafc",
    fontSize: 13,
    fontWeight: "700",
    marginTop: 8,
  },
  photoOptionSub: {
    color: "#64748b",
    fontSize: 11,
    marginTop: 2,
  },
  previewContainer: {
    position: "relative",
    alignSelf: "center",
    marginVertical: 10,
    width: "100%",
  },
  previewImage: {
    width: "100%",
    height: 200,
    borderRadius: 16,
    backgroundColor: "#1e293b",
  },
  removeButton: {
    position: "absolute",
    top: 10,
    right: 10,
    backgroundColor: "rgba(0,0,0,0.75)",
    padding: 8,
    borderRadius: 20,
  },
  submitButton: {
    backgroundColor: "#6366f1",
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
    marginTop: 24,
    shadowColor: "#6366f1",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "800",
  },
});