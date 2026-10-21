import { useLocalSearchParams, router } from "expo-router";
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import EventGallery from "@/components/event-gallery";
import { Badges, Favourite, s } from "@/components/event-ui";
import {
  dateLabel,
  isEventUnavailable,
  photoUri,
  useEvents,
} from "@/data/events";
// Find the selected event and display its information, photos, and session schedule.
export default function EventDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { events, loading, error, storageError, refresh } = useEvents();
  const event = events.find((item) => String(item.id) === id);
  if (!event)
    return (
      <View style={[s.page, s.content]}>
        {loading ? (
          <ActivityIndicator color="#345BFF" />
        ) : (
          <>
            <Text style={s.heading}>
              {error ? "Unable to load event" : "Event unavailable"}
            </Text>
            <Text style={s.text}>
              {error || "This event may have been removed by the organiser."}
            </Text>
            <Pressable style={s.button} onPress={() => void refresh()}>
              <Text style={s.buttonText}>Retry</Text>
            </Pressable>
            <Pressable style={s.button} onPress={() => router.replace("/")}>
              <Text style={s.buttonText}>Browse events</Text>
            </Pressable>
          </>
        )}
      </View>
    );
  return (
    <SafeAreaView style={s.page} edges={["bottom", "left", "right"]}>
      <ScrollView contentContainerStyle={s.content}>
        {event.cover_image && (
          <Image
            source={{ uri: photoUri(event.cover_image) }}
            accessibilityLabel={`${event.name} cover`}
            style={{ width: "100%", height: 200, borderRadius: 12 }}
          />
        )}
        <View style={[s.row, { justifyContent: "space-between" }]}>
          <Badges event={event} />
          <Favourite id={event.id} />
        </View>
        {!!storageError && <Text style={s.notice}>{storageError}</Text>}
        <Text style={s.title}>{event.name}</Text>
        {isEventUnavailable(event) && (
          <Text style={{ color: "#B42318", fontWeight: "600" }}>
            Not available
          </Text>
        )}
        <Text style={s.text}>Date · {dateLabel(event.date)}</Text>
        <Text style={s.text}>Location · {event.location}</Text>
        <Text style={s.heading}>About event</Text>
        <View style={[s.card, { padding: 16, gap: 12 }]}>
          <Text style={s.text}>
            {event.description || "No description provided."}
          </Text>
          <Text style={s.text}>Organiser · {event.organiser}</Text>
          {!!event.contact_email && (
            <Text selectable style={s.text}>
              Email · {event.contact_email}
            </Text>
          )}
          {!!event.contact_phone && (
            <Text selectable style={s.text}>
              Phone · {event.contact_phone}
            </Text>
          )}
        </View>
        <EventGallery key={event.id} photos={event.gallery_images} />
        <Text style={s.heading}>Sessions ({event.sessions.length})</Text>
        {!event.sessions.length && (
          <Text style={s.text}>No sessions announced yet.</Text>
        )}
        {[...event.sessions]
          .sort((a, b) => a.time.localeCompare(b.time))
          .map((session) => (
            <View key={session.id} style={[s.card, { padding: 16, gap: 8 }]}>
              <Text style={{ color: "#345BFF", fontWeight: "700" }}>
                {session.time} · {session.type}
              </Text>
              <Text style={s.heading}>{session.name}</Text>
              {!!session.speaker && (
                <Text style={s.text}>Speaker · {session.speaker}</Text>
              )}
              {!!session.room && (
                <Text style={s.text}>Room · {session.room}</Text>
              )}
              {!!session.description && (
                <Text style={s.text}>{session.description}</Text>
              )}
            </View>
          ))}
      </ScrollView>
    </SafeAreaView>
  );
}
