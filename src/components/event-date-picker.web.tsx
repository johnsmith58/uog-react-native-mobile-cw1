import { searchDate } from "@/data/events";

type Props = { value: string; onChange: (value: string) => void };

// Use the browser's calendar control; its value is already in YYYY-MM-DD format.
export default function EventDatePicker({ value, onChange }: Props) {
  return (
    <input
      type="date"
      aria-label="Choose event date"
      value={searchDate(value) || ""}
      onChange={(event) => onChange(event.target.value)}
      onClick={(event) => event.currentTarget.showPicker?.()}
      style={{
        width: "100%",
        boxSizing: "border-box",
        minWidth: 0,
        minHeight: 50,
        padding: 14,
        border: "1px solid #DCE3EF",
        borderRadius: 10,
        backgroundColor: "white",
        color: "#101828",
        fontSize: 15,
        fontFamily: "inherit",
        colorScheme: "light",
        cursor: "pointer",
      }}
    />
  );
}
