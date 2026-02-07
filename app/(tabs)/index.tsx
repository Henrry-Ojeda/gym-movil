import { router } from 'expo-router';
import {
  Activity as ActivityIcon,
  Calendar,
  Clock as ClockIcon,
  Dumbbell as DumbbellIcon,
  Flame as FlameIcon,
  Play as PlayIcon,
  RefreshCw as RefreshCwIcon,
  Sparkles as SparklesIcon,
  TrendingUp,
  Users as UsersIcon
} from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { supabase } from '../../lib/supabase';

// Type workarounds for Lucide icons in React 19
const RefreshCw = RefreshCwIcon as any;

// Type workarounds for Lucide icons in React 19
const Activity = ActivityIcon as any;
const Clock = ClockIcon as any;
const Dumbbell = DumbbellIcon as any;
const Flame = FlameIcon as any;
const Play = PlayIcon as any;
const Sparkles = SparklesIcon as any;
const Users = UsersIcon as any;

const LIME = '#b4ff39';

export default function HomeScreen() {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [todayRoutine, setTodayRoutine] = useState<any>(null);
  const [currentDay, setCurrentDay] = useState('');
  const [debugInfo, setDebugInfo] = useState<string>('');
  
  // Admin metrics
  const [totalClients, setTotalClients] = useState(0);
  const [activeRoutines, setActiveRoutines] = useState(0);
  const [todayActiveClients, setTodayActiveClients] = useState(0);

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      setLoading(true);
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (!authUser) return;

      // Fetch profile
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', authUser.id)
        .single();
      
      setUser(profile);
      const adminRole = profile?.role === 'admin' || profile?.role === 'admin-user';
      setIsAdmin(adminRole);

      // Current day
      const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
      const today = days[new Date().getDay()];
      setCurrentDay(today);

      if (adminRole) {
        // Fetch admin metrics
        await fetchAdminMetrics(today);
      } else {
        // Fetch user routine
        await fetchUserRoutine(authUser.id, profile, today);
      }

    } catch (error: any) {
      console.error('Error fetching data:', error.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchAdminMetrics = async (today: string) => {
    try {
      // Total clients (non-admin users)
      const { count: clientsCount } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .neq('role', 'admin')
        .neq('role', 'admin-user');
      
      setTotalClients(clientsCount || 0);

      // Active routines (total routines in system)
      const { count: routinesCount } = await supabase
        .from('routines')
        .select('*', { count: 'exact', head: true });
      
      setActiveRoutines(routinesCount || 0);

      // Clients with routines today
      const { data: todayRoutines } = await supabase
        .from('routines')
        .select('client_id')
        .eq('day_of_week', today)
        .not('client_id', 'is', null);
      
      const uniqueClients = new Set(todayRoutines?.map(r => r.client_id) || []);
      setTodayActiveClients(uniqueClients.size);

    } catch (error: any) {
      console.error('Error fetching admin metrics:', error.message);
    }
  };

  const fetchUserRoutine = async (userId: string, profile: any, today: string) => {
    try {
      let debugLogs: string[] = [];
      let allRoutines: any[] = [];
      
      const normalizeString = (str: string) => {
        return str?.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toUpperCase() || '';
      };

      const todayNormalized = normalizeString(today);
      const englishDays = ['DOMINGO', 'LUNES', 'MARTES', 'MIERCOLES', 'JUEVES', 'VIERNES', 'SABADO']; // Spanish mapping or English
      const plainEnglishDays = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
      
      const dayIndex = new Date().getDay();
      const todayEnglish = plainEnglishDays[dayIndex];
      
      const time = new Date().toLocaleTimeString();
      debugLogs.push(`Actualizado: ${time}`);
      debugLogs.push(`Usuario ID: ${userId}`);
      debugLogs.push(`Hoy: ${today} / ${todayNormalized} / ${todayEnglish}`);

      debugLogs.push('\n--- DEBUG PERFIL ---');
      if (profile) {
        Object.keys(profile).forEach(key => {
            // Solo imprimir las claves que parecen relacionadas con rutinas o días
            if (key.includes('routine') || key.includes('id') || key.includes('day') || ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo'].includes(key.toLowerCase())) {
                debugLogs.push(`${key}: ${profile[key]}`);
            }
        });
      }

      // Ejecutar búsqueda exhaustiva de tablas de calendario/asignación en Supabase
      debugLogs.push('\n--- BUSCANDO TABLAS DE PROGRAMACIÓN ---');
      
      const potentialTables = [
          'user_calendar', 'calendar', 'schedule', 'weekly_planning', 
          'assignments', 'training_plans', 'user_training_days',
          'program_days', 'client_schedule', 'gym_calendar'
      ];

      for (const table of potentialTables) {
          const { data, error } = await supabase.from(table).select('*').limit(1);
          if (!error) {
              debugLogs.push(`!!! TABLA EXISTE: ${table} !!!`);
              // Ver si hay datos para el usuario
              const { data: userData } = await supabase.from(table).select('*').eq('user_id', userId);
              if (userData && userData.length > 0) {
                   debugLogs.push(`-> Y tiene datos para Jose: ${JSON.stringify(userData[0])}`);
              } else {
                   debugLogs.push(`-> Pero vacía para Jose`);
              }
          }
      }
      
      setDebugInfo(debugLogs.join('\n'));

      // LÓGICA FINAL Y DEFINITIVA (SOLO ASIGNACIONES EXPLÍCITAS)
      
      // 1. Buscamos rutinas ASIGNADAS AL USUARIO (client_id coincidente) que sean para hoy
      const userRoutine = allRoutines.find(r => {
        if (!r.day_of_week) return false;
        if (r.client_id !== userId) return false; // Solo mías

        const dbDay = normalizeString(r.day_of_week);
        return dbDay === todayNormalized || dbDay === todayEnglish;
      });

      // 2. Si existe y se llama "DESCANSO", forzamos Tarjeta Gris.
      // Si existe y es normal, mostramos Rutina.
      // Si NO existe, Tarjeta Gris (Descanso por defecto).
      
      if (userRoutine) {
          if (userRoutine.title && userRoutine.title.toUpperCase().includes('DESCANSO')) {
              setTodayRoutine(null); // Asignado explícitamente Descanso -> Gris
          } else {
              setTodayRoutine(userRoutine); // Asignado Trabajo -> Mostrar
          }
      } else {
          setTodayRoutine(null); // Nada asignado -> Gris
      }
      
      setDebugInfo(''); // Limpio pantalla

    } catch (error: any) {
      console.error('Error fetching routine:', error.message);
      setDebugInfo(`Error General: ${error.message}`);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={LIME} />
      </View>
    );
  }

  // Admin Dashboard
  if (isAdmin) {
    return (
      <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 120 }}>
        <View style={styles.welcomeSection}>
          <Text style={styles.greeting}>Panel de <Text style={{ color: LIME }}>Control</Text></Text>
          <Text style={styles.subtitle}>Gestión del gimnasio</Text>
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Users size={20} color={LIME} />
            <Text style={styles.statValue}>{totalClients}</Text>
            <Text style={styles.statLabel}>clientes</Text>
          </View>
          <View style={styles.statCard}>
            <Dumbbell size={20} color={LIME} />
            <Text style={styles.statValue}>{activeRoutines}</Text>
            <Text style={styles.statLabel}>rutinas</Text>
          </View>
          <View style={styles.statCard}>
            <TrendingUp size={20} color={LIME} />
            <Text style={styles.statValue}>{todayActiveClients}</Text>
            <Text style={styles.statLabel}>activos hoy</Text>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Actividad de Hoy ({currentDay})</Text>
        </View>

        <View style={styles.adminInfoCard}>
          <Calendar size={32} color={LIME} />
          <Text style={styles.adminInfoTitle}>
            {todayActiveClients} {todayActiveClients === 1 ? 'cliente' : 'clientes'} entrenando hoy
          </Text>
          <Text style={styles.adminInfoText}>
            Gestiona las rutinas desde la pestaña Rutinas
          </Text>
        </View>

        <TouchableOpacity 
          style={styles.quickActionCard}
          onPress={() => router.push('/(tabs)/routines')}
        >
          <View style={styles.quickActionIcon}>
            <Dumbbell size={24} color="#000" />
          </View>
          <View style={styles.quickActionContent}>
            <Text style={styles.quickActionTitle}>Gestionar Rutinas</Text>
            <Text style={styles.quickActionText}>Ver y editar todas las rutinas</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.quickActionCard}
          onPress={() => router.push('/(tabs)/users')}
        >
          <View style={styles.quickActionIcon}>
            <Users size={24} color="#000" />
          </View>
          <View style={styles.quickActionContent}>
            <Text style={styles.quickActionTitle}>Gestionar Clientes</Text>
            <Text style={styles.quickActionText}>Ver y editar perfiles de clientes</Text>
          </View>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  // User Dashboard
  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 120 }}>
      <View style={styles.welcomeSection}>
        <Text style={styles.greeting}>Hola, <Text style={{ color: LIME }}>{user?.first_name || 'Atleta'}</Text></Text>
        <Text style={styles.subtitle}>¿Qué entrenamos hoy?</Text>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Flame size={20} color={LIME} />
          <Text style={styles.statValue}>---</Text>
          <Text style={styles.statLabel}>kcal</Text>
        </View>
        <View style={styles.statCard}>
          <Clock size={20} color={LIME} />
          <Text style={styles.statValue}>---</Text>
          <Text style={styles.statLabel}>horas</Text>
        </View>
        <View style={styles.statCard}>
          <Dumbbell size={20} color={LIME} />
          <Text style={styles.statValue}>{todayRoutine?.routine_exercises?.length || 0}</Text>
          <Text style={styles.statLabel}>ejercicios</Text>
        </View>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Rutina de Hoy ({currentDay})</Text>
        <TouchableOpacity onPress={fetchUserData} disabled={loading} style={{ padding: 4 }}>
          {loading ? (
             <ActivityIndicator size="small" color={LIME} />
          ) : (
             <RefreshCw size={20} color={LIME} />
          )}
        </TouchableOpacity>
      </View>

      {todayRoutine ? (
        <TouchableOpacity 
          style={styles.mainRoutineCard}
          onPress={() => router.push({
            pathname: '/modal',
            params: { routineId: todayRoutine.id }
          })}
        >
          <View style={styles.routineHeader}>
            <View style={styles.tag}>
              <Text style={styles.tagText}>
                {todayRoutine.is_template ? 'PROGRAMA' : 'PERSONALIZADO'}
              </Text>
            </View>
            <Sparkles size={18} color={LIME} />
          </View>
          <Text style={styles.routineTitle}>{todayRoutine.title}</Text>
          <Text style={styles.routineDesc} numberOfLines={2}>
            {todayRoutine.description || 'Prepárate para superar tus límites.'}
          </Text>
          
          <View style={styles.routineStats}>
            <View style={styles.statItem}>
              <Clock size={14} color="#888" />
              <Text style={styles.statItemText}>45 MIN</Text>
            </View>
            <View style={styles.statItem}>
              <Dumbbell size={14} color="#888" />
              <Text style={styles.statItemText}>{todayRoutine.routine_exercises?.length} EJERCICIOS</Text>
            </View>
          </View>

          <View style={styles.startButton}>
            <Play fill="#000" size={20} color="#000" />
            <Text style={styles.startButtonText}>INICIAR ENTRENAMIENTO</Text>
          </View>
        </TouchableOpacity>
      ) : (
        <View style={styles.emptyCard}>
          <Activity size={32} color="#444" />
          <Text style={styles.emptyTitle}>DÍA DE RECUPERACIÓN</Text>
          <Text style={styles.emptyText}>Mañana volvemos con todo.</Text>
        </View>
      )}

      {/* Debug Info Siempre Visible */}
      {debugInfo ? (
        <View style={{ padding: 10, backgroundColor: '#111', marginTop: 20, borderRadius: 10 }}>
            <Text style={{color: '#888', fontSize: 10, fontFamily: 'monospace'}}>DEBUG LOG:</Text>
            <Text style={{color: '#666', fontSize: 10, marginTop: 4}}>{debugInfo}</Text>
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    padding: 20,
  },
  welcomeSection: {
    marginTop: 40,
    marginBottom: 30,
  },
  greeting: {
    fontSize: 32,
    fontWeight: '900',
    color: '#fff',
  },
  subtitle: {
    fontSize: 16,
    color: '#888',
    marginTop: 4,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 30,
  },
  statCard: {
    backgroundColor: '#111',
    width: '30%',
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#222',
  },
  statValue: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '800',
    marginTop: 8,
  },
  statLabel: {
    color: '#666',
    fontSize: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#fff',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  mainRoutineCard: {
    backgroundColor: '#111',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: '#222',
    marginBottom: 20,
  },
  routineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  tag: {
    backgroundColor: 'rgba(180, 255, 57, 0.1)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(180, 255, 57, 0.2)',
  },
  tagText: {
    color: LIME,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
  },
  routineTitle: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '900',
    fontStyle: 'italic',
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  routineDesc: {
    color: '#888',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 20,
  },
  routineStats: {
    flexDirection: 'row',
    gap: 20,
    marginBottom: 24,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statItemText: {
    color: '#666',
    fontSize: 12,
    fontWeight: '700',
  },
  startButton: {
    backgroundColor: LIME,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 16,
    gap: 8,
  },
  startButtonText: {
    color: '#000',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  emptyCard: {
    backgroundColor: '#111',
    borderRadius: 24,
    padding: 40,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#222',
    borderStyle: 'dashed',
    marginBottom: 20,
  },
  emptyTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '900',
    marginTop: 16,
    fontStyle: 'italic',
  },
  emptyText: {
    color: '#666',
    fontSize: 14,
    marginTop: 4,
  },
  adminInfoCard: {
    backgroundColor: '#111',
    borderRadius: 20,
    padding: 32,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#222',
    marginBottom: 24,
  },
  adminInfoTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '900',
    marginTop: 16,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  adminInfoText: {
    color: '#666',
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
  quickActionCard: {
    backgroundColor: '#111',
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#222',
    flexDirection: 'row',
    alignItems: 'center',
  },
  quickActionIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: LIME,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  quickActionContent: {
    flex: 1,
  },
  quickActionTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '900',
    fontStyle: 'italic',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  quickActionText: {
    color: '#666',
    fontSize: 13,
  },
});

