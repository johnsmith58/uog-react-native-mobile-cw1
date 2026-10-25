import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import { SymbolView } from "expo-symbols";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  filterEvents,
  searchDate,
  isEventUnavailable,
  useEvents,
} from "@/data/events";
import { s } from "./event-ui";
import EventCard from "./event-card";
import EventDatePicker from "./event-date-picker";
// Display API events with name/date filters, pull-to-refresh, and favourite controls.
export default function EventList({
  savedOnly = false,
}: {
  savedOnly?: boolean;
}) {
  const { events, favourites, loading, error, storageError, refresh } =
    useEvents();
  const [showingFavourites, setShowingFavourites] = useState(savedOnly);
  const [query, setQuery] = useState("");
  const [date, setDate] = useState("");
  const [organiser, setOrganiser] = useState("");
  const [advanced, setAdvanced] = useState(false);
  const selectedDate = searchDate(date);
  const invalidDate = selectedDate === null;
  const availableEvents = useMemo(
    () =>
      showingFavourites
        ? events.filter((event) => favourites.includes(event.id))
        : events,
    [events, favourites, showingFavourites],
  );
  const filtered = useMemo(
    () =>
      invalidDate
        ? []
        : filterEvents(availableEvents, query, selectedDate || "", organiser),
    [availableEvents, query, selectedDate, organiser, invalidDate],
  );
  const sessionCount = availableEvents.reduce(
    (total, event) => total + event.sessions.length,
    0,
  );
  const upcomingCount = availableEvents.filter(
    (event) => !isEventUnavailable(event),
  ).length;
  const hasFilters = !!query || !!date || !!organiser;

  // Clear every search field so the full event list is shown again.
  function clearFilters() {
    setQuery("");
    setDate("");
    setOrganiser("");
  }
  return (
    <SafeAreaView
      style={s.page}
      edges={
        savedOnly
          ? ["bottom", "left", "right"]
          : ["top", "bottom", "left", "right"]
      }
    >
      <FlatList
        data={invalidDate ? [] : filtered}
        keyExtractor={(event) => String(event.id)}
        contentContainerStyle={s.content}
        refreshing={loading}
        onRefresh={() => void refresh()}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View style={{ gap: 16 }}>
            <Text style={s.title}>Event Manager</Text>
            <View style={s.tabs} accessibilityRole="tablist">
              <Pressable
                accessibilityRole="tab"
                accessibilityState={{ selected: !showingFavourites }}
                onPress={() => setShowingFavourites(false)}
                style={[s.tab, !showingFavourites && s.activeTab]}
              >
                <Text style={s.tabText}>All events</Text>
              </Pressable>
              <Pressable
                accessibilityRole="tab"
                accessibilityState={{ selected: showingFavourites }}
                onPress={() => setShowingFavourites(true)}
                style={[s.tab, showingFavourites && s.activeTab]}
              >
                <SymbolView
                  name={{
                    ios: showingFavourites ? "heart.fill" : "heart",
                    android: showingFavourites ? "favorite" : "favorite_border",
                    web: showingFavourites ? "favorite" : "favorite_border",
                  }}
                  tintColor="#101828"
                  size={18}
                />
                <Text style={s.tabText}>
                  Favourites (
                  {
                    events.filter((event) => favourites.includes(event.id))
                      .length
                  }
                  )
                </Text>
              </Pressable>
            </View>
            <Text style={s.text} accessibilityLiveRegion="polite">
              {availableEvents.length} Events · {sessionCount} Sessions ·{" "}
              {upcomingCount} Upcoming
            </Text>
            <View style={s.searchRow}>
              <View style={s.searchBox}>
                <SymbolView
                  name={{
                    ios: "magnifyingglass",
                    android: "search",
                    web: "search",
                  }}
                  tintColor="#8295B5"
                  size={20}
                />
                <TextInput
                  accessibilityLabel="Search name or description"
                  style={s.searchInput}
                  placeholder="Search name or description"
                  placeholderTextColor="#9399A3"
                  value={query}
                  onChangeText={setQuery}
                  clearButtonMode="while-editing"
                />
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Toggle advanced search"
                accessibilityState={{ expanded: advanced }}
                onPress={() => setAdvanced(!advanced)}
                style={[s.filterButton, advanced && s.filterButtonOpen]}
              >
                <SymbolView
                  name={{
                    ios: "slider.horizontal.3",
                    android: "tune",
                    web: "tune",
                  }}
                  tintColor="white"
                  size={23}
                />
                {(!!date || !!organiser) && <View style={s.filterDot} />}
              </Pressable>
            </View>
            {advanced && (
              <View style={{ gap: 12 }}>
                <EventDatePicker value={date} onChange={setDate} />
                <TextInput
                  accessibilityLabel="Search organiser"
                  style={s.input}
                  placeholder="Search organiser"
                  placeholderTextColor="#9399A3"
                  value={organiser}
                  onChangeText={setOrganiser}
                  clearButtonMode="while-editing"
                />
              </View>
            )}
            {invalidDate && (
              <Text style={{ color: "#C90040" }}>
                Enter a valid date using DD/MM/YYYY or YYYY-MM-DD.
              </Text>
            )}
            {(advanced || hasFilters) && (
              <Pressable
                accessibilityRole="button"
                onPress={clearFilters}
                style={s.clearFilters}
              >
                <Text style={{ color: "#345BFF", fontWeight: "600" }}>
                  Clear filters
                </Text>
              </Pressable>
            )}
            {!!error && (
              <View style={s.notice}>
                <Text style={s.text}>{error}</Text>
                <Pressable
                  style={s.button}
                  onPress={() => void refresh()}
                  accessibilityRole="button"
                >
                  <Text style={s.buttonText}>Retry connection</Text>
                </Pressable>
              </View>
            )}
            {!!storageError && <Text style={s.notice}>{storageError}</Text>}
            <Text style={s.heading}>
              {showingFavourites ? "Favourite events" : "Available events"}
            </Text>
            <Text style={s.text}>
              {filtered.length} {filtered.length === 1 ? "event" : "events"}{" "}
              found
            </Text>
          </View>
        }
        ListEmptyComponent={
          <View style={{ paddingVertical: 40, gap: 12 }}>
            {loading ? (
              <ActivityIndicator color="#345BFF" />
            ) : (
              <>
                <Text style={s.heading}>
                  {error
                    ? "Events could not be loaded"
                    : showingFavourites && !hasFilters
                      ? "No favourite events yet"
                      : "No events found"}
                </Text>
                <Text style={s.text}>
                  {showingFavourites
                    ? "Tap the heart on an event to save it here."
                    : "Try another search or pull down to refresh events uploaded by the organiser."}
                </Text>
              </>
            )}
          </View>
        }
        renderItem={({ item }) => <EventCard event={item} />}
      />
    </SafeAreaView>
  );
}
