import {
  View,
  Text,
  StyleSheet,
  FlatList,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context'; 
import ToolCard from '../components/ToolCard';

const tools = [
  {
    id: '1',
    title: 'Generador QR',
    description: 'Convierte cualquier URL en un código QR.',
    href: '/tools/qr-generator',
    icon: 'qrcode-scan',
  },
  {
    id: '2',
    title: 'Lista de Tareas',
    description: 'Agrega tareas y acciones que debes realizar util para vida diaris.',
    href: '/tools/task-list',
    icon: 'clipboard-check-outline',
  },
  {
    id: '3',
    title: 'Otra Herramienta',
    description: 'Aún en construcción.',
    href: '/index',
    icon: 'cogs',
  },
  {
    id: '4',
    title: 'Herramienta 4',
    description: 'Aún en construcción.',
    href: '/index',
    icon: 'code-json',
  },
  {
    id: '5',
    title: 'Herramienta 5',
    description: 'Aún en construcción.',
    href: '/index',
    icon: 'palette',
  },
  {
    id: '6',
    title: 'Herramienta 6',
    description: 'Aún en construcción.',
    href: '/index',
    icon: 'compass-outline',
  },
];

export default function HomeScreen() {
  const { width } = useWindowDimensions();
  const MOBILE_BREAKPOINT = 768;
  const DESKTOP_BREAKPOINT = 1024;
  const numColumns =
    width < MOBILE_BREAKPOINT ? 1 : width < DESKTOP_BREAKPOINT ? 2 : 3;

  // Estilo dinámico para el wrapper de cada tarjeta
  const cardWrapperStyle = {
    flex: 1,
    // usar valores numéricos (pixeles) para cumplir los tipos de ViewStyle
    minWidth:
      numColumns === 1 ? width : numColumns === 2 ? width * 0.45 : width * 0.3,
    maxWidth:
      numColumns === 1 ? width : numColumns === 2 ? width * 0.5 : width * 0.3333,
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.headerTitle}>Herramientas del Desarrollador</Text>
        <Text style={styles.subHeader}>
          Una colección de utilidades para tu día a día.
        </Text>

        <FlatList
          data={tools}
          keyExtractor={(item) => item.id}
          numColumns={numColumns}
          key={numColumns}
          renderItem={({ item }) => (
            <View
              style={[
              cardWrapperStyle,
              {
                margin: 10,
                backgroundColor: '#fff',
                borderRadius: 8,
                padding: 20,
                // Android
                elevation: 4,
                // iOS
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.12,
                shadowRadius: 6,
                // Web (react-native-web) — puede no estar en los tipos de RN, pero funciona en runtime
                // @ts-ignore
                boxShadow: '0 4px 10px rgba(0,0,0,0.08)',
              },
              ]}
            >
              <ToolCard
              title={item.title}
              description={item.description}
              href={item.href}
              icon={item.icon}
              />
            </View>
          )}
          contentContainerStyle={styles.listContainer}
          columnWrapperStyle={numColumns > 1 ? styles.columnWrapper : undefined}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  container: {
    flex: 1,
    paddingHorizontal: 12,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1a1a1a',
    paddingTop: 24,
    paddingHorizontal: 12,
  },
  subHeader: {
    fontSize: 16,
    color: '#666',
    paddingHorizontal: 12,
    marginBottom: 16,
  },
  listContainer: {
    paddingBottom: 24,
  },
  columnWrapper: {
    justifyContent: 'flex-start',
  },
});