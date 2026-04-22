// src/screens/ManageScreen.js
// Screen to add new subjects to the timetable

import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { addSubject } from "../api/client";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default function ManageScreen() {
  const [selectedDay, setSelectedDay] = useState("Monday");
  const [subjectName, setSubjectName] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [room, setRoom] = useState("");
  const [teacherName, setTeacherName] = useState("");
  const [loading, setLoading] = useState(false);

  // Validate time format (must be HH:MM like 09:30)
  const isValidTime = (time) => {
    const regex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
    return regex.test(time);
  };

  const handleAddSubject = async () => {
    if (!subjectName.trim()) {
      Alert.alert("Missing Info", "Please enter a subject name.");
      return;
    }

    if (!isValidTime(startTime) || !isValidTime(endTime)) {
      Alert.alert("Invalid Time", "Please enter times in HH:MM format.\nExample: 09:30 or 14:00");
      return;
    }

    setLoading(true);
    try {
      await addSubject({
        day: selectedDay,
        subject_name: subjectName.trim(),
        start_time: startTime,
        end_time: endTime,
        room: room.trim() || null,
        teacher_name: teacherName.trim() || null,
      });

      Alert.alert("✅ Success!", `${subjectName} added to ${selectedDay}!`);

      // Clear the form
      setSubjectName("");
      setStartTime("");
      setEndTime("");
      setRoom("");
      setTeacherName("");
    } catch (err) {
      const message = err.response?.data?.error || "Failed to add subject.";
      Alert.alert("Error", message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.pageTitle}>Add New Subject</Text>

        {/* Day selector */}
        <Text style={styles.sectionTitle}>Select Day</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.dayScroll}
          contentContainerStyle={styles.dayScrollContent}
        >
          {DAYS.map((day) => (
            <TouchableOpacity
              key={day}
              style={[styles.dayChip, selectedDay === day && styles.dayChipActive]}
              onPress={() => setSelectedDay(day)}
            >
              <Text style={[styles.dayChipText, selectedDay === day && styles.dayChipTextActive]}>
                {day}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Form fields */}
        <View style={styles.form}>
          {/* Subject Name */}
          <Text style={styles.label}>Subject Name *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Mathematics, Science"
            placeholderTextColor="#555"
            value={subjectName}
            onChangeText={setSubjectName}
          />

          {/* Time row */}
          <View style={styles.timeRow}>
            <View style={styles.timeField}>
              <Text style={styles.label}>Start Time *</Text>
              <TextInput
                style={styles.input}
                placeholder="09:00"
                placeholderTextColor="#555"
                value={startTime}
                onChangeText={setStartTime}
                keyboardType="numbers-and-punctuation"
                maxLength={5}
              />
            </View>
            <View style={styles.timeField}>
              <Text style={styles.label}>End Time *</Text>
              <TextInput
                style={styles.input}
                placeholder="10:30"
                placeholderTextColor="#555"
                value={endTime}
                onChangeText={setEndTime}
                keyboardType="numbers-and-punctuation"
                maxLength={5}
              />
            </View>
          </View>

          <Text style={styles.hint}>Use 24-hour format: 09:00, 14:30, etc.</Text>

          {/* Room (optional) */}
          <Text style={styles.label}>Room / Location (optional)</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Room 12, Science Lab"
            placeholderTextColor="#555"
            value={room}
            onChangeText={setRoom}
          />

          {/* Teacher name (optional) */}
          <Text style={styles.label}>Teacher Name (optional)</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Mr. Silva"
            placeholderTextColor="#555"
            value={teacherName}
            onChangeText={setTeacherName}
          />

          {/* Submit */}
          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleAddSubject}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>+ Add to {selectedDay}</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Info note */}
        <View style={styles.infoBox}>
          <Text style={styles.infoText}>
            💡 To remove a subject, go to the Timetable tab, find the subject,
            and tap the ✕ button on the right.
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0f0f23",
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  pageTitle: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
  },
  sectionTitle: {
    color: "#aaa",
    fontSize: 14,
    marginBottom: 10,
  },
  dayScroll: {
    marginBottom: 20,
  },
  dayScrollContent: {
    gap: 8,
  },
  dayChip: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: "#1a1a2e",
    borderWidth: 1,
    borderColor: "#333",
  },
  dayChipActive: {
    backgroundColor: "#7c83fd",
    borderColor: "#7c83fd",
  },
  dayChipText: {
    color: "#888",
    fontSize: 14,
    fontWeight: "600",
  },
  dayChipTextActive: {
    color: "#fff",
  },
  form: {
    backgroundColor: "#1a1a2e",
    borderRadius: 16,
    padding: 20,
  },
  label: {
    color: "#aaa",
    fontSize: 13,
    marginBottom: 6,
    marginTop: 14,
  },
  input: {
    backgroundColor: "#0f0f23",
    borderWidth: 1,
    borderColor: "#333",
    borderRadius: 10,
    padding: 13,
    color: "#fff",
    fontSize: 15,
  },
  timeRow: {
    flexDirection: "row",
    gap: 12,
  },
  timeField: {
    flex: 1,
  },
  hint: {
    color: "#555",
    fontSize: 12,
    marginTop: 4,
  },
  button: {
    backgroundColor: "#7c83fd",
    borderRadius: 10,
    padding: 16,
    alignItems: "center",
    marginTop: 24,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  infoBox: {
    marginTop: 20,
    padding: 16,
    backgroundColor: "#1a1a2e",
    borderRadius: 12,
    borderLeftWidth: 3,
    borderLeftColor: "#7c83fd",
  },
  infoText: {
    color: "#888",
    fontSize: 13,
    lineHeight: 20,
  },
});