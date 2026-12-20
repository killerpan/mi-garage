import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { Barlow_500Medium } from '@expo-google-fonts/barlow/500Medium';
import { Barlow_700Bold } from '@expo-google-fonts/barlow/700Bold';
import { RacingSansOne_400Regular } from '@expo-google-fonts/racing-sans-one/400Regular';
import { C, F } from '../components/ui';

export default function RootLayout() {
  const [loaded, error] = useFonts({ RacingSansOne_400Regular, Barlow_500Medium, Barlow_700Bold });
  if (!loaded && !error) return null;

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: C.navy },
          headerTintColor: '#fff',
          headerTitleStyle: { fontFamily: F.display, fontSize: 22 },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: C.bg },
        }}
      >
        <Stack.Screen name="index" options={{ title: 'Mi Garage', headerShown: false }} />
        <Stack.Screen name="scan" options={{ headerShown: false }} />
        <Stack.Screen name="result" options={{ title: '¿Lo tengo?' }} />
        <Stack.Screen name="add" options={{ title: 'Agregar auto' }} />
        <Stack.Screen name="collection" options={{ title: 'Mi colección' }} />
      </Stack>
    </>
  );
}
