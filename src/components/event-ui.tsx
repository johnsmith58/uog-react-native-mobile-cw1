import { Pressable, StyleSheet, Text, View } from "react-native";
import { SymbolView } from "expo-symbols";
import { useEvents, type Event } from "@/data/events";
// Show whether an event is saved and let the user add or remove it.
export function Favourite({ id }: { id: number }) {
  const { favourites, toggle, ready, storageError } = useEvents();
  const saved = favourites.includes(id);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        saved ? "Remove from favourites" : "Add to favourites"
      }
      accessibilityState={{
        selected: saved,
        disabled: !ready || !!storageError,
      }}
      disabled={!ready || !!storageError}
      hitSlop={6}
      onPress={() => void toggle(id)}
      style={[
        s.favourite,
        { backgroundColor: saved ? "#345BFF" : "#F7F7F7" },
      ]}
    >
      <SymbolView
        name={{
          ios: saved ? "heart.fill" : "heart",
          android: saved ? "favorite" : "favorite_border",
          web: saved ? "favorite" : "favorite_border",
        }}
        tintColor={saved ? "#FFFFFF" : "#344054"}
        size={18}
      />
    </Pressable>
  );
}
// Match the type and status badge colours used in the Android admin app.
export function Badges({ event }: { event: Event }) {
  const typeColor =
    (
      {
        Conference: "#6D28D9",
        Workshop: "#995000",
        Seminar: "#1565C0",
        Social: "#C90040",
      } as Record<string, string>
    )[event.type] || "#475569";
  const statusColor =
    event.status === "Completed"
      ? "#087F5B"
      : event.status === "Cancelled"
        ? "#C90040"
        : "#174BCB";
  return (
    <View style={s.row}>
      {[
        [event.type, typeColor],
        [event.status, statusColor],
      ].map(([label, color]) => (
        <Text
          key={label}
          style={[s.badge, { color, backgroundColor: `${color}18` }]}
        >
          {label}
        </Text>
      ))}
    </View>
  );
}
export const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#F7F9FC" },
  content: {
    padding: 20,
    gap: 16,
    width: "100%",
    maxWidth: 760,
    alignSelf: "center",
  },
  title: { fontSize: 28, fontWeight: "700", color: "#101828" },
  heading: { fontSize: 20, fontWeight: "700", color: "#101828" },
  text: { color: "#64748B", fontSize: 14, lineHeight: 22 },
  row: { flexDirection: "row", alignItems: "center", gap: 6, flexWrap: "wrap" },
  card: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#DCE3EF",
    borderRadius: 12,
    overflow: "hidden",
  },
  input: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#DCE3EF",
    borderRadius: 10,
    padding: 14,
    color: "#101828",
    fontSize: 15,
    minHeight: 48,
  },
  tabs: {
    flexDirection: "row",
    padding: 4,
    borderRadius: 12,
    backgroundColor: "#E3E9F3",
    gap: 4,
  },
  tab: {
    flex: 1,
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 44,
    borderRadius: 8,
    paddingHorizontal: 6,
  },
  activeTab: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#CED7E7",
  },
  tabText: { fontSize: 14, color: "#101828" },
  searchRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  searchBox: {
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#DCE3EF",
    borderRadius: 16,
    paddingHorizontal: 14,
    minHeight: 56,
  },
  searchInput: {
    flex: 1,
    minWidth: 0,
    paddingVertical: 16,
    color: "#101828",
    fontSize: 15,
  },
  filterButton: {
    width: 50,
    height: 50,
    borderRadius: 12,
    backgroundColor: "#345BFF",
    justifyContent: "center",
    alignItems: "center",
  },
  filterButtonOpen: { backgroundColor: "#2449E6" },
  filterDot: {
    position: "absolute",
    right: 6,
    top: 6,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "white",
  },
  clearFilters: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 44,
  },
  badge: {
    fontSize: 11,
    fontWeight: "700",
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 20,
  },
  favourite: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  button: {
    backgroundColor: "#345BFF",
    borderRadius: 10,
    padding: 14,
    alignItems: "center",
    minHeight: 48,
  },
  buttonText: { color: "white", fontWeight: "600" },
  notice: {
    backgroundColor: "#FFF1E8",
    padding: 14,
    borderRadius: 10,
    gap: 10,
  },
});
