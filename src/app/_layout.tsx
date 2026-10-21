import { Stack } from "expo-router";
import { EventsProvider } from "@/data/events";
// Keep event data available while navigating between the list, favourites, and details.
export default function RootLayout() {
  return (
    <EventsProvider>
      <Stack
        screenOptions={{
          headerTintColor: "#101828",
          headerStyle: { backgroundColor: "#FFFFFF" },
          contentStyle: { backgroundColor: "#F7F9FC" },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="event/[id]" options={{ title: "Event details" }} />
        <Stack.Screen name="explore" options={{ title: "Favourites" }} />
      </Stack>
    </EventsProvider>
  );
}
