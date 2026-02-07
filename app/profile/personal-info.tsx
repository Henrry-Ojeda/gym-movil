import { router } from 'expo-router';
import { Save, X } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { supabase } from '../../lib/supabase';

export default function PersonalInfoScreen() {
  const { theme } = useTheme();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    phone: '',
  });
  
  // Date state
  const [day, setDay] = useState('');
  const [month, setMonth] = useState('');
  const [year, setYear] = useState('');

  // Refs for auto-focus
  const monthRef = useRef<TextInput>(null);
  const yearRef = useRef<TextInput>(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from('profiles')
        .select('first_name, last_name, phone, birth_date')
        .eq('id', user.id)
        .single();

      if (data) {
        setFormData({
          first_name: data.first_name || '',
          last_name: data.last_name || '',
          phone: data.phone || '',
        });
        
        if (data.birth_date) {
          const [y, m, d] = data.birth_date.split('-');
          setYear(y);
          setMonth(m);
          setDay(d);
        }
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDayChange = (text: string) => {
    setDay(text);
    if (text.length === 2 && parseInt(text) > 0) {
      monthRef.current?.focus();
    }
  };

  const handleMonthChange = (text: string) => {
    setMonth(text);
    if (text.length === 2 && parseInt(text) > 0) {
      yearRef.current?.focus();
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Construct and validate date
      let birth_date = null;
      if (day && month && year) {
        if (day.length < 1 || month.length < 1 || year.length < 4) {
          Alert.alert('Error', 'Por favor ingresa una fecha válida');
          setSaving(false);
          return;
        }
        // Pad with 0 if necessary for single digits
        const d = day.padStart(2, '0');
        const m = month.padStart(2, '0');
        birth_date = `${year}-${m}-${d}`;
      }

      const updateData: any = { ...formData, birth_date };

      const { error } = await supabase
        .from('profiles')
        .update(updateData)
        .eq('id', user.id);

      if (error) throw error;

      Alert.alert('Éxito', 'Información actualizada correctamente');
      router.back();
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center', backgroundColor: theme.colors.background }]}>
        <ActivityIndicator size="large" color={theme.colors.lime} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView 
      style={[styles.container, { backgroundColor: theme.colors.background }]} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={[styles.header, { borderBottomColor: theme.colors.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.closeButton}>
          <X size={24} color={theme.colors.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: theme.colors.text }]}>Información Personal</Text>
        <TouchableOpacity onPress={handleSave} disabled={saving} style={styles.saveButton}>
          {saving ? (
            <ActivityIndicator size="small" color={theme.colors.lime} />
          ) : (
            <Save size={20} color={theme.colors.lime} />
          )}
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={styles.formGroup}>
          <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Nombre</Text>
          <TextInput
            style={[styles.input, { backgroundColor: theme.colors.card, borderColor: theme.colors.border, color: theme.colors.text }]}
            value={formData.first_name}
            onChangeText={(text) => setFormData({ ...formData, first_name: text })}
            placeholder="Tu nombre"
            placeholderTextColor={theme.colors.textSecondary}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Apellido</Text>
          <TextInput
            style={[styles.input, { backgroundColor: theme.colors.card, borderColor: theme.colors.border, color: theme.colors.text }]}
            value={formData.last_name}
            onChangeText={(text) => setFormData({ ...formData, last_name: text })}
            placeholder="Tu apellido"
            placeholderTextColor={theme.colors.textSecondary}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Teléfono</Text>
          <TextInput
            style={[styles.input, { backgroundColor: theme.colors.card, borderColor: theme.colors.border, color: theme.colors.text }]}
            value={formData.phone}
            onChangeText={(text) => setFormData({ ...formData, phone: text })}
            placeholder="+1 234 567 8900"
            placeholderTextColor={theme.colors.textSecondary}
            keyboardType="phone-pad"
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Fecha de Nacimiento</Text>
          <View style={styles.dateContainer}>
            <View style={styles.dateInputWrapper}>
              <TextInput
                style={[styles.input, styles.dateInput, { backgroundColor: theme.colors.card, borderColor: theme.colors.border, color: theme.colors.text }]}
                value={day}
                onChangeText={handleDayChange}
                placeholder="DD"
                placeholderTextColor={theme.colors.textSecondary}
                keyboardType="numeric"
                maxLength={2}
              />
              <Text style={[styles.dateLabel, { color: theme.colors.textSecondary }]}>DÍA</Text>
            </View>
            
            <Text style={[styles.dateSeparator, { color: theme.colors.textSecondary }]}>/</Text>

            <View style={styles.dateInputWrapper}>
              <TextInput
                ref={monthRef}
                style={[styles.input, styles.dateInput, { backgroundColor: theme.colors.card, borderColor: theme.colors.border, color: theme.colors.text }]}
                value={month}
                onChangeText={handleMonthChange}
                placeholder="MM"
                placeholderTextColor={theme.colors.textSecondary}
                keyboardType="numeric"
                maxLength={2}
              />
              <Text style={[styles.dateLabel, { color: theme.colors.textSecondary }]}>MES</Text>
            </View>

            <Text style={[styles.dateSeparator, { color: theme.colors.textSecondary }]}>/</Text>

            <View style={[styles.dateInputWrapper, { flex: 1.5 }]}>
              <TextInput
                ref={yearRef}
                style={[styles.input, styles.dateInput, { backgroundColor: theme.colors.card, borderColor: theme.colors.border, color: theme.colors.text }]}
                value={year}
                onChangeText={setYear}
                placeholder="YYYY"
                placeholderTextColor={theme.colors.textSecondary}
                keyboardType="numeric"
                maxLength={4}
              />
              <Text style={[styles.dateLabel, { color: theme.colors.textSecondary }]}>AÑO</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    // bg handled by theme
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
  saveButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  formGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 12,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
  },
  input: {
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    borderWidth: 1,
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  dateInputWrapper: {
    flex: 1,
    alignItems: 'center',
  },
  dateInput: {
    width: '100%',
    textAlign: 'center',
  },
  dateSeparator: {
    fontSize: 24,
    fontWeight: '300',
    marginTop: 12,
  },
  dateLabel: {
    fontSize: 10,
    fontWeight: '900',
    marginTop: 4,
  },
});
