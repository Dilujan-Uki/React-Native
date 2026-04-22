// src/screens/TimetableScreen.js
// Main timetable view with day tabs (Mon, Tue, Wed...)

import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { getTimetable } from "../api/client";
import { useAuth } from "../context/AuthContext";
import SubjectCard from "../components/SubjectCard";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

// Short version of day names for tabs
const DAY_SHORT = {
  Monday: "Mon",
  Tuesday: "Tue",
  Wednesday: "Wed",
  Thursday: "Thu",
  Friday: "Fri",
  Saturday: "Sat",
  Sunday: "Sun",
};

export default function TimetableScreen() {
  const { user, logout } = useAuth();

  const [timetable, setTimetable] = useState({}); // All subjects grouped by day
  const [selectedDay, setSelectedDay] = useState("Monday");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Get today's day name
  const getTodayName = () => {
    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    return days[new Date().getDay()];
  };

  // Load timetable when screen comes into focus (e.g., after adding a subject)
  useFocusEffect(
    useCallback(() => {
      loadTimetable();
    }, [])
  );

  // Set selected day to today on first load
  useEffect(() => {
    setSelectedDay(getTodayName());
  }, []);

  const loadTimetable = async () => {
    try {
      const response = await getTimetable();
      setTimetable(response.data.timetable);
    } catch (err) {
      Alert.alert("Error", "Could not load timetable. Check your connection.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Pull-to-refresh
  const onRefresh = () => {
    setRefreshing(true);
    loadTimetable();
  };

  // When a subject is deleted from SubjectCard, remove it from local state
  const handleSubjectDeleted = (deletedId) => {
    setTimetable((prev) => {
      const updated = { ...prev };
      Object.keys(updated).forEach((day) => {
        updated[day] = updated[day].filter((s) => s.id !== deletedId);
      });
      return updated;
    });
  };

  const todaySubjects = timetable[selectedDay] || [];

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#7c83fd" />
        <Text style={styles.loadingText}>Loading your timetable...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>

      {/* User greeting header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hello, {user?.name?.split(" ")[0]} 👋</Text>
          <Text style={styles.role}>{user?.role === "teacher" ? "👨‍🏫 Teacher" : "🎓 Student"}</Text>
        </View>
        <TouchableOpacity onPress={logout} style={styles.logoutBtn}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Day tabs (horizontal scroll) */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.tabsScroll}
        contentContainerStyle={styles.tabsContent}
      >
        {DAYS.map((day) => {
          const isSelected = selectedDay === day;
          const isToday = day === getTodayName();
          const subjectCount = timetable[day]?.length || 0;

          return (
            <TouchableOpacity
              key={day}
              style={[styles.tab, isSelected && styles.tabActive]}
              onPress={() => setSelectedDay(day)}
            >
              <Text style={[styles.tabText, isSelected && styles.tabTextActive]}>
                {DAY_SHORT[day]}
              </Text>
              {/* Show dot if there are subjects */}
              {subjectCount > 0 && (
                <View style={[styles.dot, isSelected && styles.dotActive]}>
                  <Text style={styles.dotText}>{subjectCount}</Text>
                </View>
              )}
              {/* Highlight today */}
              {isToday && <View style={styles.todayDot} />}
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Subject list for selected day */}
      <ScrollView
        style={styles.subjectList}
        contentContainerStyle={styles.subjectListContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#7c83fd" />}
      >
        <Text style={styles.dayTitle}>{selectedDay}</Text>

        {todaySubjects.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>📭</Text>
            <Text style={styles.emptyText}>No subjects on {selectedDay}</Text>
            <Text style={styles.emptySubText}>Go to Manage to add subjects</Text>
          </View>
        ) : (
          todaySubjects.map((subject) => (
            <SubjectCard
              key={subject.id}
              subject={subject}
              onDeleted={handleSubjectDeleted}
            />
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0f0f23",
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#0f0f23",
  },
  loadingText: {
    color: "#888",
    marginTop: 12,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  greeting: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
  },
  role: {
    color: "#888",
    fontSize: 13,
    marginTop: 2,
  },
  logoutBtn: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    backgroundColor: "#1a1a2e",
    borderRadius: 8,
  },
  logoutText: {
    color: "#ff6b6b",
    fontSize: 14,
    fontWeight: "600",
  },
  tabsScroll: {
    maxHeight: 70,
  },
  tabsContent: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
  },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: "#1a1a2e",
    alignItems: "center",
    minWidth: 54,
    position: "relative",
  },
  tabActive: {
    backgroundColor: "#7c83fd",
  },
  tabText: {
    color: "#888",
    fontSize: 14,
    fontWeight: "600",
  },
  tabTextActive: {
    color: "#fff",
  },
  dot: {
    position: "absolute",
    top: -4,
    right: -4,
    backgroundColor: "#333",
    borderRadius: 10,
    width: 18,
    height: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  dotActive: {
    backgroundColor: "#fff",
  },
  dotText: {
    fontSize: 10,
    color: "#7c83fd",
    fontWeight: "bold",
  },
  todayDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: "#ffd700",
    marginTop: 3,
  },
  subjectList: {
    flex: 1,
  },
  subjectListContent: {
    padding: 16,
    paddingBottom: 30,
  },
  dayTitle: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 16,
  },
  emptyState: {
    alignItems: "center",
    marginTop: 60,
  },
  emptyEmoji: {
    fontSize: 50,
    marginBottom: 12,
  },
  emptyText: {
    color: "#aaa",
    fontSize: 18,
    fontWeight: "600",
  },
  emptySubText: {
    color: "#555",
    fontSize: 14,
    marginTop: 6,
  },
});