import { useState } from "react";
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { photoUri, type Photo } from "@/data/events";
import { s } from "./event-ui";

// Open a gallery thumbnail at full size and let the user move between event photos.
export default function EventGallery({ photos }: { photos: Photo[] }) {
  const [selected, setSelected] = useState<number | null>(null);
  const [imageError, setImageError] = useState(false);
  const photo = selected === null ? null : photos[selected];

  // Reset any image error when opening another photo, or when closing the viewer.
  function showPhoto(index: number | null) {
    setImageError(false);
    setSelected(index);
  }

  if (!photos.length) return null;
  return (
    <>
      <Text style={s.heading}>Event gallery</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 12 }}
      >
        {photos.map((image, index) => (
          <Pressable
            key={index}
            accessibilityRole="button"
            accessibilityLabel={`Open event photo ${index + 1}`}
            onPress={() => showPhoto(index)}
          >
            <Image source={{ uri: photoUri(image) }} style={styles.thumbnail} />
          </Pressable>
        ))}
      </ScrollView>
      <Modal
        visible={!!photo}
        animationType="fade"
        onRequestClose={() => showPhoto(null)}
      >
        <SafeAreaView style={styles.viewer}>
          <View style={styles.toolbar}>
            <Text style={styles.text} accessibilityLiveRegion="polite">
              Photo {(selected ?? 0) + 1} of {photos.length}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close photo viewer"
              onPress={() => showPhoto(null)}
              style={styles.control}
            >
              <Text style={styles.text}>Close ✕</Text>
            </Pressable>
          </View>
          <View style={styles.imageArea}>
            {photo && !imageError && (
              <Image
                source={{ uri: photoUri(photo) }}
                resizeMode="contain"
                style={styles.fullImage}
                accessibilityLabel={`Event photo ${(selected ?? 0) + 1}`}
                onError={() => setImageError(true)}
              />
            )}
            {imageError && (
              <Text style={styles.text}>
                This photo could not be displayed.
              </Text>
            )}
          </View>
          <View style={styles.toolbar}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Previous photo"
              disabled={selected === null || selected === 0}
              onPress={() => showPhoto((selected ?? 0) - 1)}
              style={[
                styles.control,
                (selected === null || selected === 0) && styles.disabled,
              ]}
            >
              <Text style={styles.text}>‹ Previous</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Next photo"
              disabled={selected === null || selected >= photos.length - 1}
              onPress={() => showPhoto((selected ?? 0) + 1)}
              style={[
                styles.control,
                (selected === null || selected >= photos.length - 1) &&
                  styles.disabled,
              ]}
            >
              <Text style={styles.text}>Next ›</Text>
            </Pressable>
          </View>
        </SafeAreaView>
      </Modal>
    </>
  );
}
const styles = StyleSheet.create({
  thumbnail: { width: 240, height: 160, borderRadius: 12 },
  viewer: { flex: 1, backgroundColor: "#101828" },
  toolbar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 12,
    gap: 12,
  },
  text: { color: "white", fontSize: 15 },
  control: {
    minHeight: 48,
    minWidth: 80,
    paddingHorizontal: 14,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 8,
    backgroundColor: "#263247",
  },
  disabled: { opacity: 0.35 },
  imageArea: { flex: 1, justifyContent: "center", alignItems: "center" },
  fullImage: { width: "100%", height: "100%" },
});
