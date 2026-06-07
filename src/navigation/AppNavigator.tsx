import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useAppStore } from '../store/useAppStore';

import { LoginScreen } from '../screens/LoginScreen';
import { DashboardScreen } from '../screens/DashboardScreen';
import { InventoryScreen } from '../screens/InventoryScreen';
import { SubstitutionsScreen } from '../screens/SubstitutionsScreen';
import { RouteScreen } from '../screens/RouteScreen';
import { MoreScreen } from '../screens/MoreScreen';
import { IncidentsScreen } from '../screens/IncidentsScreen';
import { PredictionsScreen } from '../screens/PredictionsScreen';
import { HelpScreen } from '../screens/HelpScreen';
import { BottomTabBar } from '../components/BottomTabBar';

export type AuthStackParamList = { Login: undefined };
export type MoreStackParamList = { MoreMain: undefined; Incidentes: undefined; Predicciones: undefined; Ayuda: undefined };
export type AppTabParamList = { Inicio: undefined; Inventario: undefined; Sustituciones: undefined; Ruta: undefined; Más: undefined };

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const MoreStack = createNativeStackNavigator<MoreStackParamList>();
const Tab = createBottomTabNavigator<AppTabParamList>();

const MoreTabStack = () => (
  <MoreStack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
    <MoreStack.Screen name="MoreMain" component={MoreScreen} />
    <MoreStack.Screen name="Incidentes" component={IncidentsScreen} />
    <MoreStack.Screen name="Predicciones" component={PredictionsScreen} />
    <MoreStack.Screen name="Ayuda" component={HelpScreen} />
  </MoreStack.Navigator>
);

export const AppNavigator = () => {
  const isLoggedIn = useAppStore((state) => state.user.isLoggedIn);

  return (
    <>
      {!isLoggedIn ? (
        <AuthStack.Navigator screenOptions={{ headerShown: false, animation: 'fade' }}>
          <AuthStack.Screen name="Login" component={LoginScreen} />
        </AuthStack.Navigator>
      ) : (
        <Tab.Navigator tabBar={(props) => <BottomTabBar {...props} />} screenOptions={{ headerShown: false }}>
          <Tab.Screen name="Inicio" component={DashboardScreen} />
          <Tab.Screen name="Inventario" component={InventoryScreen} />
          <Tab.Screen name="Sustituciones" component={SubstitutionsScreen} />
          <Tab.Screen name="Ruta" component={RouteScreen} />
          <Tab.Screen name="Más" component={MoreTabStack} />
        </Tab.Navigator>
      )}
    </>
  );
};
