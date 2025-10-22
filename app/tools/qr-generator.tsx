import React, { useState } from 'react';
import {
  View,
  TextInput,
  Button,
  StyleSheet,
  Keyboard,
  Platform, // <--- 1. IMPORTA PLATFORM
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import QRCode from 'react-native-qrcode-svg';

export default function QRGeneratorScreen() {
  const [url, setUrl] = useState('');
  const [qrValue, setQrValue] = useState('');

  const generateQR = () => {
    if (url) {
      setQrValue(url);
      Keyboard.dismiss();
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.screenContainer}>
        <TextInput
          style={styles.input}
          placeholder="Pega tu URL aquí (ej. https://google.com)"
          value={url}
          onChangeText={setUrl}
          autoCapitalize="none"
          keyboardType="url"
          clearButtonMode="while-editing"
        />

        <Button title="Generar Código QR" onPress={generateQR} />

        <View style={styles.qrWrapper}>
          {qrValue ? (
            <View style={styles.qrContainer}>
              <QRCode
                value={qrValue}
                size={250}
                color="black"
                backgroundColor="white"
              />
            </View>
          ) : null}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  screenContainer: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 40,
    paddingHorizontal: 20,
  },
  input: {
    width: '100%',
    maxWidth: 500,
    height: 50,
    backgroundColor: 'white',
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    marginBottom: 20,
  },
  qrWrapper: {
    width: 270,
    height: 270,
    marginTop: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  // --- 2. ¡AQUÍ ESTÁ LA CORRECCIÓN DE SOMBRA! ---
  qrContainer: {
    padding: 10,
    backgroundColor: 'white',
    borderRadius: 8,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
      },
      android: {
        elevation: 5,
      },
      web: {
        boxShadow: '0 2px 5px rgba(0, 0, 0, 0.25)',
      },
    }),
  },
});