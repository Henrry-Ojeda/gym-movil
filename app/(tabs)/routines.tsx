import {
    Calendar,
    Dumbbell,
    Plus,
    Search,
    Users
} from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { supabase } from '../../lib/supabase';

const LIME = '#b4ff39';

export default function RoutinesScreen() {
  const [loading, setLoading] = useState(true);
  const [routines, setRoutines] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'templates' | 'custom'>('all');

  useEffect(() => {
    fetchRoutines();
  }, [selectedFilter]);

  const fetchRoutines = async () => {
    try {
      setLoading(true);
      let query = supabase
        .from('routines')
        .select(`
          *,
          profiles:client_id (
            first_name,
            last_name
          ),
          routine_exercises (
            id
          )
        `)
        .order('created_at', { ascending: false });

      if (selectedFilter === 'templates') {
        query = query.eq('is_template', true);
      } else if (selectedFilter === 'custom') {
        query = query.eq('is_template', false);
      }

      const { data, error } = await query;
      if (error) throw error;

      setRoutines(data || []);
    } catch (error: any) {
      console.error('Error fetching routines:', error.message);
    } finally {
      setLoading(false);
    }
  };

  const filteredRoutines = routines.filter(routine => {
    if (!searchQuery) return true;
    const search = searchQuery.toLowerCase();
    return (
      routine.title?.toLowerCase().includes(search) ||
      routine.day_of_week?.toLowerCase().includes(search) ||
      routine.profiles?.first_name?.toLowerCase().includes(search) ||
      routine.profiles?.last_name?.toLowerCase().includes(search)
    );
  });

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={LIME} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.searchContainer}>
          <Search size={20} color="#666" />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar rutinas..."
            placeholderTextColor="#666"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        <View style={styles.filterContainer}>
          <TouchableOpacity
            style={[styles.filterButton, selectedFilter === 'all' && styles.filterButtonActive]}
            onPress={() => setSelectedFilter('all')}
          >
            <Text style={[styles.filterText, selectedFilter === 'all' && styles.filterTextActive]}>
              TODAS
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterButton, selectedFilter === 'templates' && styles.filterButtonActive]}
            onPress={() => setSelectedFilter('templates')}
          >
            <Text style={[styles.filterText, selectedFilter === 'templates' && styles.filterTextActive]}>
              PLANTILLAS
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterButton, selectedFilter === 'custom' && styles.filterButtonActive]}
            onPress={() => setSelectedFilter('custom')}
          >
            <Text style={[styles.filterText, selectedFilter === 'custom' && styles.filterTextActive]}>
              PERSONALIZADAS
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={{ paddingBottom: 100 }}>
        {filteredRoutines.length === 0 ? (
          <View style={styles.emptyState}>
            <Dumbbell size={48} color="#333" />
            <Text style={styles.emptyTitle}>No hay rutinas</Text>
            <Text style={styles.emptyText}>
              {searchQuery ? 'No se encontraron resultados' : 'Crea tu primera rutina'}
            </Text>
          </View>
        ) : (
          filteredRoutines.map((routine) => (
            <TouchableOpacity
              key={routine.id}
              style={styles.routineCard}
              onPress={() => {
                // TODO: Navigate to routine detail
              }}
            >
              <View style={styles.routineHeader}>
                <View style={styles.routineHeaderLeft}>
                  {routine.is_template ? (
                    <View style={styles.templateBadge}>
                      <Text style={styles.templateBadgeText}>PLANTILLA</Text>
                    </View>
                  ) : (
                    <View style={styles.customBadge}>
                      <Users size={12} color={LIME} />
                      <Text style={styles.customBadgeText}>
                        {routine.profiles?.first_name} {routine.profiles?.last_name}
                      </Text>
                    </View>
                  )}
                </View>
                <View style={styles.dayBadge}>
                  <Calendar size={12} color="#888" />
                  <Text style={styles.dayText}>{routine.day_of_week}</Text>
                </View>
              </View>

              <Text style={styles.routineTitle}>{routine.title}</Text>
              {routine.description && (
                <Text style={styles.routineDescription} numberOfLines={2}>
                  {routine.description}
                </Text>
              )}

              <View style={styles.routineFooter}>
                <View style={styles.exerciseCount}>
                  <Dumbbell size={14} color="#666" />
                  <Text style={styles.exerciseCountText}>
                    {routine.routine_exercises?.length || 0} ejercicios
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      <TouchableOpacity style={styles.fab}>
        <Plus size={24} color="#000" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    padding: 20,
    paddingTop: 10,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#111',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#222',
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    color: '#fff',
    fontSize: 16,
  },
  filterContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#111',
    borderWidth: 1,
    borderColor: '#222',
    alignItems: 'center',
  },
  filterButtonActive: {
    backgroundColor: 'rgba(180, 255, 57, 0.1)',
    borderColor: LIME,
  },
  filterText: {
    color: '#666',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  filterTextActive: {
    color: LIME,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '900',
    marginTop: 16,
    fontStyle: 'italic',
  },
  emptyText: {
    color: '#666',
    fontSize: 14,
    marginTop: 8,
  },
  routineCard: {
    backgroundColor: '#111',
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#222',
  },
  routineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  routineHeaderLeft: {
    flex: 1,
  },
  templateBadge: {
    backgroundColor: 'rgba(180, 255, 57, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: 'rgba(180, 255, 57, 0.2)',
  },
  templateBadgeText: {
    color: LIME,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  customBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(180, 255, 57, 0.05)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  customBadgeText: {
    color: LIME,
    fontSize: 10,
    fontWeight: '700',
  },
  dayBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#1a1a1a',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  dayText: {
    color: '#888',
    fontSize: 11,
    fontWeight: '700',
  },
  routineTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '900',
    fontStyle: 'italic',
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  routineDescription: {
    color: '#888',
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 12,
  },
  routineFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  exerciseCount: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  exerciseCountText: {
    color: '#666',
    fontSize: 12,
    fontWeight: '700',
  },
  fab: {
    position: 'absolute',
    bottom: 90,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: LIME,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: LIME,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
});
