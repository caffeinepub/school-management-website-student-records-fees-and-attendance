import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface FeeRecord {
    studentId: StudentId;
    createdAt: Time;
    dueDate?: string;
    description: string;
    isPaid: boolean;
    amount: bigint;
}
export type Time = bigint;
export interface BootstrapStatus {
    isAdmin: boolean;
    alreadyHasAdmin: boolean;
}
export interface AttendanceRecord {
    status: AttendanceStatus;
    studentId: StudentId;
    date: string;
}
export interface StudentRecord {
    id: StudentId;
    dateOfBirth: string;
    name: string;
    createdAt: Time;
    isActive: boolean;
}
export type StudentId = string;
export interface UserProfile {
    name: string;
}
export enum AttendanceStatus {
    present = "present",
    late = "late",
    absent = "absent"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addFeeRecord(studentId: StudentId, newFeeRecord: FeeRecord): Promise<void>;
    addStudentRecord(newStudentRecord: StudentRecord): Promise<void>;
    archiveStudentRecord(id: StudentId): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    bootstrapFirstAdmin(): Promise<void>;
    getAttendanceRecordsByStudent(studentId: StudentId): Promise<Array<AttendanceRecord>>;
    getBootstrapStatus(): Promise<BootstrapStatus>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getDashboardStats(): Promise<{
        totalFees: bigint;
        todayAttendanceStats: {
            present: bigint;
            late: bigint;
            absent: bigint;
        };
        totalUnpaidFees: bigint;
        totalActiveStudents: bigint;
    }>;
    getStudentFeeRecords(studentId: StudentId): Promise<Array<FeeRecord>>;
    getStudentRecords(): Promise<Array<StudentRecord>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isAuthorizedForAdminRole(): Promise<boolean>;
    isCallerAdmin(): Promise<boolean>;
    markAttendance(studentId: StudentId, attendance: AttendanceRecord): Promise<void>;
    markFeeAsPaid(studentId: StudentId, feeIndex: bigint): Promise<void>;
    resetAdminState(): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateStudentRecord(id: StudentId, updatedStudentRecord: StudentRecord): Promise<void>;
}
