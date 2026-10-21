import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

export type Photo = { mime_type: string; data: string };
export type Session = {
  id: number;
  name: string;
  time: string;
  type: string;
  speaker: string;
  room: string;
  description: string;
  deleted_at?: string | null;
};
export type Event = {
  id: number;
  name: string;
  date: string;
  location: string;
  organiser: string;
  type: string;
  status: string;
  description: string;
  contact_email: string;
  contact_phone: string;
  cover_image: Photo | null;
  gallery_images: Photo[];
  sessions: Session[];
  deleted_at?: string | null;
};
export const apiUrl =
  process.env.EXPO_PUBLIC_API_URL || "http://192.168.100.100:8000/retrieve.php";
export const photoUri = (photo: Photo) =>
  `data:${photo.mime_type};base64,${photo.data}`;
// Format the API date for display without shifting it across time zones.
export const dateLabel = (date: string) =>
  new Date(`${date}T12:00:00`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

// Check the PHP response, remove deleted records, and prepare optional fields for the screens.
export function parseEvents(value: unknown): Event[] {
  const response = value as { success?: boolean; events?: Event[] } | null;
  if (
    !response ||
    response.success !== true ||
    !Array.isArray(response.events)
  ) {
    throw new Error("The API must return { success: true, events: [...] }.");
  }

  const events: Event[] = [];
  for (const event of response.events) {
    if (!event || event.deleted_at) continue;
    if (
      !Number.isSafeInteger(event.id) ||
      typeof event.name !== "string" ||
      typeof event.date !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(event.date)
    ) {
      throw new Error("An event has an invalid ID, name, or date.");
    }
    events.push({
      ...event,
      location: event.location || "",
      organiser: event.organiser || "",
      type: event.type || "Event",
      status: event.status || "Upcoming",
      description: event.description || "",
      contact_email: event.contact_email || "",
      contact_phone: event.contact_phone || "",
      gallery_images: Array.isArray(event.gallery_images)
        ? event.gallery_images
        : [],
      sessions: (Array.isArray(event.sessions) ? event.sessions : []).filter(
        (session) => !session.deleted_at,
      ),
    });
  }
  return events.sort((a, b) => a.date.localeCompare(b.date));
}

// Download the PHP response, then convert its JSON into the events used by the app.
export async function getEvents(): Promise<Event[]> {
  const response = await fetch(apiUrl, {
    headers: { Accept: "application/json" },
  });
  if (!response.ok) throw new Error(`Server returned HTTP ${response.status}.`);

  const text = await response.text();
  let data: unknown;
  try {
    data = JSON.parse(text.replace(/^\uFEFF/, "").trim());
  } catch {
    throw new Error(`HTTP ${response.status}: the response is not valid JSON.`);
  }
  return parseEvents(data);
}

// Convert a date typed as DD/MM/YYYY or YYYY-MM-DD into the API date format.
export function searchDate(value: string): string | null {
  if (!value.trim()) return "";
  let date = value.trim();
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(date)) {
    const [day, month, year] = date.split("/");
    date = `${year}-${month}-${day}`;
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const parsed = new Date(`${date}T12:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString().slice(0, 10) === date ? date : null;
}

// Compare calendar dates in the device's local time; today's events remain available.
export function isEventUnavailable(event: Event, today = new Date()): boolean {
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  const status = event.status.trim().toLowerCase();
  return (
    event.date < `${year}-${month}-${day}` ||
    status === "completed" ||
    status === "cancelled"
  );
}

// Apply name/description, exact date, and organiser filters together.
export function filterEvents(
  events: Event[],
  query: string,
  date: string,
  organiser = "",
) {
  const search = query.trim().toLowerCase();
  const organiserSearch = organiser.trim().toLowerCase();
  return events.filter((event) => {
    const matchesText =
      event.name.toLowerCase().includes(search) ||
      event.description.toLowerCase().includes(search);
    const matchesDate = !date || event.date === date;
    const matchesOrganiser = event.organiser
      .toLowerCase()
      .includes(organiserSearch);
    return matchesText && matchesDate && matchesOrganiser;
  });
}
const Context = createContext<null | {
  events: Event[];
  favourites: number[];
  loading: boolean;
  ready: boolean;
  error: string;
  storageError: string;
  refresh: () => Promise<void>;
  toggle: (id: number) => Promise<void>;
}>(null);
// Share downloaded events and locally saved favourites between all screens.
export function EventsProvider({ children }: { children: ReactNode }) {
  const [events, setEvents] = useState<Event[]>([]);
  const [favourites, setFavourites] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [storageError, setStorageError] = useState("");
  const busy = useRef(false);
  const saving = useRef(false);
  // Load events and always stop the loading indicator, including when the request fails.
  const refresh = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setLoading(true);
    setError("");
    try {
      const result = await getEvents();
      setEvents(result);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      setError(`${message}\nAPI: ${apiUrl}`);
      console.warn("Could not load events:", message);
    } finally {
      busy.current = false;
      setLoading(false);
    }
  }, []);
  // Restore saved favourite IDs when the app opens, then request the event list.
  useEffect(() => {
    AsyncStorage.getItem("event-manager:favourites")
      .then((raw) => {
        const ids: unknown = raw ? JSON.parse(raw) : [];
        if (!Array.isArray(ids) || !ids.every(Number.isSafeInteger))
          throw new Error("Invalid favourites");
        setFavourites(ids);
      })
      .catch(() =>
        setStorageError(
          "Saved favourites could not be loaded. Please restart the app to retry.",
        ),
      )
      .finally(() => setReady(true));
    void Promise.resolve().then(refresh);
  }, [refresh]);
  // Save the new favourite list before updating the screen, so failed saves are not shown as successful.
  const toggle = async (id: number) => {
    if (!ready || saving.current || storageError) return;
    saving.current = true;
    const next = favourites.includes(id)
      ? favourites.filter((value) => value !== id)
      : [...favourites, id];
    try {
      await AsyncStorage.setItem(
        "event-manager:favourites",
        JSON.stringify(next),
      );
      setFavourites(next);
    } catch {
      setStorageError(
        "Unable to save favourites. Please restart the app to retry.",
      );
    } finally {
      saving.current = false;
    }
  };
  return (
    <Context.Provider
      value={{
        events,
        favourites,
        loading,
        ready,
        error,
        storageError,
        refresh,
        toggle,
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useEvents() {
  const value = useContext(Context);
  if (!value) throw new Error("Missing EventsProvider");
  return value;
}
