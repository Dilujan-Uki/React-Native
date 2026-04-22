// src/components/SubjectCard.js
// Displays a single subject entry in the timetable

import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { deleteSubject } from "../api/client";

export default function SubjectCard({ subject, onDeleted }) {
  const handleDelete = () => {
    // Ask for confirmation before deleting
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
              onDeleted(subject.id); // Tell parent to remove it from list
            } catch (err) {
              Alert.alert("Error", "Could not remove subject. Please try again.");
            }
          },
        },
      ]
    );
  };

  // Format time from "09:00:00" to "9:00 AM"
  const formatTime = (timeStr) => {
    if (!timeStr) return "";
    const [hours, minutes] = timeStr.split(":");
    const h = parseInt(hours);
    const ampm = h >= 12 ? "PM" : "AM";
    const displayHour = h % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  return (
    <View style={styles.card}>
      {/* Left color accent bar */}
      <View style={styles.accent} />

      <View style={styles.content}>
        {/* Subject name */}
        <Text style={styles.subjectName}>{subject.subject_name}</Text>

        {/* Time row */}
        <Text style={styles.time}>
          🕐 {formatTime(subject.start_time)} — {formatTime(subject.end_time)}
        </Text>

        {/* Optional details row */}
        <View style={styles.detailsRow}>
          {subject.room && (
            <Text style={styles.detail}>📍 Room {subject.room}</Text>
          )}
          {subject.teacher_name && (
            <Text style={styles.detail}>👨‍🏫 {subject.teacher_name}</Text>
          )}
        </View>
      </View>

      {/* Delete button */}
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