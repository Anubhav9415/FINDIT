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
import { makeRedirectUri } from "expo-auth-session"; // Import this

// Required for web browser to close correctly
WebBrowser.maybeCompleteAuthSession();

export default function Index() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  // 1. Create a request using Platform-specific IDs
  const [request, response, promptAsync] = Google.useAuthRequest({
    // You need to generate these in Google Cloud Console
    androidClientId: "446374013487-bk8v6moi8i8e6v5d5r2dcrd84sule6ig.apps.googleusercontent.com",
    iosClientId: "YOUR_IOS_CLIENT_ID.apps.googleusercontent.com",
    webClientId: "446374013487-rpn5n5l912tk3lurcqmtrjtqqca6suv7.apps.googleusercontent.com",
    responseType: "id_token",
    
    // 2. IMPORTANT: Do not use auth.expo.io. Use a custom scheme.
    // This creates a URI like "com.div10000.findit:/"
    redirectUri: makeRedirectUri({
      scheme: "findit" 
    }),
  });

  // Handle Google Sign-In Response
 useEffect(() => {
    // LOG EVERYTHING
    console.log("Auth Session Response:", JSON.stringify(response, null, 2));

    if (response?.type === "success") {
      console.log("Success detected. Extracting token...");
      setGoogleLoading(true);

      // Check both locations for the token
      const { id_token } = response.params;
      const { idToken } = response.authentication || {};
      const token = id_token || idToken;

      console.log("Token found:", token ? "YES" : "NO");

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
          console.log("Firebase Sign-In Error:", err);
          Alert.alert("Login Failed", err.message);
        })
        .finally(() => setGoogleLoading(false));
    } 
  }, [response]);


  // Auto redirect when user is logged in
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) {
        router.replace("/dashboard");
      }
    });
    return unsub;
  }, [router]);

  // Email/Password Sign In or Sign Up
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
      // 1. Try to Sign In
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (err: any) {
      const errorCode = err.code;

      // 2. Check for all possible "Login Failed" codes
      // "auth/invalid-credential" is the new standard code that replaces "user-not-found"
      if (
        errorCode === "auth/user-not-found" ||
        errorCode === "auth/wrong-password" ||
        errorCode === "auth/invalid-credential"
      ) {
        try {
          // 3. If Login failed, try to Create a New User
          await createUserWithEmailAndPassword(auth, email.trim(), password);
          Alert.alert("Welcome!", "Account created successfully");
        } catch (createErr: any) {
          // 4. Handle edge case: User actually DID exist, but had wrong password
          if (createErr.code === "auth/email-already-in-use") {
            Alert.alert("Login Failed", "Incorrect password for existing account.");
          } else {
            Alert.alert("Sign Up Failed", createErr.message);
          }
        }
      } else {
        // Handle other errors (Network issues, too many requests, etc.)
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
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* App Logo */}
        <Image
          source={require("../assets/images/icon.png")}
          style={styles.logo}
          resizeMode="contain"
        />

        {/* Title */}
        <Text style={styles.title}>FindIt</Text>
        <Text style={styles.subtitle}>Lost & Found made simple</Text>

        {/* Google Sign-In Button */}
        <TouchableOpacity
          disabled={!request || googleLoading}
          onPress={() => promptAsync()}
          style={[styles.googleButton, (googleLoading || !request) && styles.disabledButton]}
        >
          {googleLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <AntDesign 
  name="google" 
  size={24} 
  color="#ffffff" // This is the official Google Blue
/>
              <Text style={styles.googleButtonText}>Continue with Google</Text>
            </>
          )}
        </TouchableOpacity>

        {/* Divider */}
        <View style={styles.dividerContainer}>
          <View style={styles.divider} />
          <Text style={styles.orText}>OR</Text>
          <View style={styles.divider} />
        </View>

        {/* Email Input */}
        <Text style={styles.label}>Email</Text>
        <TextInput
          placeholder="you@example.com"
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
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Continue with Email</Text>
          )}
        </TouchableOpacity>

        {/* Footer Note */}
        <Text style={styles.footerText}>
          New here? Just sign in — we'll create an account for you!
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  scrollContent: {
    flexGrow: 1,
    padding: 24,
    justifyContent: "center",
  },
  logo: {
    width: 120,
    height: 120,
    alignSelf: "center",
    marginBottom: 20,
  },
  title: {
    fontSize: 36,
    fontWeight: "bold",
    textAlign: "center",
    color: "#1e293b",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 18,
    textAlign: "center",
    color: "#64748b",
    marginBottom: 40,
  },
  googleButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#4285F4",
    padding: 16,
    borderRadius: 16,
    gap: 12,
    marginBottom: 20,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  googleIcon: {
    width: 24,
    height: 24,
  },
  googleButtonText: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "600",
  },
  dividerContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 24,
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: "#cbd5e1",
  },
  orText: {
    marginHorizontal: 16,
    color: "#64748b",
    fontSize: 15,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    color: "#334155",
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 12,
    padding: 16,
    backgroundColor: "#fff",
    fontSize: 16,
    marginBottom: 16,
  },
  emailButton: {
    backgroundColor: "#4CAF50",
    padding: 18,
    borderRadius: 16,
    alignItems: "center",
    marginTop: 10,
  },
  disabledButton: {
    backgroundColor: "#94a3b8",
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  footerText: {
    textAlign: "center",
    color: "#64748b",
    fontSize: 14,
    marginTop: 30,
  },
});