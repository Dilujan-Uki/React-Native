// Main timetable view with day tabs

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

const DAY_SHORT = {
  Monday:    "Mon",
  Tuesday:   "Tue",
  Wednesday: "Wed",
  Thursday:  "Thu",
  Friday:    "Fri",
  Saturday:  "Sat",
  Sunday:    "Sun",
};

const getTodayName = () => {
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  return days[new Date().getDay()];
};

export default function TimetableScreen() {
  const { user, logout } = useAuth();

  const [timetable, setTimetable]   = useState({});
  const [selectedDay, setSelectedDay] = useState(getTodayName());
  const [loading, setLoading]       = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Reload every time the screen comes into focus (e.g. after adding a subject)
  useFocusEffect(
    useCallback(() => {
      loadTimetable();
    }, [])
  );

  // Keep selectedDay in sync if the day changes while app is open
  useEffect(() => {
    setSelectedDay(getTodayName());
  }, []);

  const loadTimetable = async () => {
    console.log("[Timetable] Fetching data...");
    setLoading(true);
    try {
      const response = await getTimetable();
      console.log("[Timetable] Data received:", Object.keys(response.data.timetable).length, "days");
      setTimetable(response.data.timetable);
    } catch (err) {
      console.error("[Timetable] Load error:", err.message);
      const errorMsg = err.response?.data?.error ?? err.message ?? "Unknown error";
      Alert.alert(
        "Load Failed",
        `Could not load your timetable.\n\nError: ${errorMsg}\n\nCheck your server at http://192.168.1.36:3000`
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadTimetable();
  };

  const handleSubjectDeleted = (deletedId) => {
    setTimetable((prev) => {
      const updated = { ...prev };
      for (const day of Object.keys(updated)) {
        updated[day] = updated[day].filter((s) => s.id !== deletedId);
      }
      return updated;
    });
  };

  const todaySubjects = timetable[selectedDay] ?? [];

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

      {/* Greeting + logout */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hello, {user?.name?.split(" ")[0]} 👋</Text>
          <Text style={styles.role}>
            {user?.role === "teacher" ? "👨‍🏫 Teacher" : "🎓 Student"}
          </Text>
        </View>
        <TouchableOpacity onPress={logout} style={styles.logoutBtn}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Day tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.tabsScroll}
        contentContainerStyle={styles.tabsContent}
      >
        {DAYS.map((day) => {
          const isSelected    = selectedDay === day;
          const isToday       = day === getTodayName();
          const subjectCount  = timetable[day]?.length ?? 0;

          return (
            <TouchableOpacity
              key={day}
              style={[styles.tab, isSelected && styles.tabActive]}
              onPress={() => setSelectedDay(day)}
            >
              <Text style={[styles.tabText, isSelected && styles.tabTextActive]}>
                {DAY_SHORT[day]}
              </Text>
              {subjectCount > 0 && (
                <View style={[styles.dot, isSelected && styles.dotActive]}>
                  <Text style={styles.dotText}>{subjectCount}</Text>
                </View>
              )}
              {isToday && <View style={styles.todayDot} />}
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Subject list */}
      <ScrollView
        style={styles.subjectList}
        contentContainerStyle={styles.subjectListContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#7c83fd" />
        }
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