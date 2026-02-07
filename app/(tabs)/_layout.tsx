import { Tabs } from 'expo-router';
import {
  CreditCard,
  Dumbbell,
  LayoutGrid,
  MessageCircle,
  Settings,
  User,
  Users
} from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Platform, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { supabase } from '../../lib/supabase';

const LIME = '#b4ff39';

import { useTheme } from '../../context/ThemeContext';

export default function TabLayout() {
  const { theme } = useTheme();
  const [role, setRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    fetchUserRole();
  }, []);

  const fetchUserRole = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .single();
        setRole(data?.role || 'user');
      }
    } catch (e) {
      setRole('user');
    } finally {
      setLoading(false);
    }
  };

  const isAdmin = role === 'admin' || role === 'admin-user';

  // Dynamic height
  const TAB_BAR_HEIGHT = Platform.OS === 'ios' ? 88 : 75 + (insets.bottom > 0 ? insets.bottom : 10);

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.colors.background, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator color={theme.colors.lime} size="large" />
      </View>
    );
  }

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: theme.colors.lime,
        tabBarInactiveTintColor: theme.colors.textSecondary,
        tabBarShowLabel: true,
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '900',
          marginBottom: Platform.OS === 'ios' ? 0 : 5,
          textTransform: 'uppercase',
        },
        tabBarStyle: {
          backgroundColor: theme.colors.card,
          borderTopColor: theme.colors.border,
          height: TAB_BAR_HEIGHT,
          paddingBottom: Platform.OS === 'ios' ? insets.bottom : 12,
          paddingTop: 10,
        },
        headerStyle: {
          backgroundColor: theme.colors.background,
        },
        headerTitleStyle: {
          color: theme.colors.text,
          fontWeight: '900',
          textTransform: 'uppercase',
          fontSize: 16,
          fontStyle: 'italic',
        },
        headerShadowVisible: false,
      }}>
      
      <Tabs.Screen
        name="index"
        options={{
          title: isAdmin ? 'PANEL DE CONTROL' : 'MIS RUTINAS',
          tabBarLabel: isAdmin ? 'Dashboard' : 'Rutinas',
          tabBarIcon: ({ color, size }) => isAdmin ? <LayoutGrid stroke={color} size={size} /> : <Dumbbell stroke={color} size={size} />,
        }}
      />
      
      {isAdmin && (
        <Tabs.Screen
          name="routines"
          options={{
            title: 'GESTIÓN DE RUTINAS',
            tabBarLabel: 'Rutinas',
            tabBarIcon: ({ color, size }) => <Dumbbell stroke={color} size={size} />,
          }}
        />
      )}
      
      {isAdmin && (
        <Tabs.Screen
          name="users"
          options={{
            title: 'GESTIÓN DE CLIENTES',
            tabBarLabel: 'Clientes',
            tabBarIcon: ({ color, size }) => <Users stroke={color} size={size} />,
          }}
        />
      )}
      
      <Tabs.Screen
        name="chat"
        options={{
          title: isAdmin ? 'MENSAJES INTERNOS' : 'SOPORTE TÉCNICO',
          tabBarLabel: isAdmin ? 'Mensajes' : 'Chat',
          tabBarIcon: ({ color, size }) => <MessageCircle stroke={color} size={size} />,
        }}
      />
      
      {!isAdmin && (
        <Tabs.Screen
          name="subscription"
          options={{
            title: 'MEMBRESÍA PREMIUM',
            tabBarLabel: 'Planes',
            tabBarIcon: ({ color, size }) => <CreditCard stroke={color} size={size} />,
          }}
        />
      )}
      
      {isAdmin && (
        <Tabs.Screen
          name="settings"
          options={{
            title: 'CONFIGURACIÓN',
            tabBarLabel: 'Ajustes',
            tabBarIcon: ({ color, size }) => <Settings stroke={color} size={size} />,
          }}
        />
      )}
      
      <Tabs.Screen
        name="profile"
        options={{
          title: isAdmin ? 'MI PERFIL ADMIN' : 'MI PERFIL',
          tabBarLabel: 'Perfil',
          tabBarIcon: ({ color, size }) => <User stroke={color} size={size} />,
        }}
      />
      
      {!isAdmin && <Tabs.Screen name="routines" options={{ href: null }} />}
      {!isAdmin && <Tabs.Screen name="users" options={{ href: null }} />}
      {!isAdmin && <Tabs.Screen name="settings" options={{ href: null }} />}
      {isAdmin && <Tabs.Screen name="subscription" options={{ href: null }} />}
    </Tabs>
  );
}



