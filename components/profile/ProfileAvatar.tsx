import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";

type ProfileAvatarProps = {
  displayName: string;
  size?: "md" | "lg";
  showEditBadge?: boolean;
};

/** Avatar circular con iniciales — placeholder sin foto por ahora. */
export function ProfileAvatar({
  displayName,
  size = "lg",
  showEditBadge,
}: ProfileAvatarProps) {
  const dimension = size === "lg" ? 96 : 72;
  const fontSize = size === "lg" ? 32 : 24;

  return (
    <View className="relative items-center justify-center">
      <View
        className="items-center justify-center rounded-full border-2 border-dashed border-sand bg-cream"
        style={{ width: dimension, height: dimension }}
      >
        <Text className="font-semibold text-camel" style={{ fontSize }}>
          {displayName.charAt(0).toUpperCase()}
        </Text>
      </View>
      {showEditBadge ? (
        <View className="absolute -bottom-1 -right-1 h-8 w-8 items-center justify-center rounded-full bg-camel">
          <Ionicons name="pencil" size={14} color="#FFFFFF" />
        </View>
      ) : null}
    </View>
  );
}
