import { Check as CheckIcon, Clock as ClockIcon, ShieldCheck as ShieldCheckIcon, Sparkles as SparklesIcon } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { supabase } from '../../lib/supabase';

// Type workarounds for Lucide icons in React 19
const Check = CheckIcon as any;
const Clock = ClockIcon as any;
const ShieldCheck = ShieldCheckIcon as any;
const Sparkles = SparklesIcon as any;

const LIME = '#b4ff39';

export default function SubscriptionScreen() {
  const [loading, setLoading] = useState(true);
  const [plans, setPlans] = useState<any[]>([]);
  const [userProfile, setUserProfile] = useState<any>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const [profileRes, plansRes] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', user.id).single(),
        supabase.from('subscriptions').select('*').order('price', { ascending: true })
      ]);

      setUserProfile(profileRes.data);
      setPlans(plansRes.data || []);
    } catch (error) {
      console.error('Error fetching subscription data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color={LIME} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 120 }}>
      <View style={styles.header}>
        <Text style={styles.title}>CENTRO DE <Text style={{ color: LIME }}>MEMBRESÍAS</Text></Text>
        <Text style={styles.subtitle}>Eleva tu rendimiento al siguiente nivel</Text>
      </View>

      {userProfile?.subscription_tier && (
        <View style={styles.currentPlanCard}>
          <View style={styles.currentPlanHeader}>
            <View>
              <Text style={styles.currentPlanLabel}>TU PLAN ACTUAL</Text>
              <Text style={styles.currentPlanName}>{userProfile.subscription_tier}</Text>
            </View>
            <ShieldCheck size={32} color={LIME} />
          </View>
          
          {userProfile?.subscription_expires_at && (
            <View style={styles.expiryInfo}>
              <Clock size={16} color="#888" />
              <Text style={styles.expiryText}>
                Vence el {new Date(userProfile.subscription_expires_at).toLocaleDateString('es-ES', { 
                  day: 'numeric', month: 'long', year: 'numeric' 
                })}
              </Text>
            </View>
          )}
        </View>
      )}

      <Text style={styles.plansHeader}>Planes Disponibles</Text>

      <View style={styles.plansContainer}>
        {plans.map((sub) => {
          const isCurrent = userProfile?.subscription_tier?.toLowerCase() === sub.name?.toLowerCase();
          
          return (
            <View 
              key={sub.id} 
              style={[
                styles.planCard, 
                isCurrent && styles.activePlanCard
              ]}
            >
              {isCurrent && (
                <View style={styles.activeTag}>
                  <ShieldCheck size={12} color="#000" />
                  <Text style={styles.activeTagText}>PLAN ACTUAL</Text>
                </View>
              )}

              <Text style={styles.planName}>{sub.name}</Text>
              <View style={styles.priceRow}>
                <Text style={styles.price}>${sub.price}</Text>
                <Text style={styles.pricePeriod}>/ MES</Text>
              </View>

              <View style={styles.benefitsContainer}>
                <BenefitItem text="Entrenamientos personalizados" />
                <BenefitItem text="Seguimiento de progreso" />
                <BenefitItem text="Soporte técnico directo" />
                {sub.name.toLowerCase() === 'premium' && (
                  <BenefitItem text="Plan nutricional incluido" highlighted />
                )}
              </View>

              <TouchableOpacity 
                disabled={isCurrent}
                style={[
                  styles.planButton,
                  isCurrent ? styles.planButtonDisabled : styles.planButtonActive
                ]}
              >
                <Text style={[
                  styles.planButtonText,
                  { color: isCurrent ? '#666' : '#000' }
                ]}>
                  {isCurrent ? 'YA ERES MIEMBRO' : 'MEJORAR PLAN'}
                </Text>
                {!isCurrent && <Sparkles size={16} color="#000" />}
              </TouchableOpacity>
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

function BenefitItem({ text, highlighted }: { text: string, highlighted?: boolean }) {
  return (
    <View style={styles.benefitRow}>
      <View style={[styles.benefitIcon, highlighted && styles.benefitIconHighlighted]}>
        <Check size={10} color={highlighted ? LIME : '#444'} strokeWidth={3} />
      </View>
      <Text style={[styles.benefitText, highlighted && styles.benefitTextHighlighted]}>
        {text}
      </Text>
    </View>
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
    marginBottom: 30,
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
  plansContainer: {
    gap: 20,
    marginBottom: 30,
  },
  planCard: {
    backgroundColor: '#111',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: '#222',
  },
  activePlanCard: {
    borderColor: LIME,
    borderWidth: 2,
  },
  activeTag: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: LIME,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    gap: 4,
  },
  activeTagText: {
    fontSize: 9,
    fontWeight: '900',
    color: '#000',
  },
  planName: {
    fontSize: 22,
    fontWeight: '900',
    color: '#fff',
    fontStyle: 'italic',
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
    marginBottom: 24,
  },
  price: {
    fontSize: 32,
    fontWeight: '900',
    color: '#fff',
  },
  pricePeriod: {
    fontSize: 10,
    fontWeight: '900',
    color: '#666',
  },
  benefitsContainer: {
    gap: 12,
    marginBottom: 30,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  benefitIcon: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: '#333',
    justifyContent: 'center',
    alignItems: 'center',
  },
  benefitIconHighlighted: {
    borderColor: 'rgba(180, 255, 57, 0.4)',
    backgroundColor: 'rgba(180, 255, 57, 0.1)',
  },
  benefitText: {
    fontSize: 12,
    color: '#888',
    fontWeight: '600',
  },
  benefitTextHighlighted: {
    color: '#fff',
  },
  planButton: {
    height: 56,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  planButtonActive: {
    backgroundColor: LIME,
  },
  planButtonDisabled: {
    backgroundColor: '#1a1a1a',
    borderWidth: 1,
    borderColor: '#333',
  },
  planButtonText: {
    fontSize: 13,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  currentPlanCard: {
    backgroundColor: 'rgba(180, 255, 57, 0.05)',
    borderRadius: 20,
    padding: 24,
    marginBottom: 32,
    borderWidth: 2,
    borderColor: LIME,
  },
  currentPlanHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  currentPlanLabel: {
    fontSize: 10,
    fontWeight: '900',
    color: '#666',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },
  currentPlanName: {
    fontSize: 24,
    fontWeight: '900',
    color: LIME,
    fontStyle: 'italic',
    textTransform: 'uppercase',
  },
  expiryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  expiryText: {
    color: '#888',
    fontSize: 13,
    fontWeight: '600',
  },
  plansHeader: {
    fontSize: 14,
    fontWeight: '900',
    color: '#666',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 20,
  },
  expiryCard: {
    backgroundColor: '#111',
    borderRadius: 20,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    borderWidth: 1,
    borderColor: '#222',
  },
  expiryIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(180, 255, 57, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(180, 255, 57, 0.2)',
  },
  expiryLabel: {
    fontSize: 9,
    fontWeight: '900',
    color: '#666',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 2,
  },
  expiryValue: {
    fontSize: 16,
    fontWeight: '900',
    color: '#fff',
    fontStyle: 'italic',
  },
});
