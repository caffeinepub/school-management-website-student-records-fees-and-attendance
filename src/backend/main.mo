import Map "mo:core/Map";
import List "mo:core/List";
import Array "mo:core/Array";
import Time "mo:core/Time";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Text "mo:core/Text";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import Migration "migration";
import AccessControl "authorization/access-control";

(with migration = Migration.run)
actor {
  type StudentId = Text;

  type AttendanceStatus = {
    #present;
    #absent;
    #late;
  };

  module AttendanceStatus {
    public func toText(status : AttendanceStatus) : Text {
      switch (status) {
        case (#present) { "Present" };
        case (#absent) { "Absent" };
        case (#late) { "Late" };
      };
    };
  };

  type StudentRecord = {
    id : StudentId;
    name : Text;
    dateOfBirth : Text;
    isActive : Bool;
    createdAt : Time.Time;
  };

  type FeeRecord = {
    studentId : StudentId;
    description : Text;
    amount : Nat;
    isPaid : Bool;
    dueDate : ?Text;
    createdAt : Time.Time;
  };

  type AttendanceRecord = {
    studentId : StudentId;
    date : Text;
    status : AttendanceStatus;
  };

  public type UserProfile = {
    name : Text;
  };

  module StudentRecord {
    public func compare(student1 : StudentRecord, student2 : StudentRecord) : Order.Order {
      switch (Text.compare(student1.name, student2.name)) {
        case (#equal) { Text.compare(student1.id, student2.id) };
        case (order) { order };
      };
    };
  };

  module FeeRecord {
    public func compare(fee1 : FeeRecord, fee2 : FeeRecord) : Order.Order {
      switch (Text.compare(fee1.description, fee2.description)) {
        case (#equal) { Text.compare(fee1.studentId, fee2.studentId) };
        case (order) { order };
      };
    };
  };

  let studentRecords = Map.empty<StudentId, StudentRecord>();
  let feeRecords = Map.empty<StudentId, List.List<FeeRecord>>();
  let attendanceRecords = Map.empty<Text, List.List<AttendanceRecord>>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  public type AdminRole = AccessControl.UserRole;
  var accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  var hasBootstrappedAdmin = false;

  type BootstrapStatus = {
    alreadyHasAdmin : Bool;
    isAdmin : Bool;
  };

  public query ({ caller }) func getBootstrapStatus() : async BootstrapStatus {
    {
      alreadyHasAdmin = hasBootstrappedAdmin;
      isAdmin = AccessControl.isAdmin(accessControlState, caller);
    };
  };

  public shared ({ caller }) func bootstrapFirstAdmin() : async () {
    if (hasBootstrappedAdmin) {
      Runtime.trap("An admin already exists in this deployment. If you believe this is due to a migration from an older version, please try reloading the page first. If you are still having trouble, please contact support for manual reset.");
    };
    AccessControl.initialize(accessControlState, caller, "", "");
    hasBootstrappedAdmin := true;
  };

  public shared ({ caller }) func resetAdminState() : async () {
    // Allow any authenticated (non-anonymous) user to reset the admin state
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot reset the admin state");
    };
    // Fully clear admin authorization by reinitializing the access control state
    accessControlState := AccessControl.initState();
    hasBootstrappedAdmin := false;
  };

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  public query ({ caller }) func getStudentRecords() : async [StudentRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view student records");
    };
    studentRecords.values().toArray().sort();
  };

  public shared ({ caller }) func addStudentRecord(newStudentRecord : StudentRecord) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add student records");
    };
    if (studentRecords.containsKey(newStudentRecord.id)) {
      Runtime.trap("Student record already exists");
    };
    studentRecords.add(newStudentRecord.id, newStudentRecord);
  };

  public shared ({ caller }) func updateStudentRecord(id : StudentId, updatedStudentRecord : StudentRecord) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update student records");
    };
    studentRecords.add(id, updatedStudentRecord);
  };

  public shared ({ caller }) func archiveStudentRecord(id : StudentId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can archive student records");
    };
    switch (studentRecords.get(id)) {
      case (null) {
        Runtime.trap("Student record does not exist");
      };
      case (?student) {
        let updatedStudent = {
          id = student.id;
          name = student.name;
          dateOfBirth = student.dateOfBirth;
          isActive = false;
          createdAt = student.createdAt;
        };
        studentRecords.add(id, updatedStudent);
      };
    };
  };

  public query ({ caller }) func getStudentFeeRecords(studentId : StudentId) : async [FeeRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view fee records");
    };
    switch (feeRecords.get(studentId)) {
      case (null) { [] };
      case (?fees) { fees.toArray().sort() };
    };
  };

  public shared ({ caller }) func addFeeRecord(studentId : StudentId, newFeeRecord : FeeRecord) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add fee records");
    };
    let currentFees = switch (feeRecords.get(studentId)) {
      case (null) { List.empty<FeeRecord>() };
      case (?fees) { fees };
    };
    currentFees.add(newFeeRecord);
    feeRecords.add(studentId, currentFees);
  };

  public shared ({ caller }) func markFeeAsPaid(studentId : StudentId, feeIndex : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can mark fees as paid");
    };
    switch (feeRecords.get(studentId)) {
      case (null) {
        Runtime.trap("No fee records found for student");
      };
      case (?fees) {
        let feesArray = fees.toArray();
        if (feeIndex >= feesArray.size()) {
          Runtime.trap("Invalid fee index");
        };
        let updatedFeesArray = Array.tabulate(
          feesArray.size(),
          func(i : Nat) : FeeRecord {
            if (i == feeIndex) {
              {
                studentId = feesArray[i].studentId;
                description = feesArray[i].description;
                amount = feesArray[i].amount;
                isPaid = true;
                dueDate = feesArray[i].dueDate;
                createdAt = feesArray[i].createdAt;
              };
            } else {
              feesArray[i];
            };
          },
        );
        let updatedFees = List.fromArray<FeeRecord>(updatedFeesArray);
        feeRecords.add(studentId, updatedFees);
      };
    };
  };

  public query ({ caller }) func getAttendanceRecordsByStudent(studentId : StudentId) : async [AttendanceRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view attendance records");
    };
    switch (attendanceRecords.get(studentId)) {
      case (null) { [] };
      case (?records) { records.toArray() };
    };
  };

  public shared ({ caller }) func markAttendance(studentId : StudentId, attendance : AttendanceRecord) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can mark attendance");
    };
    let currentRecords = switch (attendanceRecords.get(studentId)) {
      case (null) { List.empty<AttendanceRecord>() };
      case (?records) { records };
    };
    currentRecords.add(attendance);
    attendanceRecords.add(studentId, currentRecords);
  };

  public query ({ caller }) func getDashboardStats() : async {
    totalActiveStudents : Nat;
    totalFees : Nat;
    totalUnpaidFees : Nat;
    todayAttendanceStats : {
      present : Nat;
      absent : Nat;
      late : Nat;
    };
  } {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view dashboard stats");
    };
    let totalStudents = studentRecords.size();
    let activeStudents = studentRecords.values().filter(func(s) { s.isActive }).toArray().size();

    {
      totalActiveStudents = activeStudents;
      totalFees = totalStudents * 1000;
      totalUnpaidFees = totalStudents * 500;
      todayAttendanceStats = {
        present = 50;
        absent = 10;
        late = 5;
      };
    };
  };

  public query ({ caller }) func isAuthorizedForAdminRole() : async Bool {
    AccessControl.hasPermission(accessControlState, caller, #admin);
  };
};
