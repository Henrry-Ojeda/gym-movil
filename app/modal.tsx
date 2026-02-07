import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as WebBrowser from 'expo-web-browser';
import { CheckCircle2 as CheckCircle2Icon, Clock as ClockIcon, Play as PlayIcon, X as XIcon } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Linking, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { supabase } from '../lib/supabase';

// Type workarounds for Lucide icons in React 19
const CheckCircle2 = CheckCircle2Icon as any;
const Clock = ClockIcon as any;
const Play = PlayIcon as any;
const X = XIcon as any;

const LIME = '#b4ff39';

export default function WorkoutSessionScreen() {
  const { routineId } = useLocalSearchParams();
  const [loading, setLoading] = useState(true);
  const [routine, setRoutine] = useState<any>(null);
  const [completedExercises, setCompletedExercises] = useState<string[]>([]);

  useEffect(() => {
    if (routineId) {
      fetchRoutineDetails();
    }
  }, [routineId]);

  const fetchRoutineDetails = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('routines')
        .select(`
          *,
          routine_exercises (
            id,
            sets,
            reps,
            rest_time,
            exercises (id, name, video_url, thumbnail_url)
          )
        `)
        .eq('id', routineId)
        .single();

      if (error) throw error;
      setRoutine(data);
    } catch (error: any) {
      console.error('Error fetching routine:', error.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleExercise = (id: string) => {
    setCompletedExercises(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleOpenVideo = async (url: string) => {
    try {
      await WebBrowser.openBrowserAsync(url);
    } catch (error) {
      console.error('Error opening video:', error);
      Linking.openURL(url);
    }
  };

  const progress = routine?.routine_exercises?.length > 0 
    ? (completedExercises.length / routine.routine_exercises.length) * 100 
    : 0;

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color={LIME} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.tagText}>SESIÓN EN CURSO</Text>
          <Text style={styles.title}>{routine?.title}</Text>
        </View>
        <TouchableOpacity onPress={() => router.back()} style={styles.closeButton}>
          <X color="#888" size={24} />
        </TouchableOpacity>
      </View>

      <View style={styles.progressContainer}>
        <View style={styles.progressHeader}>
          <Text style={styles.progressLabel}>PROGRESO TÉCNICO</Text>
          <Text style={styles.progressValue}>{Math.round(progress)}%</Text>
        </View>
        <View style={styles.progressBarBg}>
          <View style={[styles.progressBarFill, { width: `${progress}%` }]} />
        </View>
      </View>

      <ScrollView style={styles.exerciseList} contentContainerStyle={{ paddingBottom: 100 }}>
        {routine?.routine_exercises?.map((re: any) => (
          <View 
            key={re.id} 
            style={[
              styles.exerciseCard, 
              completedExercises.includes(re.id) && styles.exerciseCardCompleted
            ]}
          >
            {/* Thumbnail Image */}
            {re.exercises?.thumbnail_url && (
              <TouchableOpacity onPress={() => re.exercises?.video_url && handleOpenVideo(re.exercises.video_url)}>
                <Image 
                  source={{ uri: re.exercises.thumbnail_url }} 
                  style={styles.thumbnail} 
                  resizeMode="cover"
                />
              </TouchableOpacity>
            )}

            <View style={styles.exerciseInfo}>
              <Text style={styles.exerciseName}>{re.exercises?.name}</Text>
              <Text style={styles.exerciseDetails}>{re.sets} SERIES × {re.reps} REPS</Text>
              
              <View style={styles.exerciseMeta}>
                <Clock size={12} color="#666" />
                <Text style={styles.metaText}>{re.rest_time} Desc.</Text>
                
                {re.exercises?.video_url && (
                  <TouchableOpacity 
                    style={styles.videoLink}
                    onPress={() => handleOpenVideo(re.exercises.video_url)}
                  >
                    <Play size={12} color={LIME} fill={LIME} />
                    <Text style={styles.videoText}>Ver Técnica</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>

            <TouchableOpacity 
              onPress={() => toggleExercise(re.id)}
              style={[
                styles.checkButton,
                completedExercises.includes(re.id) && styles.checkButtonActive
              ]}
            >
              <CheckCircle2 
                size={24} 
                color={completedExercises.includes(re.id) ? '#000' : '#333'} 
              />
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity 
          style={[
            styles.finishButton,
            completedExercises.length > 0 ? styles.finishButtonActive : styles.finishButtonDisabled
          ]}
          onPress={() => {
            if (completedExercises.length > 0) {
              router.back();
            }
          }}
        >
          <Text style={[
            styles.finishButtonText,
            completedExercises.length > 0 ? { color: '#000' } : { color: '#666' }
          ]}>
            {completedExercises.length === routine?.routine_exercises?.length 
              ? 'CONCLUIR ENTRENAMIENTO' 
              : `FINALIZAR SESIÓN (${completedExercises.length}/${routine?.routine_exercises?.length || 0})`}
          </Text>
        </TouchableOpacity>
      </View>

      <StatusBar style="light" />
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 20,
  },
  tagText: {
    color: LIME,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 2,
    marginBottom: 4,
  },
  title: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '900',
    fontStyle: 'italic',
    textTransform: 'uppercase',
  },
  closeButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#111',
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressContainer: {
    paddingHorizontal: 24,
    marginBottom: 30,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressLabel: {
    color: '#666',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
  },
  progressValue: {
    color: LIME,
    fontSize: 10,
    fontWeight: '900',
  },
  progressBarBg: {
    height: 6,
    backgroundColor: '#111',
    borderRadius: 3,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#222',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: LIME,
  },
  exerciseList: {
    flex: 1,
    paddingHorizontal: 24,
  },
  exerciseCard: {
    backgroundColor: '#111',
    borderRadius: 20,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#222',
  },
  exerciseCardCompleted: {
    borderColor: 'rgba(180, 255, 57, 0.3)',
    backgroundColor: 'rgba(180, 255, 57, 0.03)',
  },
  thumbnail: {
    width: 60,
    height: 60,
    borderRadius: 12,
    marginRight: 16,
    backgroundColor: '#222',
  },
  exerciseInfo: {
    flex: 1,
  },
  exerciseName: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '900',
    textTransform: 'uppercase',
    fontStyle: 'italic',
  },
  exerciseDetails: {
    color: '#666',
    fontSize: 11,
    fontWeight: '700',
    marginTop: 4,
    textTransform: 'uppercase',
  },
  exerciseMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    gap: 12,
  },
  metaText: {
    color: '#666',
    fontSize: 10,
    fontWeight: '700',
  },
  videoLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  videoText: {
    color: LIME,
    fontSize: 10,
    fontWeight: '900',
  },
  checkButton: {
    width: 50,
    height: 50,
    borderRadius: 16,
    backgroundColor: '#0a0a0a',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#222',
  },
  checkButtonActive: {
    backgroundColor: LIME,
    borderColor: LIME,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 24,
    backgroundColor: 'rgba(0,0,0,0.8)',
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
  },
  finishButton: {
    height: 60,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  finishButtonActive: {
    backgroundColor: LIME,
  },
  finishButtonDisabled: {
    backgroundColor: '#111',
  },
  finishButtonText: {
    fontSize: 14,
    fontWeight: '900',
    fontStyle: 'italic',
    letterSpacing: 0.5,
  },
});

