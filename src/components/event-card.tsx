import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { SymbolView } from "expo-symbols";
import { router } from "expo-router";
import { isEventUnavailable, photoUri, type Event } from "@/data/events";
import { Badges, Favourite, s } from "./event-ui";

// Show the event cover, date, organiser, and favourite button in one card.
export default function EventCard({ event }: { event: Event }) {
  const date = new Date(`${event.date}T12:00:00`);
  const unavailable = isEventUnavailable(event);
  return (
    <View style={s.card}>
      <View style={styles.cover}>
        <Pressable
          style={StyleSheet.absoluteFill}
          accessibilityRole="button"
          accessibilityLabel={`View ${event.name}`}
          onPress={() =>
            router.push({ pathname: "/event/[id]", params: { id: event.id } })
          }
        >
          {event.cover_image ? (
            <Image
              source={{ uri: photoUri(event.cover_image) }}
              style={styles.image}
              accessibilityLabel={`${event.name} cover`}
            />
          ) : (
            <View style={styles.placeholder}>
              <SymbolView
                name={{ ios: "calendar", android: "event", web: "event" }}
                tintColor="#8295B5"
                size={48}
              />
            </View>
          )}
        </Pressable>
        <View style={styles.dateBadge} pointerEvents="none">
          <Text style={styles.month}>
            {date.toLocaleDateString("en", { month: "short" }).toUpperCase()}
          </Text>
          <Text style={styles.day}>{event.date.slice(8)}</Text>
        </View>
        <View style={styles.heart}>
          <Favourite id={event.id} />
        </View>
      </View>
      <Pressable
        style={styles.body}
        accessibilityRole="button"
        accessibilityLabel={`View ${event.name}${unavailable ? ", not available" : ""}`}
        onPress={() =>
          router.push({ pathname: "/event/[id]", params: { id: event.id } })
        }
      >
        <View style={styles.badgeRow}>
          <Badges event={event} />
          <SymbolView
            name={{
              ios: "chevron.right",
              android: "chevron_right",
              web: "chevron_right",
            }}
            tintColor="#345BFF"
            size={20}
          />
        </View>
        <Text style={s.heading}>{event.name}</Text>
        {!!event.description && (
          <Text style={s.text} numberOfLines={2}>
            {event.description}
          </Text>
        )}
        {unavailable && <Text style={styles.unavailable}>Not available</Text>}
        <View style={styles.footer}>
          <View style={styles.info}>
            <SymbolView
              name={{
                ios: "mappin.and.ellipse",
                android: "location_on",
                web: "location_on",
              }}
              tintColor="#8295B5"
              size={16}
            />
            <Text style={styles.infoText} numberOfLines={1}>
              {event.location}
            </Text>
          </View>
          {!!event.organiser.trim() && (
            <View style={styles.info}>
              <SymbolView
                name={{ ios: "person", android: "person", web: "person" }}
                tintColor="#8295B5"
                size={16}
              />
              <Text
                style={styles.infoText}
                numberOfLines={1}
                accessibilityLabel={`Organiser: ${event.organiser.trim()}`}
              >
                {event.organiser.trim()}
              </Text>
            </View>
          )}
          <View
            style={styles.sessions}
            accessibilityLabel={`${event.sessions.length} sessions`}
          >
            <SymbolView
              name={{ ios: "mic", android: "mic", web: "mic" }}
              tintColor="#64748B"
              size={15}
            />
            <Text style={styles.sessionText}>{event.sessions.length}</Text>
          </View>
        </View>
      </Pressable>
    </View>
  );
}
const styles = StyleSheet.create({
  cover: { height: 190, backgroundColor: "#E5EAF3" },
  image: { width: "100%", height: "100%", resizeMode: "cover" },
  placeholder: { flex: 1, alignItems: "center", justifyContent: "center" },
  dateBadge: {
    position: "absolute",
    left: 12,
    top: 12,
    width: 52,
    minHeight: 60,
    borderRadius: 8,
    backgroundColor: "#F7F9FC",
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  month: { fontSize: 10, fontWeight: "700", color: "#345BFF" },
  day: { fontSize: 21, fontWeight: "700", color: "#345BFF" },
  heart: { position: "absolute", right: 12, top: 12 },
  body: { padding: 16, gap: 10 },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  sessions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 7,
    backgroundColor: "#F1F5FA",
  },
  sessionText: { color: "#64748B", fontSize: 12, fontWeight: "600" },
  unavailable: {
    color: "#B42318",
    backgroundColor: "#FEF3F2",
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    fontWeight: "600",
    fontSize: 12,
  },
  footer: {
    borderTopWidth: 1,
    borderColor: "#E8EDF5",
    paddingTop: 12,
    marginTop: 4,
    gap: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  info: { flex: 1, minWidth: 0, flexDirection: "row", alignItems: "center", gap: 6 },
  infoText: { color: "#475E80", fontSize: 13, flex: 1, lineHeight: 20 },
});
