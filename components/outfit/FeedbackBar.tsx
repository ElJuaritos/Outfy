import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";

type FeedbackBarProps = {
  liked: boolean | null;
  disabled?: boolean;
  onLike: () => void;
  onDislike: () => void;
};

/** Botones like / dislike para feedback del outfit. */
export function FeedbackBar({
  liked,
  disabled,
  onLike,
  onDislike,
}: FeedbackBarProps) {
  return (
    <View className="flex-row gap-3">
      <Pressable
        onPress={onLike}
        disabled={disabled}
        className={`flex-1 flex-row items-center justify-center gap-2 rounded-xl border py-3 ${
          liked === true ? "border-camel bg-cream" : "border-sand bg-white"
        }`}
      >
        <Ionicons
          name={liked === true ? "heart" : "heart-outline"}
          size={22}
          color="#B8794A"
        />
        <Text className="font-medium text-camel">Me gusta</Text>
      </Pressable>

      <Pressable
        onPress={onDislike}
        disabled={disabled}
        className={`flex-1 flex-row items-center justify-center gap-2 rounded-xl border py-3 ${
          liked === false ? "border-taupe bg-sand" : "border-sand bg-white"
        }`}
      >
        <Ionicons
          name={liked === false ? "thumbs-down" : "thumbs-down-outline"}
          size={22}
          color="#A08D82"
        />
        <Text className="font-medium text-taupe">No me gusta</Text>
      </Pressable>
    </View>
  );
}
