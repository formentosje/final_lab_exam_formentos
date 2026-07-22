import axios from 'axios';

const host = '192.168.50.87';

const API_BASE_URL = `http://${host}/final_lab_exam_formentos/api/api.php`;

export type Student = {
  id: number;
  name: string;
  course: string;
  year_level: string;
};

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
});

export async function fetchStudents(): Promise<Student[]> {
  const { data } = await api.get<Student[]>('');
  return data;
}

export async function createStudent(student: Omit<Student, 'id'>): Promise<Student> {
  const { data } = await api.post<Student>('', student);
  return data;
}

export async function updateStudent(id: number, student: Omit<Student, 'id'>): Promise<Student> {
  const { data } = await api.put<Student>('', student, { params: { id } });
  return data;
}

export async function deleteStudent(id: number): Promise<void> {
  await api.delete('', { params: { id } });
}
