// Displays a single subject entry in the timetable
// FIX: renamed from subjectCrad.js → SubjectCard.jsx

import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { deleteSubject } from "../api/client";

// Format time from "09:00:00" → "9:00 AM"
const formatTime = (timeStr) => {
  if (!timeStr) return "";
  const [hours, minutes] = timeStr.split(":");
  const h        = parseInt(hours, 10);
  const ampm     = h >= 12 ? "PM" : "AM";
  const displayH = h % 12 || 12;
  return `${displayH}:${minutes} ${ampm}`;
};

export default function SubjectCard({ subject, onDeleted }) {

  const handleDelete = () => {
    Alert.alert(
      "Remove Subject",
      `Remove "${subject.subject_name}" from ${subject.day}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteSubject(subject.id);
              onDeleted(subject.id);
            } catch (err) {
              Alert.alert("Error", "Could not remove subject. Please try again.");
            }
          },
        },
      ]
    );
  };

  return (
    <View style={styles.card}>
      <View style={styles.accent} />

      <View style={styles.content}>
        <Text style={styles.subjectName}>{subject.subject_name}</Text>
        <Text style={styles.time}>
          🕐 {formatTime(subject.start_time)} — {formatTime(subject.end_time)}
        </Text>
        <View style={styles.detailsRow}>
          {subject.room         && <Text style={styles.detail}> Room {subject.room}</Text>}
          {subject.teacher_name && <Text style={styles.detail}> Teacher {subject.teacher_name}</Text>}
        </View>
      </View>

      <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
        <Text style={styles.deleteText}>✕</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#1a1a2e",
    borderRadius: 12,
    marginBottom: 10,
    flexDirection: "row",
    overflow: "hidden",
  },
  accent: {
    width: 5,
    backgroundColor: "#7c83fd",
  },
  content: {
    flex: 1,
    padding: 14,
  },
  subjectName: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "700",
    marginBottom: 4,
  },
  time: {
    color: "#7c83fd",
    fontSize: 13,
    marginBottom: 6,
  },
  detailsRow: {
    flexDirection: "row",
    gap: 16,
  },
  detail: {
    color: "#888",
    fontSize: 12,
  },
  deleteButton: {
    padding: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  deleteText: {
    color: "#ff6b6b",
    fontSize: 16,
    fontWeight: "bold",
  },
});