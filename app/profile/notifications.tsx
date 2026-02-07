import { router } from 'expo-router';
import { Bell, X } from 'lucide-react-native';
import { useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';

const LIME = '#b4ff39';

export default function NotificationsScreen() {
  const [settings, setSettings] = useState({
    pushNotifications: true,
    emailNotifications: false,
    workoutReminders: true,
    progressUpdates: true,
    promotions: false,
  });

  const toggleSetting = (key: keyof typeof settings) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.closeButton}>
          <X size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.title}>Notificaciones</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content} contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={styles.infoCard}>
          <Bell size={20} color={LIME} />
          <Text style={styles.infoText}>
            Personaliza cómo y cuándo quieres recibir notificaciones
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notificaciones Push</Text>
          <SettingRow
            title="Activar notificaciones push"
            description="Recibe alertas en tu dispositivo"
            value={settings.pushNotifications}
            onToggle={() => toggleSetting('pushNotifications')}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Email</Text>
          <SettingRow
            title="Notificaciones por email"
            description="Recibe actualizaciones en tu correo"
            value={settings.emailNotifications}
            onToggle={() => toggleSetting('emailNotifications')}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recordatorios</Text>
          <SettingRow
            title="Recordatorios de entrenamiento"
            description="Te avisamos cuando es hora de entrenar"
            value={settings.workoutReminders}
            onToggle={() => toggleSetting('workoutReminders')}
          />
          <SettingRow
            title="Actualizaciones de progreso"
            description="Resumen semanal de tu rendimiento"
            value={settings.progressUpdates}
            onToggle={() => toggleSetting('progressUpdates')}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Marketing</Text>
          <SettingRow
            title="Promociones y ofertas"
            description="Recibe ofertas especiales"
            value={settings.promotions}
            onToggle={() => toggleSetting('promotions')}
          />
        </View>
      </ScrollView>
    </View>
  );
}

function SettingRow({ title, description, value, onToggle }: any) {
  return (
    <View style={styles.settingRow}>
      <View style={styles.settingInfo}>
        <Text style={styles.settingTitle}>{title}</Text>
        <Text style={styles.settingDescription}>{description}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ false: '#222', true: 'rgba(180, 255, 57, 0.3)' }}
        thumbColor={value ? LIME : '#666'}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#111',
  },
  closeButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '900',
    color: '#fff',
    fontStyle: 'italic',
    textTransform: 'uppercase',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(180, 255, 57, 0.05)',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(180, 255, 57, 0.1)',
    marginBottom: 32,
  },
  infoText: {
    flex: 1,
    color: '#888',
    fontSize: 13,
    lineHeight: 18,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '900',
    color: '#666',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 16,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#111',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#222',
    marginBottom: 12,
  },
  settingInfo: {
    flex: 1,
    marginRight: 16,
  },
  settingTitle: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 4,
  },
  settingDescription: {
    color: '#666',
    fontSize: 12,
  },
});
