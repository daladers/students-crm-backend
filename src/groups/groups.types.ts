export interface ActiveGroupRow {
  id: string;
  name: string;
  start_date: Date;
  created_at: Date;
  student_count: bigint;
}

export interface ActiveGroup {
  id: string;
  name: string;
  startDate: Date;
  createdAt: Date;
  studentCount: number;
}
