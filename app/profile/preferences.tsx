import { router } from 'expo-router';
import { Globe, Moon, Sun, X } from 'lucide-react-native';
import { useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';

import { useTheme } from '../../context/ThemeContext';

const LIME = '#b4ff39';

export default function PreferencesScreen() {
  const { isDark, toggleTheme, theme } = useTheme();
  
  const [settings, setSettings] = useState({
    language: 'es',
    units: 'metric',
    autoPlay: true,
  });

  const toggleSetting = (key: keyof typeof settings) => {
    if (typeof settings[key] === 'boolean') {
      setSettings(prev => ({ ...prev, [key]: !prev[key] }));
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={[styles.header, { borderBottomColor: theme.colors.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.closeButton}>
          <X size={24} color={theme.colors.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: theme.colors.text }]}>Preferencias</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content} contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary }]}>Apariencia</Text>
          <SettingRow
            theme={theme}
            icon={isDark ? <Moon size={20} color={theme.colors.icon} /> : <Sun size={20} color={theme.colors.icon} />}
            title="Modo oscuro"
            description={isDark ? "Interfaz oscura activa" : "Interfaz clara activa"}
            value={isDark}
            onToggle={toggleTheme}
          />
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary }]}>Idioma</Text>
          <TouchableOpacity style={[styles.optionRow, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
            <View style={styles.optionLeft}>
              <Globe size={20} color={theme.colors.icon} />
              <View>
                <Text style={[styles.optionTitle, { color: theme.colors.text }]}>Idioma de la app</Text>
                <Text style={styles.optionValue}>Español</Text>
              </View>
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary }]}>Unidades</Text>
          <View style={[styles.segmentedControl, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
            <TouchableOpacity 
              style={[styles.segment, settings.units === 'metric' && styles.segmentActive]}
              onPress={() => setSettings(prev => ({ ...prev, units: 'metric' }))}
            >
              <Text style={[styles.segmentText, settings.units === 'metric' ? styles.segmentTextActive : { color: theme.colors.textSecondary }]}>
                Métrico (kg)
              </Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.segment, settings.units === 'imperial' && styles.segmentActive]}
              onPress={() => setSettings(prev => ({ ...prev, units: 'imperial' }))}
            >
              <Text style={[styles.segmentText, settings.units === 'imperial' ? styles.segmentTextActive : { color: theme.colors.textSecondary }]}>
                Imperial (lb)
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary }]}>Reproducción</Text>
          <SettingRow
            theme={theme}
            title="Reproducción automática"
            description="Reproducir videos automáticamente"
            value={settings.autoPlay}
            onToggle={() => toggleSetting('autoPlay')}
          />
        </View>
      </ScrollView>
    </View>
  );
}

function SettingRow({ icon, title, description, value, onToggle, theme }: any) {
  return (
    <View style={[styles.settingRow, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
      <View style={styles.settingInfo}>
        {icon && <View style={[styles.iconContainer, { backgroundColor: theme.colors.iconBg }]}>{icon}</View>}
        <View style={{ flex: 1 }}>
          <Text style={[styles.settingTitle, { color: theme.colors.text }]}>{title}</Text>
          <Text style={[styles.settingDescription, { color: theme.colors.textSecondary }]}>{description}</Text>
        </View>
      </View>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ false: theme.colors.border, true: 'rgba(180, 255, 57, 0.3)' }}
        thumbColor={value ? LIME : '#999'}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    // Background color is handled by dynamic updates
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    borderBottomWidth: 1,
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
    fontStyle: 'italic',
    textTransform: 'uppercase',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 16,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
  },
  settingInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
    gap: 12,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  settingTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 12,
  },
  optionRow: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  optionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  optionTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 4,
  },
  optionValue: {
    color: LIME,
    fontSize: 12,
    fontWeight: '600',
  },
  segmentedControl: {
    flexDirection: 'row',
    borderRadius: 12,
    padding: 4,
    borderWidth: 1,
  },
  segment: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  segmentActive: {
    backgroundColor: LIME,
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '700',
  },
  segmentTextActive: {
    color: '#000',
  },
});
