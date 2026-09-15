import { Stack, Tabs } from 'expo-router';

export default function RootLayout() {
  return (
    <Tabs>
      <Tabs.Screen name="index" options={{title: 'Index'}} />
      <Tabs.Screen name="notes" options={{title: 'Notes'}} />
      <Tabs.Screen name="settings" options={{title: 'Settings'}} />
    </Tabs>
  );
}
