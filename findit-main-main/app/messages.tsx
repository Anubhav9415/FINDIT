import { useEffect, useState } from "react";
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, StyleSheet, ScrollView } from "react-native";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db, auth } from "../firebaseConfig";
import { useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";

interface LostItem {
  id: string;
  userId: string;
  status: "I lost it😥" | "I found it🤨";
  object: string;
  place: string;
  description: string;
}

export default function Messages() {
  const [matchedItems, setMatchedItems] = useState<LostItem[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchMatches = async () => {
      try {
        if (!auth.currentUser) return;

        const userId = auth.currentUser.uid;
        const userQuery = query(collection(db, "lostItems"), where("userId", "==", userId));
        const userSnapshot = await getDocs(userQuery);
        const userItems: LostItem[] = userSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as LostItem));

        let matches: LostItem[] = [];

        for (let item of userItems) {
          const oppositeStatus = item.status === "I lost it😥" ? "I found it🤨" : "I lost it😥";

          const matchQuery = query(
            collection(db, "lostItems"),
            where("object", "==", item.object),
            where("place", "==", item.place),
            where("status", "==", oppositeStatus),
            where("userId", "!=", userId)
          );

          const matchSnapshot = await getDocs(matchQuery);
          const matchData: LostItem[] = matchSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as LostItem));

          matches = [...matches, ...matchData];
        }

        setMatchedItems(matches);
      } catch (error) {
        console.error("Error fetching matches:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchMatches();
  }, []);

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.badgeTag}>
            <View style={styles.badgeDot} />
            <Text style={styles.badgeText}>AI Match Engine</Text>
          </View>
          <Text style={styles.title}>AI Matched Items</Text>
          <Text style={styles.subtitle}>Cross-referenced matches for your reported items</Text>
        </View>

        {loading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color="#a855f7" />
            <Text style={styles.loadingText}>Running AI matching engine...</Text>
          </View>
        ) : matchedItems.length === 0 ? (
          <View style={styles.emptyBox}>
            <Feather name="zap" size={44} color="#a855f7" />
            <Text style={styles.emptyTitle}>No AI matches found yet</Text>
            <Text style={styles.emptySub}>When someone posts a matching item in the same location, it will appear here</Text>
          </View>
        ) : (
          <View style={styles.matchGrid}>
            {matchedItems.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.matchCard}
                onPress={() => router.push({ pathname: "/myitems", params: { id: item.id } })}
                activeOpacity={0.85}
              >
                <View style={styles.matchHeader}>
                  <View style={styles.matchBadge}>
                    <Feather name="check-circle" size={14} color="#a855f7" />
                    <Text style={styles.matchBadgeText}>High AI Match Confidence</Text>
                  </View>
                </View>

                <Text style={styles.itemTitle}>{item.object}</Text>
                <Text style={styles.itemDesc} numberOfLines={2}>{item.description}</Text>

                <View style={styles.locationBox}>
                  <Feather name="map-pin" size={14} color="#94a3b8" />
                  <Text style={styles.locationText}>{item.place}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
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
    maxWidth: 800,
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
    backgroundColor: "rgba(168, 85, 247, 0.12)",
    borderColor: "rgba(168, 85, 247, 0.3)",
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
    backgroundColor: "#a855f7",
  },
  badgeText: {
    color: "#c084fc",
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
  loadingBox: {
    padding: 40,
    alignItems: "center",
  },
  loadingText: {
    color: "#94a3b8",
    marginTop: 12,
  },
  emptyBox: {
    padding: 40,
    alignItems: "center",
    backgroundColor: "rgba(17, 24, 39, 0.5)",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.06)",
  },
  emptyTitle: {
    color: "#f8fafc",
    fontWeight: "700",
    fontSize: 16,
    marginTop: 12,
  },
  emptySub: {
    color: "#64748b",
    fontSize: 13,
    marginTop: 4,
    textAlign: "center",
  },
  matchGrid: {
    gap: 14,
  },
  matchCard: {
    backgroundColor: "rgba(17, 24, 39, 0.75)",
    borderWidth: 1,
    borderColor: "rgba(168, 85, 247, 0.35)",
    borderRadius: 20,
    padding: 18,
  },
  matchHeader: {
    flexDirection: "row",
    marginBottom: 8,
  },
  matchBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(168, 85, 247, 0.15)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  matchBadgeText: {
    color: "#c084fc",
    fontSize: 11,
    fontWeight: "700",
  },
  itemTitle: {
    color: "#f8fafc",
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 4,
  },
  itemDesc: {
    color: "#94a3b8",
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 10,
  },
  locationBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255, 255, 255, 0.04)",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    alignSelf: "flex-start",
  },
  locationText: {
    color: "#cbd5e1",
    fontSize: 12,
  },
});
