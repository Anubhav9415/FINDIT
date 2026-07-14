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
import { db, auth, storage } from "../firebaseConfig"; // Make sure storage is exported from firebaseConfig
import * as ImagePicker from "expo-image-picker";
import { Camera, Image as ImageIcon, X } from "lucide-react-native"; // Optional: install lucide-react-native for icons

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

  // Request permissions and pick from gallery
  const pickImageFromGallery = async () => {
  const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (status !== "granted") {
    Alert.alert("Permission Needed", "Please allow access to your photo library.");
    return;
  }

  let result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],          // ← Fixed here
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
    mediaTypes: ['images'],          // ← Fixed here
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.8,
  });

  if (!result.canceled) {
    setImageUri(result.assets[0].uri);
  }
};

  // Remove selected image
  const removeImage = () => {
    setImageUri(null);
  };

  // Upload image to Firebase Storage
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

  // Submit report
  const uploadItemData = async () => {
    if (!object.trim() || !description.trim() || !place.trim()) {
      Alert.alert("Error", "Please fill all required fields: Item Name, Description, and Place.");
      return;
    }

    if (!userId) {
      Alert.alert("Error", "You must be logged in to report an item.");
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

      Alert.alert("Success 🎉", "Your item has been reported successfully!");

      // Reset form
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

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Report Lost or Found Item</Text>

      {/* Item Name */}
      <Text style={styles.label}>Item Name *</Text>
      <TextInput
        style={styles.input}
        value={object}
        onChangeText={setObject}
        placeholder="e.g., Wallet, Phone, Keys"
      />

      {/* Description */}
      <Text style={styles.label}>Description *</Text>
      <TextInput
        style={[styles.input, styles.multilineInput]}
        value={description}
        onChangeText={setDescription}
        placeholder="Describe the item in detail"
        multiline
        numberOfLines={4}
      />

      {/* Place */}
      <Text style={styles.label}>Location *</Text>
      <TextInput
        style={styles.input}
        value={place}
        onChangeText={setPlace}
        placeholder="Where was it lost/found?"
      />

      {/* Status */}
      <Text style={styles.label}>Status</Text>
      <View style={styles.statusContainer}>
        <TouchableOpacity
          style={[
            styles.statusButton,
            status === "I lost it😥" && styles.statusButtonActiveLost,
          ]}
          onPress={() => setStatus("I lost it😥")}
        >
          <Text style={styles.statusButtonText}>I lost it 😥</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.statusButton,
            status === "I found it🤨" && styles.statusButtonActiveFound,
          ]}
          onPress={() => setStatus("I found it🤨")}
        >
          <Text style={styles.statusButtonText}>I found it 🤨</Text>
        </TouchableOpacity>
      </View>

      {/* Message */}
      <Text style={styles.label}>Message for Viewer (Optional)</Text>
      <TextInput
        style={[styles.input, styles.multilineInput]}
        value={message}
        onChangeText={setMessage}
        placeholder="Any additional info? (max 500 chars)"
        multiline
        maxLength={500}
      />

      {/* Image Upload Section */}
      <Text style={styles.label}>Photo (Recommended)</Text>

      {!imageUri ? (
        <View style={styles.uploadOptions}>
          <TouchableOpacity style={styles.optionButton} onPress={takePhoto}>
            <Camera size={28} color="#4CAF50" />
            <Text style={styles.optionText}>Take Photo</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.optionButton} onPress={pickImageFromGallery}>
            <ImageIcon size={28} color="#2196F3" />
            <Text style={styles.optionText}>Choose from Gallery</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.previewContainer}>
          <Image source={{ uri: imageUri }} style={styles.previewImage} />
          <TouchableOpacity style={styles.removeButton} onPress={removeImage}>
            <X size={20} color="#fff" />
          </TouchableOpacity>
        </View>
      )}

      {/* Submit Button */}
      <TouchableOpacity
        style={[styles.submitButton, loading && styles.submitButtonDisabled]}
        onPress={uploadItemData}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.submitButtonText}>Submit Report</Text>
        )}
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
  title: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    color: "#1e293b",
    marginBottom: 24,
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
  multilineInput: {
    height: 100,
    textAlignVertical: "top",
  },
  statusContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 12,
  },
  statusButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginHorizontal: 6,
    backgroundColor: "#e2e8f0",
  },
  statusButtonActiveLost: {
    backgroundColor: "#10b981",
  },
  statusButtonActiveFound: {
    backgroundColor: "#3b82f6",
  },
  statusButtonText: {
    color: "#111111",
    fontWeight: "600",
    fontSize: 16,
  },
  uploadOptions: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 20,
    marginVertical: 16,
  },
  optionButton: {
    alignItems: "center",
    padding: 16,
    backgroundColor: "#fff",
    borderRadius: 16,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    width: 140,
  },
  optionText: {
    marginTop: 8,
    fontSize: 15,
    fontWeight: "500",
    color: "#475569",
  },
  previewContainer: {
    position: "relative",
    alignSelf: "center",
    marginVertical: 16,
  },
  previewImage: {
    width: 300,
    height: 300,
    borderRadius: 16,
    backgroundColor: "#f1f5f9",
  },
  removeButton: {
    position: "absolute",
    top: 10,
    right: 10,
    backgroundColor: "rgba(0,0,0,0.7)",
    padding: 10,
    borderRadius: 20,
  },
  submitButton: {
    backgroundColor: "#4CAF50",
    padding: 18,
    borderRadius: 16,
    alignItems: "center",
    marginTop: 30,
    marginBottom: 40,
  },
  submitButtonDisabled: {
    backgroundColor: "#94a3b8",
  },
  submitButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
});