import { useEffect, useState } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity, Image, Modal, StyleSheet, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { auth, db } from '../firebaseConfig';
import { collection, getDocs } from 'firebase/firestore';

export default function Dashboard() {
    const router = useRouter();
    const [items, setItems] = useState<any[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeFilter, setActiveFilter] = useState<'all' | 'lost' | 'found'>('all');
    const [filteredItems, setFilteredItems] = useState<any[]>([]);
    const [selectedItem, setSelectedItem] = useState<any | null>(null);
    const [loading, setLoading] = useState(true);

    // Fetch all items from Firestore
    useEffect(() => {
        const fetchItems = async () => {
            try {
                const querySnapshot = await getDocs(collection(db, 'lostItems'));
                const data: any[] = [];
                querySnapshot.forEach((doc) => {
                    data.push({ id: doc.id, ...doc.data() });
                });
                setItems(data);
                setFilteredItems(data);
            } catch (error) {
                console.error('Error fetching items:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchItems();
    }, []);

    // Filter items on search and category filter
    useEffect(() => {
        let result = items;

        if (activeFilter === 'lost') {
            result = result.filter(i => (i.status || '').includes('lost'));
        } else if (activeFilter === 'found') {
            result = result.filter(i => (i.status || '').includes('found'));
        }

        if (searchQuery.trim() !== '') {
            const query = searchQuery.toLowerCase();
            result = result.filter((item) =>
                (item.object || item.name || '').toLowerCase().includes(query) ||
                (item.description || '').toLowerCase().includes(query) ||
                (item.place || '').toLowerCase().includes(query)
            );
        }

        setFilteredItems(result);
    }, [searchQuery, activeFilter, items]);

    const lostCount = items.filter(i => (i.status || '').includes('lost')).length;
    const foundCount = items.filter(i => (i.status || '').includes('found')).length;

    return (
        <View style={styles.container}>
            {/* Background Mesh Glows */}
            <View style={styles.glowTop} />
            <View style={styles.glowBottom} />

            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                {/* Header */}
                <View style={styles.header}>
                    <View>
                        <View style={styles.brandBadge}>
                            <View style={styles.brandDot} />
                            <Text style={styles.brandBadgeText}>AI-Powered Platform</Text>
                        </View>
                        <Text style={styles.headerTitle}>Dashboard</Text>
                        <Text style={styles.headerSubtitle}>
                            {auth.currentUser?.email ? `Logged in as ${auth.currentUser.email.split('@')[0]}` : 'Lost & Found Center'}
                        </Text>
                    </View>

                    <TouchableOpacity 
                        style={styles.logoutIconButton}
                        onPress={() => {
                            auth.signOut().then(() => router.replace('/'));
                        }}
                    >
                        <Feather name="log-out" size={18} color="#ef4444" />
                    </TouchableOpacity>
                </View>

                {/* Quick Feature Cards Grid (2x2) */}
                <Text style={styles.sectionHeading}>Quick Actions</Text>
                <View style={styles.actionGrid}>
                    <TouchableOpacity 
                        style={[styles.actionCard, { borderColor: 'rgba(16, 185, 129, 0.4)' }]} 
                        onPress={() => router.push('/report')}
                        activeOpacity={0.8}
                    >
                        <View style={[styles.actionIconBg, { backgroundColor: 'rgba(16, 185, 129, 0.15)' }]}>
                            <Feather name="plus-circle" size={24} color="#10b981" />
                        </View>
                        <Text style={styles.actionCardTitle}>Report Item</Text>
                        <Text style={styles.actionCardDesc}>Post lost or found item</Text>
                    </TouchableOpacity>

                    <TouchableOpacity 
                        style={[styles.actionCard, { borderColor: 'rgba(6, 182, 212, 0.4)' }]} 
                        onPress={() => router.push('/myitems')}
                        activeOpacity={0.8}
                    >
                        <View style={[styles.actionIconBg, { backgroundColor: 'rgba(6, 182, 212, 0.15)' }]}>
                            <Feather name="box" size={24} color="#06b6d4" />
                        </View>
                        <Text style={styles.actionCardTitle}>My Items</Text>
                        <Text style={styles.actionCardDesc}>Manage your reports</Text>
                    </TouchableOpacity>

                    <TouchableOpacity 
                        style={[styles.actionCard, { borderColor: 'rgba(168, 85, 247, 0.4)' }]} 
                        onPress={() => router.push('/messages')}
                        activeOpacity={0.8}
                    >
                        <View style={[styles.actionIconBg, { backgroundColor: 'rgba(168, 85, 247, 0.15)' }]}>
                            <Feather name="message-square" size={24} color="#a855f7" />
                        </View>
                        <Text style={styles.actionCardTitle}>AI Matches</Text>
                        <Text style={styles.actionCardDesc}>Smart match alerts</Text>
                    </TouchableOpacity>

                    <TouchableOpacity 
                        style={[styles.actionCard, { borderColor: 'rgba(245, 158, 11, 0.4)' }]} 
                        onPress={() => router.push('/profile')}
                        activeOpacity={0.8}
                    >
                        <View style={[styles.actionIconBg, { backgroundColor: 'rgba(245, 158, 11, 0.15)' }]}>
                            <Feather name="user" size={24} color="#f59e0b" />
                        </View>
                        <Text style={styles.actionCardTitle}>My Profile</Text>
                        <Text style={styles.actionCardDesc}>Settings & account</Text>
                    </TouchableOpacity>
                </View>

                {/* Items Section Header */}
                <View style={styles.itemsSectionHeader}>
                    <Text style={styles.sectionHeading}>Reported Items Grid</Text>
                    <Text style={styles.itemsCountText}>{filteredItems.length} items</Text>
                </View>

                {/* Search Bar */}
                <View style={styles.searchContainer}>
                    <Feather name="search" size={18} color="#64748b" style={styles.searchIcon} />
                    <TextInput 
                        placeholder="Search items, descriptions, places..." 
                        placeholderTextColor="#64748b"
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        style={styles.searchInput} 
                    />
                    {searchQuery.length > 0 && (
                        <TouchableOpacity onPress={() => setSearchQuery('')}>
                            <Feather name="x" size={18} color="#94a3b8" />
                        </TouchableOpacity>
                    )}
                </View>

                {/* Filter Pills */}
                <View style={styles.filterPillsContainer}>
                    <TouchableOpacity 
                        style={[styles.filterPill, activeFilter === 'all' && styles.filterPillActiveAll]}
                        onPress={() => setActiveFilter('all')}
                    >
                        <Text style={[styles.filterPillText, activeFilter === 'all' && styles.filterPillTextActive]}>
                            📋 All ({items.length})
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity 
                        style={[styles.filterPill, activeFilter === 'lost' && styles.filterPillActiveLost]}
                        onPress={() => setActiveFilter('lost')}
                    >
                        <Text style={[styles.filterPillText, activeFilter === 'lost' && styles.filterPillTextActive]}>
                            😥 Lost ({lostCount})
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity 
                        style={[styles.filterPill, activeFilter === 'found' && styles.filterPillActiveFound]}
                        onPress={() => setActiveFilter('found')}
                    >
                        <Text style={[styles.filterPillText, activeFilter === 'found' && styles.filterPillTextActive]}>
                            🤨 Found ({foundCount})
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* Items Grid Box Layout */}
                {loading ? (
                    <View style={styles.loadingBox}>
                        <ActivityIndicator size="large" color="#6366f1" />
                        <Text style={styles.loadingText}>Fetching database...</Text>
                    </View>
                ) : filteredItems.length > 0 ? (
                    <View style={styles.itemGrid}>
                        {filteredItems.map((item) => {
                            const isLost = (item.status || '').includes('lost');
                            const itemName = item.object || item.name || 'Unnamed Item';
                            
                            return (
                                <TouchableOpacity 
                                    key={item.id} 
                                    onPress={() => setSelectedItem(item)}
                                    style={[styles.gridCard, isLost ? styles.gridCardLost : styles.gridCardFound]}
                                    activeOpacity={0.85}
                                >
                                    {/* Accent line top */}
                                    <View style={[styles.cardAccentBar, { backgroundColor: isLost ? '#ef4444' : '#10b981' }]} />

                                    {/* Image or Icon preview */}
                                    {item.imageUrl ? (
                                        <Image source={{ uri: item.imageUrl }} style={styles.cardImage} resizeMode="cover" />
                                    ) : (
                                        <View style={[styles.cardIconBox, { backgroundColor: isLost ? 'rgba(239, 68, 68, 0.12)' : 'rgba(16, 185, 129, 0.12)' }]}>
                                            <Ionicons 
                                                name={isLost ? 'help-circle-outline' : 'checkmark-circle-outline'} 
                                                size={32} 
                                                color={isLost ? '#f87171' : '#34d399'} 
                                            />
                                        </View>
                                    )}

                                    {/* Card Content */}
                                    <View style={styles.cardContent}>
                                        <View style={styles.statusBadgeRow}>
                                            <View style={[styles.statusBadge, { backgroundColor: isLost ? 'rgba(239, 68, 68, 0.15)' : 'rgba(16, 185, 129, 0.15)' }]}>
                                                <View style={[styles.statusDot, { backgroundColor: isLost ? '#f87171' : '#34d399' }]} />
                                                <Text style={[styles.statusBadgeText, { color: isLost ? '#f87171' : '#34d399' }]}>
                                                    {isLost ? 'LOST' : 'FOUND'}
                                                </Text>
                                            </View>
                                        </View>

                                        <Text style={styles.cardTitle} numberOfLines={1}>{itemName}</Text>
                                        <Text style={styles.cardDesc} numberOfLines={2}>{item.description || 'No description provided.'}</Text>

                                        {item.place && (
                                            <View style={styles.cardLocationBox}>
                                                <Feather name="map-pin" size={12} color="#94a3b8" />
                                                <Text style={styles.cardLocationText} numberOfLines={1}>{item.place}</Text>
                                            </View>
                                        )}
                                    </View>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                ) : (
                    <View style={styles.emptyBox}>
                        <Feather name="search" size={40} color="#64748b" />
                        <Text style={styles.emptyTitle}>No matching items found</Text>
                        <Text style={styles.emptySub}>Try adjusting your search terms or filters</Text>
                    </View>
                )}
            </ScrollView>

            {/* Item Detail Modal */}
            <Modal
                visible={!!selectedItem}
                transparent
                animationType="fade"
                onRequestClose={() => setSelectedItem(null)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <TouchableOpacity 
                            style={styles.modalCloseBtn}
                            onPress={() => setSelectedItem(null)}
                        >
                            <Feather name="x" size={20} color="#f8fafc" />
                        </TouchableOpacity>

                        {selectedItem?.imageUrl && (
                            <Image source={{ uri: selectedItem.imageUrl }} style={styles.modalImage} resizeMode="cover" />
                        )}

                        <View style={styles.modalHeader}>
                            <View style={[styles.statusBadge, { backgroundColor: (selectedItem?.status || '').includes('lost') ? 'rgba(239, 68, 68, 0.15)' : 'rgba(16, 185, 129, 0.15)' }]}>
                                <View style={[styles.statusDot, { backgroundColor: (selectedItem?.status || '').includes('lost') ? '#f87171' : '#34d399' }]} />
                                <Text style={[styles.statusBadgeText, { color: (selectedItem?.status || '').includes('lost') ? '#f87171' : '#34d399' }]}>
                                    {selectedItem?.status || 'Reported'}
                                </Text>
                            </View>
                        </View>

                        <Text style={styles.modalTitle}>{selectedItem?.object || selectedItem?.name || 'Item Details'}</Text>
                        <Text style={styles.modalDesc}>{selectedItem?.description || 'No description'}</Text>

                        {selectedItem?.place && (
                            <View style={styles.modalDetailRow}>
                                <Feather name="map-pin" size={16} color="#818cf8" />
                                <Text style={styles.modalDetailText}>Location: {selectedItem.place}</Text>
                            </View>
                        )}

                        {selectedItem?.message && (
                            <View style={styles.modalDetailRow}>
                                <Feather name="info" size={16} color="#06b6d4" />
                                <Text style={styles.modalDetailText}>Message: {selectedItem.message}</Text>
                            </View>
                        )}

                        <TouchableOpacity 
                            onPress={() => setSelectedItem(null)} 
                            style={styles.modalPrimaryBtn}
                        >
                            <Text style={styles.modalPrimaryBtnText}>Close Window</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0a0e1a',
    },
    glowTop: {
        position: 'absolute',
        top: -60,
        left: -60,
        width: 240,
        height: 240,
        borderRadius: 120,
        backgroundColor: 'rgba(99, 102, 241, 0.12)',
    },
    glowBottom: {
        position: 'absolute',
        bottom: -60,
        right: -60,
        width: 240,
        height: 240,
        borderRadius: 120,
        backgroundColor: 'rgba(6, 182, 212, 0.12)',
    },
    scrollContent: {
        padding: 20,
        paddingBottom: 40,
        maxWidth: 900,
        alignSelf: 'center',
        width: '100%',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 24,
        marginTop: 10,
    },
    brandBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: 'rgba(99, 102, 241, 0.12)',
        borderColor: 'rgba(99, 102, 241, 0.3)',
        borderWidth: 1,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 14,
        alignSelf: 'flex-start',
        marginBottom: 8,
    },
    brandDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#10b981',
    },
    brandBadgeText: {
        color: '#818cf8',
        fontSize: 11,
        fontWeight: '700',
        textTransform: 'uppercase',
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: '800',
        color: '#f8fafc',
        letterSpacing: -0.5,
    },
    headerSubtitle: {
        fontSize: 13,
        color: '#94a3b8',
        marginTop: 2,
    },
    logoutIconButton: {
        padding: 12,
        borderRadius: 14,
        backgroundColor: 'rgba(239, 68, 68, 0.12)',
        borderWidth: 1,
        borderColor: 'rgba(239, 68, 68, 0.25)',
    },
    sectionHeading: {
        fontSize: 16,
        fontWeight: '700',
        color: '#e2e8f0',
        marginBottom: 12,
    },
    actionGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
        marginBottom: 28,
    },
    actionCard: {
        flex: 1,
        minWidth: 140,
        backgroundColor: 'rgba(17, 24, 39, 0.75)',
        borderWidth: 1,
        borderRadius: 18,
        padding: 16,
    },
    actionIconBg: {
        width: 44,
        height: 44,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    actionCardTitle: {
        color: '#f8fafc',
        fontWeight: '700',
        fontSize: 15,
        marginBottom: 2,
    },
    actionCardDesc: {
        color: '#64748b',
        fontSize: 12,
    },
    itemsSectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    itemsCountText: {
        color: '#818cf8',
        fontSize: 13,
        fontWeight: '600',
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(15, 23, 42, 0.7)',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
        borderRadius: 16,
        paddingHorizontal: 14,
        paddingVertical: 10,
        marginBottom: 16,
    },
    searchIcon: {
        marginRight: 10,
    },
    searchInput: {
        flex: 1,
        color: '#f8fafc',
        fontSize: 15,
    },
    filterPillsContainer: {
        flexDirection: 'row',
        gap: 8,
        marginBottom: 20,
    },
    filterPill: {
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: 'rgba(255, 255, 255, 0.04)',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.08)',
    },
    filterPillActiveAll: {
        backgroundColor: '#6366f1',
        borderColor: '#6366f1',
    },
    filterPillActiveLost: {
        backgroundColor: '#ef4444',
        borderColor: '#ef4444',
    },
    filterPillActiveFound: {
        backgroundColor: '#10b981',
        borderColor: '#10b981',
    },
    filterPillText: {
        color: '#94a3b8',
        fontSize: 13,
        fontWeight: '600',
    },
    filterPillTextActive: {
        color: '#ffffff',
    },
    loadingBox: {
        padding: 40,
        alignItems: 'center',
    },
    loadingText: {
        color: '#94a3b8',
        marginTop: 12,
        fontSize: 14,
    },
    itemGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 14,
    },
    gridCard: {
        width: '48%',
        minWidth: 150,
        backgroundColor: 'rgba(17, 24, 39, 0.7)',
        borderWidth: 1,
        borderRadius: 18,
        overflow: 'hidden',
    },
    gridCardLost: {
        borderColor: 'rgba(239, 68, 68, 0.3)',
    },
    gridCardFound: {
        borderColor: 'rgba(16, 185, 129, 0.3)',
    },
    cardAccentBar: {
        height: 3,
        width: '100%',
    },
    cardImage: {
        width: '100%',
        height: 120,
    },
    cardIconBox: {
        width: '100%',
        height: 100,
        justifyContent: 'center',
        alignItems: 'center',
    },
    cardContent: {
        padding: 12,
    },
    statusBadgeRow: {
        flexDirection: 'row',
        marginBottom: 6,
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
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
        fontWeight: '800',
        letterSpacing: 0.5,
    },
    cardTitle: {
        color: '#f8fafc',
        fontWeight: '700',
        fontSize: 15,
        marginBottom: 4,
    },
    cardDesc: {
        color: '#94a3b8',
        fontSize: 12,
        lineHeight: 16,
        marginBottom: 8,
    },
    cardLocationBox: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: 'rgba(255, 255, 255, 0.04)',
        paddingHorizontal: 6,
        paddingVertical: 4,
        borderRadius: 6,
    },
    cardLocationText: {
        color: '#cbd5e1',
        fontSize: 11,
    },
    emptyBox: {
        padding: 40,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(17, 24, 39, 0.5)',
        borderRadius: 20,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.06)',
    },
    emptyTitle: {
        color: '#f8fafc',
        fontWeight: '700',
        fontSize: 16,
        marginTop: 12,
    },
    emptySub: {
        color: '#64748b',
        fontSize: 13,
        marginTop: 4,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.8)',
        justifyContent: 'center',
        padding: 20,
    },
    modalContent: {
        backgroundColor: '#111827',
        borderRadius: 24,
        padding: 24,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.12)',
        maxWidth: 500,
        alignSelf: 'center',
        width: '100%',
    },
    modalCloseBtn: {
        position: 'absolute',
        top: 16,
        right: 16,
        zIndex: 10,
        padding: 8,
        borderRadius: 20,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
    },
    modalImage: {
        width: '100%',
        height: 180,
        borderRadius: 16,
        marginBottom: 16,
    },
    modalHeader: {
        flexDirection: 'row',
        marginBottom: 10,
    },
    modalTitle: {
        fontSize: 22,
        fontWeight: '800',
        color: '#f8fafc',
        marginBottom: 8,
    },
    modalDesc: {
        fontSize: 14,
        color: '#94a3b8',
        lineHeight: 20,
        marginBottom: 16,
    },
    modalDetailRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: 'rgba(255, 255, 255, 0.04)',
        padding: 12,
        borderRadius: 12,
        marginBottom: 10,
    },
    modalDetailText: {
        color: '#cbd5e1',
        fontSize: 13,
    },
    modalPrimaryBtn: {
        backgroundColor: '#6366f1',
        paddingVertical: 14,
        borderRadius: 14,
        alignItems: 'center',
        marginTop: 12,
    },
    modalPrimaryBtnText: {
        color: '#ffffff',
        fontWeight: '700',
        fontSize: 15,
    },
});
