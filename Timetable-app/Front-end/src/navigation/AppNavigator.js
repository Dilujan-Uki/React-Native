// src/navigation/AppNavigator.js
// Controls which screen the user sees based on login status

import React from "react";
import { View, ActivityIndicator } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";

import { useAuth } from "../context/AuthContext";

import LoginScreen from "../screens/LoginScreen";
import RegisterScreen from "../screens/RegisterScreen";
import TimetableScreen from "../screens/TimetableScreen";
import ManageScreen from "../screens/ManageScreen";

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// ─────────────────────────────────────────
// Bottom Tab Navigator (shown after login)
// ─────────────────────────────────────────
function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarStyle: {
          backgroundColor: "#1a1a2e",
          borderTopColor: "#4a4a8a",
        },
        tabBarActiveTintColor: "#7c83fd",
        tabBarInactiveTintColor: "#888",
        headerStyle: { backgroundColor: "#1a1a2e" },
        headerTintColor: "#fff",
        headerTitleStyle: { fontWeight: "bold" },
      }}
    >
      <Tab.Screen
        name="Timetable"
        component={TimetableScreen}
        options={{
          title: "My Timetable",
          tabBarLabel: "Timetable",
          tabBarIcon: ({ color }) => (
            // Simple calendar icon using text emoji
            <View><ActivityIndicator color={color} size="small" /></View>
          ),
        }}
      />
      <Tab.Screen
        name="Manage"
        component={ManageScreen}
        options={{
          title: "Manage Subjects",
          tabBarLabel: "Manage",
        }}
      />
    </Tab.Navigator>
  );
}

// ─────────────────────────────────────────
// Auth Stack (shown when not logged in)
// ─────────────────────────────────────────
function AuthStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: "#1a1a2e" },
        headerTintColor: "#fff",
        contentStyle: { backgroundColor: "#0f0f23" },
      }}
    >
      <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Register" component={RegisterScreen} options={{ title: "Create Account" }} />
    </Stack.Navigator>
  );
}

// ─────────────────────────────────────────
// Root Navigator
// Decides whether to show Auth or Main screens
// ─────────────────────────────────────────
export default function AppNavigator() {
  const { user, loading } = useAuth();

  // Show loading spinner while checking stored login
  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#0f0f23" }}>
        <ActivityIndicator size="large" color="#7c83fd" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {/* If user is logged in → show main app; otherwise → show login/register */}
      {user ? <MainTabs /> : <AuthStack />}
    </NavigationContainer>
  );
}