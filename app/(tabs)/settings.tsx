import {
    ChevronRight as ChevronRightIcon,
    Flame as FlameIcon,
    Layers as LayersIcon,
    Settings as SettingsIconComponent,
    Shield as ShieldIcon
} from 'lucide-react-native';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

// Type workarounds for Lucide icons in React 19
const ChevronRight = ChevronRightIcon as any;
const Flame = FlameIcon as any;
const Layers = LayersIcon as any;
const SettingsIcon = SettingsIconComponent as any;
const Shield = ShieldIcon as any;

const LIME = '#b4ff39';

export default function AdminSettingsScreen() {
  const [activeTab, setActiveTab] = useState('levels');
  const [loading, setLoading] = useState(false);

  // En la web esto muestra sub-componentes. Aquí haremos una navegación de lista simple por ahora.
  const settingOptions = [
    { id: 'levels', label: 'Gestión de Niveles', icon: <Layers size={20} color="#888" /> },
    { id: 'roles', label: 'Roles de Sistema', icon: <Shield size={20} color="#888" /> },
    { id: 'subscriptions', label: 'Planes de Suscripción', icon: <Flame size={20} color="#888" /> },
  ];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.iconContainer}>
          <SettingsIcon color={LIME} size={32} />
        </View>
        <Text style={styles.title}>Panel de <Text style={{ color: LIME }}>Ajustes</Text></Text>
        <Text style={styles.subtitle}>Configuración Global del Sistema</Text>
      </View>

      <View style={styles.section}>
        {settingOptions.map((option) => (
          <TouchableOpacity 
            key={option.id} 
            style={styles.menuItem}
            onPress={() => {}} // Placeholder para sub-pantallas
          >
            <View style={styles.menuItemLeft}>
              <View style={styles.menuIconWrapper}>
                {option.icon}
              </View>
              <Text style={styles.menuItemText}>{option.label}</Text>
            </View>
            <ChevronRight size={20} color="#444" />
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>ESTADO DEL SERVIDOR</Text>
        <View style={styles.row}>
          <View style={styles.statusDot} />
          <Text style={styles.statusText}>Sincronizado con Supabase Cloud</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 40,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: '#111',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#222',
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '900',
    color: '#fff',
    fontStyle: 'italic',
    textTransform: 'uppercase',
  },
  subtitle: {
    fontSize: 10,
    fontWeight: '800',
    color: '#666',
    textTransform: 'uppercase',
    letterSpacing: 2,
    marginTop: 4,
  },
  section: {
    gap: 12,
    marginBottom: 30,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#0a0a0a',
    padding: 18,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#111',
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  menuIconWrapper: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#111',
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuItemText: {
    color: '#eee',
    fontSize: 14,
    fontWeight: '700',
  },
  infoCard: {
    backgroundColor: '#111',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: '#222',
  },
  infoTitle: {
    fontSize: 10,
    fontWeight: '900',
    color: '#444',
    letterSpacing: 1,
    marginBottom: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: LIME,
  },
  statusText: {
    color: '#888',
    fontSize: 12,
    fontWeight: '600',
  },
});
