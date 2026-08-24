import { useEffect, useState } from "react";
import { View, Text, Image, ActivityIndicator, TouchableOpacity, Modal, ScrollView, StyleSheet } from "react-native";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db, auth } from "../firebaseConfig";
import { Feather, Ionicons } from "@expo/vector-icons";

interface Item {
  id: string;
  object: string;
  description: string;
  status: string;
  message?: string;
  imageUrl?: string;
}

export default function MyItems() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);

  useEffect(() => {
    const fetchItems = async () => {
      if (!auth.currentUser) return;
      try {
        const q = query(collection(db, "lostItems"), where("userId", "==", auth.currentUser.uid));
        const querySnapshot = await getDocs(q);
        const userItems = querySnapshot.docs.map(doc => {
          const data = doc.data();
          return {
            id: doc.id,
            object: data.object || data.name || "Item",
            description: data.description || "",
            status: data.status || "Reported",
            message: data.message || "No message provided.",
            imageUrl: data.imageUrl
          };
        });
        setItems(userItems);
      } catch (err) {
        console.error("Error fetching user items:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchItems();
  }, []);

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.badgeTag}>
            <View style={styles.badgeDot} />
            <Text style={styles.badgeText}>Personal Inventory</Text>
          </View>
          <Text style={styles.title}>My Reported Items</Text>
          <Text style={styles.subtitle}>Track your reports and recovery status</Text>
        </View>

        {loading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color="#6366f1" />
            <Text style={styles.loadingText}>Loading your items...</Text>
          </View>
        ) : items.length === 0 ? (
          <View style={styles.emptyBox}>
            <Feather name="box" size={44} color="#64748b" />
            <Text style={styles.emptyTitle}>No items reported yet</Text>
            <Text style={styles.emptySub}>Items you report as lost or found will appear here in a grid</Text>
          </View>
        ) : (
          <View style={styles.itemGrid}>
            {items.map((item) => {
              const isLost = (item.status || "").includes("lost");
              return (
                <TouchableOpacity
                  key={item.id}
                  onPress={() => setSelectedItem(item)}
                  style={[styles.gridCard, isLost ? styles.gridCardLost : styles.gridCardFound]}
                  activeOpacity={0.85}
                >
                  <View style={[styles.cardAccentBar, { backgroundColor: isLost ? "#ef4444" : "#10b981" }]} />

                  {item.imageUrl ? (
                    <Image source={{ uri: item.imageUrl }} style={styles.cardImage} resizeMode="cover" />
                  ) : (
                    <View style={[styles.cardIconBox, { backgroundColor: isLost ? "rgba(239, 68, 68, 0.12)" : "rgba(16, 185, 129, 0.12)" }]}>
                      <Ionicons
                        name={isLost ? "help-circle-outline" : "checkmark-circle-outline"}
                        size={32}
                        color={isLost ? "#f87171" : "#34d399"}
                      />
                    </View>
                  )}

                  <View style={styles.cardContent}>
                    <View style={styles.statusBadgeRow}>
                      <View style={[styles.statusBadge, { backgroundColor: isLost ? "rgba(239, 68, 68, 0.15)" : "rgba(16, 185, 129, 0.15)" }]}>
                        <View style={[styles.statusDot, { backgroundColor: isLost ? "#f87171" : "#34d399" }]} />
                        <Text style={[styles.statusBadgeText, { color: isLost ? "#f87171" : "#34d399" }]}>
                          {isLost ? "LOST" : "FOUND"}
                        </Text>
                      </View>
                    </View>

                    <Text style={styles.cardTitle} numberOfLines={1}>{item.object}</Text>
                    <Text style={styles.cardDesc} numberOfLines={2}>{item.description}</Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* Modal */}
      <Modal visible={!!selectedItem} transparent animationType="fade" onRequestClose={() => setSelectedItem(null)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <TouchableOpacity style={styles.modalCloseBtn} onPress={() => setSelectedItem(null)}>
              <Feather name="x" size={20} color="#f8fafc" />
            </TouchableOpacity>

            {selectedItem?.imageUrl && (
              <Image source={{ uri: selectedItem.imageUrl }} style={styles.modalImage} resizeMode="cover" />
            )}

            <Text style={styles.modalTitle}>{selectedItem?.object}</Text>
            <Text style={styles.modalDesc}>Description: {selectedItem?.description}</Text>
            <Text style={styles.modalDetail}>Status: {selectedItem?.status}</Text>
            {selectedItem?.message && (
              <Text style={styles.modalDetail}>Message: {selectedItem.message}</Text>
            )}

            <TouchableOpacity onPress={() => setSelectedItem(null)} style={styles.modalPrimaryBtn}>
              <Text style={styles.modalPrimaryBtnText}>Close Window</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
    maxWidth: 900,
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
    backgroundColor: "rgba(6, 182, 212, 0.12)",
    borderColor: "rgba(6, 182, 212, 0.3)",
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
    backgroundColor: "#06b6d4",
  },
  badgeText: {
    color: "#22d3ee",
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
  },
  itemGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 14,
  },
  gridCard: {
    width: "48%",
    minWidth: 150,
    backgroundColor: "rgba(17, 24, 39, 0.7)",
    borderWidth: 1,
    borderRadius: 18,
    overflow: "hidden",
  },
  gridCardLost: {
    borderColor: "rgba(239, 68, 68, 0.3)",
  },
  gridCardFound: {
    borderColor: "rgba(16, 185, 129, 0.3)",
  },
  cardAccentBar: {
    height: 3,
    width: "100%",
  },
  cardImage: {
    width: "100%",
    height: 120,
  },
  cardIconBox: {
    width: "100%",
    height: 100,
    justifyContent: "center",
    alignItems: "center",
  },
  cardContent: {
    padding: 12,
  },
  statusBadgeRow: {
    flexDirection: "row",
    marginBottom: 6,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  statusDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  statusBadgeText: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  cardTitle: {
    color: "#f8fafc",
    fontWeight: "700",
    fontSize: 15,
    marginBottom: 4,
  },
  cardDesc: {
    color: "#94a3b8",
    fontSize: 12,
    lineHeight: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.8)",
    justifyContent: "center",
    padding: 20,
  },
  modalContent: {
    backgroundColor: "#111827",
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.12)",
    maxWidth: 500,
    alignSelf: "center",
    width: "100%",
  },
  modalCloseBtn: {
    position: "absolute",
    top: 16,
    right: 16,
    zIndex: 10,
    padding: 8,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
  },
  modalImage: {
    width: "100%",
    height: 180,
    borderRadius: 16,
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#f8fafc",
    marginBottom: 8,
  },
  modalDesc: {
    fontSize: 14,
    color: "#94a3b8",
    lineHeight: 20,
    marginBottom: 12,
  },
  modalDetail: {
    fontSize: 13,
    color: "#cbd5e1",
    marginBottom: 6,
  },
  modalPrimaryBtn: {
    backgroundColor: "#6366f1",
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 16,
  },
  modalPrimaryBtnText: {
    color: "#ffffff",
    fontWeight: "700",
    fontSize: 15,
  },
});
