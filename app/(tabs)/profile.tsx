import { router } from 'expo-router';
import {
    Bell as BellIcon,
    ChevronRight as ChevronRightIcon,
    Key as KeyIcon,
    LogOut as LogOutIcon,
    Mail as MailIcon,
    Settings as SettingsIcon,
    Shield as ShieldIcon,
    User as UserIconComponent
} from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { supabase } from '../../lib/supabase';

// Type workarounds for Lucide icons in React 19
const Bell = BellIcon as any;
const ChevronRight = ChevronRightIcon as any;
const Key = KeyIcon as any;
const LogOut = LogOutIcon as any;
const Mail = MailIcon as any;
const Settings = SettingsIcon as any;
const Shield = ShieldIcon as any;
const UserIcon = UserIconComponent as any;

const LIME = '#b4ff39';

export default function ProfileScreen() {
  const { theme } = useTheme();
  const [loading, setLoading] = useState(true);
  const [userProfile, setUserProfile] = useState<any>(null);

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
        .select(`
          *, 
          subscription:subscriptions(name),
          level:routine_levels(name)
        `)
        .eq('id', user.id)
        .single();
      
      setUserProfile({ ...data, email: user.email });
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  async function signOut() {
    Alert.alert(
      "Cerrar Sesión",
      "¿Estás seguro de que quieres salir?",
      [
        { text: "Cancelar", style: "cancel" },
        { 
          text: "Salir", 
          style: "destructive",
          onPress: async () => {
            await supabase.auth.signOut();
            router.replace('/login');
          }
        }
      ]
    );
  }

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', backgroundColor: theme.colors.background }]}>
        <ActivityIndicator size="large" color={theme.colors.lime} />
      </View>
    );
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={{ paddingBottom: 120 }}>
      <View style={styles.header}>
        <View style={[styles.avatarContainer, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
          {userProfile?.avatar_url ? (
            <UserIcon color={theme.colors.lime} size={40} />
          ) : (
            <UserIcon color={theme.colors.lime} size={40} />
          )}
        </View>
        <Text style={[styles.userName, { color: theme.colors.text }]}>
          {userProfile?.first_name} {userProfile?.last_name}
        </Text>
        <View style={styles.emailBadge}>
          <Mail size={12} color={theme.colors.textSecondary} />
          <Text style={[styles.userEmail, { color: theme.colors.textSecondary }]}>{userProfile?.email}</Text>
        </View>
        
        <View style={styles.badgesRow}>
            {/* ROL */}
            <View style={[styles.roleTag, { borderColor: theme.colors.lime + '40', backgroundColor: theme.colors.lime + '15' }]}>
              <Text style={[styles.roleTagText, { color: theme.colors.lime }]}>{userProfile?.role?.toUpperCase() || 'USUARIO'}</Text>
            </View>

            {/* PLAN / SUSCRIPCIÓN */}
            {userProfile?.subscription?.name && (
                <View style={[styles.roleTag, { borderColor: '#ffd70040', backgroundColor: '#ffd70015' }]}>
                  <Text style={[styles.roleTagText, { color: '#ffd700' }]}>{userProfile.subscription.name.toUpperCase()}</Text>
                </View>
            )}

            {/* NIVEL DE ENTRENAMIENTO */}
            {userProfile?.level?.name && (
                <View style={[styles.roleTag, { borderColor: '#00ffff40', backgroundColor: '#00ffff15' }]}>
                  <Text style={[styles.roleTagText, { color: '#00ffff' }]}>{userProfile.level.name.toUpperCase()}</Text>
                </View>
            )}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Mi Configuración</Text>
        
        <MenuButton 
          icon={<UserIcon size={20} color={theme.colors.icon} />} 
          title="Información Personal" 
          onPress={() => router.push('/profile/personal-info')}
          theme={theme}
        />
        
        <MenuButton 
          icon={<Key size={20} color={theme.colors.icon} />} 
          title="Seguridad y Contraseña" 
          onPress={() => router.push('/profile/security')} 
          theme={theme}
        />

        <MenuButton 
          icon={<Bell size={20} color={theme.colors.icon} />} 
          title="Notificaciones" 
          onPress={() => router.push('/profile/notifications')} 
          theme={theme}
        />

        <MenuButton 
          icon={<Shield size={20} color={theme.colors.icon} />} 
          title="Privacidad" 
          onPress={() => router.push('/profile/privacy')} 
          theme={theme}
        />
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Cuenta</Text>
        <MenuButton 
          icon={<Settings size={20} color={theme.colors.icon} />} 
          title="Preferencias" 
          onPress={() => router.push('/profile/preferences')} 
          theme={theme}
        />
      </View>

      <TouchableOpacity style={[styles.logoutButton, { backgroundColor: '#ff444410', borderColor: '#ff444430' }]} onPress={signOut}>
        <LogOut size={20} color="#ff4444" />
        <Text style={[styles.logoutText, { color: '#ff4444' }]}>Cerrar Sesión</Text>
      </TouchableOpacity>
      
      <Text style={[styles.versionText, { color: theme.colors.textSecondary }]}>Gym Pro Mobile v1.0.0</Text>
    </ScrollView>
  );
}

function MenuButton({ icon, title, onPress, theme }: { icon: any, title: string, onPress: () => void, theme: any }) {
  return (
    <TouchableOpacity style={[styles.menuItem, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]} onPress={onPress}>
      <View style={styles.menuItemLeft}>
        {icon}
        <Text style={[styles.menuItemText, { color: theme.colors.text }]}>{title}</Text>
      </View>
      <ChevronRight size={20} color={theme.colors.textSecondary} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    // background color handled by dynamic style
  },
  header: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 40,
  },
  avatarContainer: {
    width: 90,
    height: 90,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    marginBottom: 16,
    // colors handled dynamic
  },
  userName: {
    fontSize: 24,
    fontWeight: '900',
    fontStyle: 'italic',
    textTransform: 'uppercase',
    marginBottom: 4,
    // color handled dynamic
  },
  emailBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 16,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 12,
  },
  userEmail: {
    fontSize: 13,
    fontWeight: '600',
    // color handled dynamic
  },
  roleTag: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
  },
  roleTagText: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
    // color handled dynamic
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 10,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 2,
    marginBottom: 16,
    marginLeft: 4,
    // color dynamic
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 20,
    marginBottom: 10,
    borderWidth: 1,
    // colors dynamic
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  menuItemText: {
    fontSize: 14,
    fontWeight: '700',
    // color dynamic
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    marginTop: 10,
    borderRadius: 20,
    borderWidth: 1,
    // colors dynamic partially
  },
  logoutText: {
    fontSize: 15,
    fontWeight: '900',
    fontStyle: 'italic',
    marginLeft: 10,
    textTransform: 'uppercase',
  },
  versionText: {
    textAlign: 'center',
    fontSize: 10,
    fontWeight: '700',
    marginTop: 40,
    marginBottom: 40,
    textTransform: 'uppercase',
    letterSpacing: 1,
    // color dynamic
  },
});
