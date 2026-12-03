import { Caveat_400Regular } from "@expo-google-fonts/caveat";
import {
  DMSans_400Regular,
  DMSans_500Medium,
  DMSans_600SemiBold,
  DMSans_700Bold,
} from "@expo-google-fonts/dm-sans";
import { Fraunces_600SemiBold } from "@expo-google-fonts/fraunces";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { AccountProvider } from "@/state/AccountContext";
import { CollectionsProvider } from "@/state/CollectionsContext";
import { ComposeProvider } from "@/state/ComposeContext";
import { FriendsProvider } from "@/state/FriendsContext";
import { LettersProvider } from "@/state/LettersContext";
import { colors } from "@/theme/tokens";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Fraunces_600SemiBold,
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_600SemiBold,
    DMSans_700Bold,
    Caveat_400Regular,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) SplashScreen.hideAsync();
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <SafeAreaProvider>
      <AccountProvider>
        <FriendsProvider>
          <LettersProvider>
            <CollectionsProvider>
              <ComposeProvider>
                <Stack
                  screenOptions={{
                    headerShown: false,
                    contentStyle: { backgroundColor: colors.bgCanvas },
                  }}
                >
                  <Stack.Screen name="index" options={{ animation: "fade" }} />
                  <Stack.Screen name="(tabs)" options={{ animation: "fade" }} />
                  <Stack.Screen name="letter/[id]/index" options={{ animation: "slide_from_bottom" }} />
                  <Stack.Screen name="letter/[id]/listen" options={{ animation: "fade", gestureEnabled: false }} />
                  {/* A collection a friend sent you, opened from a received letter’s "Part of …" tag. */}
                  <Stack.Screen name="received/[id]" />

                  {/* Moderate task: send an open when to a friend. */}
                  {/* No swipe-back on New message, so leaving always goes through "Leave this letter?". */}
                  <Stack.Screen name="compose/index" options={{ animation: "slide_from_bottom", gestureEnabled: false }} />
                  <Stack.Screen name="compose/edit" options={{ gestureEnabled: false }} />
                  <Stack.Screen name="compose/date" />
                  <Stack.Screen name="compose/mood" />
                  <Stack.Screen name="compose/text" />
                  <Stack.Screen name="compose/text-review" />
                  <Stack.Screen name="compose/voice" options={{ gestureEnabled: false }} />
                  <Stack.Screen name="compose/voice-review" />
                  <Stack.Screen name="compose/transcript" />
                  <Stack.Screen name="compose/photo" />
                  <Stack.Screen name="compose/photo-review" />
                  <Stack.Screen name="sealed/[id]" options={{ animation: "fade", gestureEnabled: false }} />
                  <Stack.Screen name="sent/[id]" />

                  {/* Complex task: build and send a collection. Also opened from a friend’s profile. */}
                  <Stack.Screen name="collections/new" />
                  <Stack.Screen name="collections/[id]/index" />
                  {/* No swipe-back on Add message, so leaving always goes through "Discard this message?". */}
                  <Stack.Screen name="collections/[id]/add" options={{ gestureEnabled: false }} />
                  <Stack.Screen name="collections/[id]/edit" />
                  <Stack.Screen name="collections/[id]/message/[messageId]" />
                  <Stack.Screen name="collections/[id]/move" />
                  <Stack.Screen name="collections/[id]/sent" options={{ animation: "fade", gestureEnabled: false }} />
                  {/* Settings flow: after signing out. */}
                  <Stack.Screen name="signed-out" options={{ animation: "fade", gestureEnabled: false }} />
                </Stack>
              </ComposeProvider>
            </CollectionsProvider>
          </LettersProvider>
        </FriendsProvider>
      </AccountProvider>
    </SafeAreaProvider>
  );
}
