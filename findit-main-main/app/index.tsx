import { useEffect, useState } from "react";
import { AntDesign } from '@expo/vector-icons';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Image,
  StyleSheet,
  ScrollView,
} from "react-native";
import { useRouter } from "expo-router";
import { auth } from "../firebaseConfig";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithCredential,
} from "firebase/auth";
import * as WebBrowser from "expo-web-browser";
import * as Google from "expo-auth-session/providers/google";
import { makeRedirectUri } from "expo-auth-session";

WebBrowser.maybeCompleteAuthSession();

export default function Index() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const [request, response, promptAsync] = Google.useAuthRequest({
    androidClientId: "446374013487-bk8v6moi8i8e6v5d5r2dcrd84sule6ig.apps.googleusercontent.com",
    iosClientId: "YOUR_IOS_CLIENT_ID.apps.googleusercontent.com",
    webClientId: "446374013487-rpn5n5l912tk3lurcqmtrjtqqca6suv7.apps.googleusercontent.com",
    responseType: "id_token",
    redirectUri: makeRedirectUri({ scheme: "findit" }),
  });

  useEffect(() => {
    if (response?.type === "success") {
      setGoogleLoading(true);
      const { id_token } = response.params;
      const { idToken } = response.authentication || {};
      const token = id_token || idToken;

      if (!token) {
        setGoogleLoading(false);
        Alert.alert("Error", "Google login succeeded, but no token was found.");
        return;
      }

      const credential = GoogleAuthProvider.credential(token);
      signInWithCredential(auth, credential)
        .then(() => {
          console.log("Firebase Sign-In Successful!");
        })
        .catch((err) => {
          Alert.alert("Login Failed", err.message);
        })
        .finally(() => setGoogleLoading(false));
    } 
  }, [response]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) {
        router.replace("/dashboard");
      }
    });
    return unsub;
  }, [router]);

  const handleEmailAuth = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert("Missing Fields", "Please enter both email and password");
      return;
    }

    if (password.length < 6) {
      Alert.alert("Weak Password", "Password must be at least 6 characters");
      return;
    }

    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (err: any) {
      const errorCode = err.code;

      if (
        errorCode === "auth/user-not-found" ||
        errorCode === "auth/wrong-password" ||
        errorCode === "auth/invalid-credential"
      ) {
        try {
          await createUserWithEmailAndPassword(auth, email.trim(), password);
          Alert.alert("Welcome!", "Account created successfully");
        } catch (createErr: any) {
          if (createErr.code === "auth/email-already-in-use") {
            Alert.alert("Login Failed", "Incorrect password for existing account.");
          } else {
            Alert.alert("Sign Up Failed", createErr.message);
          }
        }
      } else {
        Alert.alert("Login Error", err.message);
      }
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      {/* Background Subtle Gradient Mesh */}
      <View style={styles.ambientGlowTop} />
      <View style={styles.ambientGlowBottom} />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Brand Header */}
        <View style={styles.headerSection}>
          <View style={styles.logoBadgeContainer}>
            <Image
              source={require("../assets/images/icon.png")}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>
          
          <View style={styles.badgeTag}>
            <View style={styles.pulseDot} />
            <Text style={styles.badgeText}>AI-Native Lost & Found</Text>
          </View>

          <Text style={styles.title}>FindIt</Text>
          <Text style={styles.subtitle}>Never lose what matters most</Text>
        </View>

        {/* Main Glassmorphic Auth Card */}
        <View style={styles.cardContainer}>
          {/* Google Sign-In */}
          <TouchableOpacity
            disabled={!request || googleLoading}
            onPress={() => promptAsync()}
            style={[styles.googleButton, (googleLoading || !request) && styles.disabledButton]}
            activeOpacity={0.8}
          >
            {googleLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <AntDesign name="google" size={20} color="#ffffff" />
                <Text style={styles.googleButtonText}>Continue with Google</Text>
              </>
            )}
          </TouchableOpacity>

          {/* Divider */}
          <View style={styles.dividerContainer}>
            <View style={styles.dividerLine} />
            <Text style={styles.orText}>OR EMAIL</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Email Input */}
          <Text style={styles.label}>Email Address</Text>
          <TextInput
            placeholder="you@example.com"
            placeholderTextColor="#64748b"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            style={styles.input}
          />

          {/* Password Input */}
          <Text style={styles.label}>Password (min 6 characters)</Text>
          <TextInput
            placeholder="••••••••"
            placeholderTextColor="#64748b"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            style={styles.input}
          />

          {/* Email Sign In Button */}
          <TouchableOpacity
            onPress={handleEmailAuth}
            disabled={loading}
            style={[styles.emailButton, loading && styles.disabledButton]}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Sign In / Create Account 🚀</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Footer Note */}
        <Text style={styles.footerText}>
          🔒 End-to-end security • Instant AI item matching
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0a0e1a",
  },
  ambientGlowTop: {
    position: "absolute",
    top: -100,
    right: -100,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: "rgba(99, 102, 241, 0.15)",
  },
  ambientGlowBottom: {
    position: "absolute",
    bottom: -100,
    left: -100,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: "rgba(6, 182, 212, 0.12)",
  },
  scrollContent: {
    flexGrow: 1,
    padding: 24,
    justifyContent: "center",
    maxWidth: 500,
    alignSelf: "center",
    width: "100%",
  },
  headerSection: {
    alignItems: "center",
    marginBottom: 28,
  },
  logoBadgeContainer: {
    width: 96,
    height: 96,
    borderRadius: 28,
    backgroundColor: "rgba(17, 24, 39, 0.8)",
    borderWidth: 1,
    borderColor: "rgba(99, 102, 241, 0.3)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
    shadowColor: "#6366f1",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
  },
  logo: {
    width: 64,
    height: 64,
  },
  badgeTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "rgba(99, 102, 241, 0.12)",
    borderWidth: 1,
    borderColor: "rgba(99, 102, 241, 0.3)",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 14,
  },
  pulseDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#10b981",
  },
  badgeText: {
    color: "#818cf8",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  title: {
    fontSize: 38,
    fontWeight: "800",
    textAlign: "center",
    color: "#f8fafc",
    letterSpacing: -0.5,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 16,
    textAlign: "center",
    color: "#94a3b8",
    fontWeight: "400",
  },
  cardContainer: {
    backgroundColor: "rgba(17, 24, 39, 0.75)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.08)",
    borderRadius: 24,
    padding: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.4,
    shadowRadius: 24,
  },
  googleButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#2563eb",
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 14,
    gap: 10,
    marginBottom: 20,
    shadowColor: "#2563eb",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  googleButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700",
  },
  dividerContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 18,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
  },
  orText: {
    marginHorizontal: 12,
    color: "#64748b",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#cbd5e1",
    marginBottom: 8,
    marginTop: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.12)",
    borderRadius: 14,
    padding: 16,
    backgroundColor: "rgba(15, 23, 42, 0.6)",
    color: "#f8fafc",
    fontSize: 15,
    marginBottom: 16,
  },
  emailButton: {
    backgroundColor: "#6366f1",
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 8,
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
    fontWeight: "700",
  },
  footerText: {
    textAlign: "center",
    color: "#64748b",
    fontSize: 13,
    marginTop: 24,
  },
});