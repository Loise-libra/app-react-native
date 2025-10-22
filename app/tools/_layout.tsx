import { Stack } from 'expo-router';

export default function ToolsLayout() {
  return (
    <Stack>
      <Stack.Screen 
        name="qr-generator" 
        options={{ 
          title: 'Generador QR',
          headerTitleAlign: 'center', 
        }} 
      />
    </Stack>
  );
}