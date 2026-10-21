import { useState } from "react";
import { Platform, Pressable, Text, View } from "react-native";
import { DateTimePicker } from "@expo/ui/community/datetime-picker";
import { SymbolView } from "expo-symbols";
import { searchDate } from "@/data/events";
import { s } from "./event-ui";

type Props = { value: string; onChange: (value: string) => void };

// Open the system calendar and save the selected local day as an API date.
export default function EventDatePicker({ value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const selectedDate = searchDate(value);
  const date = selectedDate ? new Date(`${selectedDate}T12:00:00`) : new Date();

  // Use local date parts so choosing a day never changes it across time zones.
  function selectDate(selected: Date) {
    const year = selected.getFullYear();
    const month = String(selected.getMonth() + 1).padStart(2, "0");
    const day = String(selected.getDate()).padStart(2, "0");
    onChange(`${year}-${month}-${day}`);
    if (Platform.OS === "android") setOpen(false);
  }

  return (
    <View style={{ gap: 8 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Choose event date"
        onPress={() => setOpen(!open)}
        style={[
          s.input,
          {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          },
        ]}
      >
        <Text
          style={{ color: selectedDate ? "#101828" : "#9399A3", fontSize: 15 }}
        >
          {selectedDate
            ? date.toLocaleDateString("en-GB")
            : "Choose event date"}
        </Text>
        <SymbolView
          name={{
            ios: "calendar",
            android: "calendar_month",
            web: "calendar_month",
          }}
          tintColor="#8295B5"
          size={22}
        />
      </Pressable>
      {open && (
        <DateTimePicker
          value={date}
          mode="date"
          presentation="dialog"
          display={Platform.OS === "ios" ? "inline" : "default"}
          accentColor="#345BFF"
          onValueChange={(_event, selected) => selectDate(selected)}
          onDismiss={() => setOpen(false)}
        />
      )}
      {open && Platform.OS === "ios" && (
        <Pressable
          accessibilityRole="button"
          style={s.clearFilters}
          onPress={() => setOpen(false)}
        >
          <Text style={{ color: "#345BFF" }}>Done</Text>
        </Pressable>
      )}
    </View>
  );
}
