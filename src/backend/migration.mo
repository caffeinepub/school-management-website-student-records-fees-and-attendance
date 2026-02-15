import Map "mo:core/Map";
import List "mo:core/List";
import Time "mo:core/Time";
import Principal "mo:core/Principal";
import AccessControl "authorization/access-control";

module {
  type StudentId = Text;

  type AttendanceStatus = {
    #present;
    #absent;
    #late;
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

  type UserProfile = {
    name : Text;
  };

  type OldActor = {
    studentRecords : Map.Map<StudentId, StudentRecord>;
    feeRecords : Map.Map<StudentId, List.List<FeeRecord>>;
    attendanceRecords : Map.Map<Text, List.List<AttendanceRecord>>;
    userProfiles : Map.Map<Principal, UserProfile>;
    accessControlState : AccessControl.AccessControlState;
    hasBootstrappedAdmin : Bool;
  };

  type NewActor = OldActor;

  public func run(old : OldActor) : NewActor {
    {
      old with
      accessControlState = AccessControl.initState();
      hasBootstrappedAdmin = false
    };
  };
};
