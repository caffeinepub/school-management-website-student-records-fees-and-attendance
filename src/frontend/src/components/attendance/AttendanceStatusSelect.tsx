import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AttendanceStatus } from '../../backend';

interface AttendanceStatusSelectProps {
  value?: AttendanceStatus;
  onChange: (status: AttendanceStatus) => void;
}

export default function AttendanceStatusSelect({ value, onChange }: AttendanceStatusSelectProps) {
  return (
    <Select
      value={value}
      onValueChange={(val) => onChange(val as AttendanceStatus)}
    >
      <SelectTrigger className="w-[140px]">
        <SelectValue placeholder="Select status" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={AttendanceStatus.present}>Present</SelectItem>
        <SelectItem value={AttendanceStatus.late}>Late</SelectItem>
        <SelectItem value={AttendanceStatus.absent}>Absent</SelectItem>
      </SelectContent>
    </Select>
  );
}
