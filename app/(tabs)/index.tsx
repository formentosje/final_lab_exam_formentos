import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
} from "react-native";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useThemeColor } from "@/hooks/use-theme-color";
import {
  createStudent,
  deleteStudent,
  fetchStudents,
  updateStudent,
  type Student,
} from "@/services/api";

export default function HomeScreen() {
  const [name, setName] = useState("");
  const [course, setCourse] = useState("");
  const [yearLevel, setYearLevel] = useState("");
  const [students, setStudents] = useState<Student[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const tint = useThemeColor({}, "tint");
  const textColor = useThemeColor({}, "text");
  const borderColor = useThemeColor({ light: "#ccc", dark: "#444" }, "text");

  useEffect(() => {
    loadStudents();
  }, []);

  async function loadStudents() {
    try {
      setLoading(true);
      const data = await fetchStudents();
      setStudents(data);
    } catch (e: any) {
      const message = e?.message || e?.toString() || "Unknown error";
      Alert.alert("Error", `Failed to load students\n\n${message}`);
    } finally {
      setLoading(false);
    }
  }

  async function handleAddOrUpdate() {
    if (!name.trim() || !course.trim() || !yearLevel.trim()) return;

    try {
      if (editingId !== null) {
        await updateStudent(editingId, {
          name: name.trim(),
          course: course.trim(),
          year_level: yearLevel.trim(),
        });
        setEditingId(null);
        Alert.alert("Success", "Student updated successfully");
      } else {
        await createStudent({
          name: name.trim(),
          course: course.trim(),
          year_level: yearLevel.trim(),
        });
        Alert.alert("Success", "Student added successfully");
      }

      setName("");
      setCourse("");
      setYearLevel("");
      await loadStudents();
    } catch (e: any) {
      const message = e?.message || e?.toString() || "Unknown error";
      Alert.alert("Error", `Failed to save student\n\n${message}`);
    }
  }

  function handleEdit(student: Student) {
    setName(student.name);
    setCourse(student.course);
    setYearLevel(student.year_level);
    setEditingId(student.id);
  }

  function handleDelete(id: number) {
    Alert.alert(
      "Confirm Delete",
      "Are you sure you want to delete this student?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteStudent(id);
              if (editingId === id) {
                setEditingId(null);
                setName("");
                setCourse("");
                setYearLevel("");
              }
              await loadStudents();
              Alert.alert("Success", "Student deleted successfully");
            } catch (e: any) {
              const message = e?.message || e?.toString() || "Unknown error";
              Alert.alert("Error", `Failed to delete student\n\n${message}`);
            }
          },
        },
      ],
    );
  }

  return (
    <ThemedView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <ThemedText type="title" style={styles.header}>
          STUDENT MANAGEMENT SYSTEM
        </ThemedText>

        <ThemedView style={styles.form}>
          <ThemedView style={styles.field}>
            <ThemedText type="defaultSemiBold">Name</ThemedText>
            <TextInput
              style={[styles.input, { color: textColor, borderColor }]}
              value={name}
              onChangeText={setName}
              placeholder="Enter name"
              placeholderTextColor="#999"
            />
          </ThemedView>

          <ThemedView style={styles.field}>
            <ThemedText type="defaultSemiBold">Course</ThemedText>
            <TextInput
              style={[styles.input, { color: textColor, borderColor }]}
              value={course}
              onChangeText={setCourse}
              placeholder="Enter course"
              placeholderTextColor="#999"
            />
          </ThemedView>

          <ThemedView style={styles.field}>
            <ThemedText type="defaultSemiBold">Year Level</ThemedText>
            <TextInput
              style={[styles.input, { color: textColor, borderColor }]}
              value={yearLevel}
              onChangeText={setYearLevel}
              placeholder="Enter year level"
              placeholderTextColor="#999"
            />
          </ThemedView>

          <Pressable
            style={({ pressed }) => [
              styles.button,
              { backgroundColor: tint },
              pressed && styles.buttonPressed,
            ]}
            onPress={handleAddOrUpdate}
          >
            <ThemedText style={styles.buttonText}>
              {editingId !== null ? "Update Student" : "Add Student"}
            </ThemedText>
          </Pressable>
        </ThemedView>

        {loading ? (
          <ActivityIndicator size="large" color={tint} style={styles.loader} />
        ) : (
          <ThemedView style={styles.table}>
            <ThemedView style={[styles.tableHeader, { borderColor }]}>
              <ThemedText style={[styles.colName, styles.headerText]}>
                Name
              </ThemedText>
              <ThemedText style={[styles.colCourse, styles.headerText]}>
                Course
              </ThemedText>
              <ThemedText style={[styles.colYear, styles.headerText]}>
                Year Level
              </ThemedText>
              <ThemedText style={[styles.colActions, styles.headerText]}>
                Actions
              </ThemedText>
            </ThemedView>

            <FlatList
              data={students}
              keyExtractor={(item) => item.id.toString()}
              scrollEnabled={false}
              renderItem={({ item }) => (
                <ThemedView style={[styles.tableRow, { borderColor }]}>
                  <ThemedText style={styles.colName}>{item.name}</ThemedText>
                  <ThemedText style={styles.colCourse}>
                    {item.course}
                  </ThemedText>
                  <ThemedText style={styles.colYear}>
                    {item.year_level}
                  </ThemedText>
                  <ThemedView style={styles.colActions}>
                    <Pressable
                      style={({ pressed }) => [
                        styles.actionBtn,
                        { backgroundColor: tint },
                        pressed && styles.buttonPressed,
                      ]}
                      onPress={() => handleEdit(item)}
                    >
                      <ThemedText style={styles.actionBtnText}>Edit</ThemedText>
                    </Pressable>
                    <Pressable
                      style={({ pressed }) => [
                        styles.actionBtn,
                        styles.deleteBtn,
                        pressed && styles.buttonPressed,
                      ]}
                      onPress={() => handleDelete(item.id)}
                    >
                      <ThemedText style={styles.actionBtnText}>
                        Delete
                      </ThemedText>
                    </Pressable>
                  </ThemedView>
                </ThemedView>
              )}
              ListEmptyComponent={
                <ThemedView style={styles.emptyRow}>
                  <ThemedText style={styles.emptyText}>
                    No students found.
                  </ThemedText>
                </ThemedView>
              }
            />
          </ThemedView>
        )}
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 60,
  },
  scroll: {
    padding: 16,
    paddingBottom: 40,
  },
  header: {
    textAlign: "center",
    marginBottom: 24,
  },
  form: {
    gap: 12,
    marginBottom: 24,
  },
  field: {
    gap: 4,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  },
  loader: {
    marginTop: 40,
  },
  button: {
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 4,
  },
  buttonPressed: {
    opacity: 0.8,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  table: {
    borderRadius: 8,
    overflow: "hidden",
  },
  tableHeader: {
    flexDirection: "row",
    borderBottomWidth: 2,
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  headerText: {
    fontWeight: "bold",
    fontSize: 14,
  },
  tableRow: {
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  colName: {
    flex: 2,
    fontSize: 14,
  },
  colCourse: {
    flex: 2,
    fontSize: 14,
  },
  colYear: {
    flex: 1.5,
    fontSize: 14,
  },
  colActions: {
    flex: 2,
    flexDirection: "row",
    gap: 6,
  },
  actionBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  deleteBtn: {
    backgroundColor: "#e74c3c",
  },
  actionBtnText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "600",
  },
  emptyRow: {
    paddingVertical: 20,
    alignItems: "center",
  },
  emptyText: {
    fontStyle: "italic",
    opacity: 0.6,
  },
});
