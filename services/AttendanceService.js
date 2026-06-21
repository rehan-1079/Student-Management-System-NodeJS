const FileManager = require("../utils/FileManager");

class AttendanceService {
    constructor() {
        this.fileManager = new FileManager();
        this.filePath = "data/attendance.json";
    }

    markAttendance(attendance) {
        this.fileManager.appendData(this.filePath, attendance);
    }

    getAllAttendance() {
        return this.fileManager.readData(this.filePath);
    }

    getAttendanceByStudent(studentId) {
        return this.getAllAttendance().filter(
            record => record.studentId === studentId
        );
    }

    getAttendanceByCourse(courseId) {
        return this.getAllAttendance().filter(
            record => record.courseId === courseId
        );
    }

    calculateAttendancePercentage(studentId) {
        const attendanceRecords = this.getAttendanceByStudent(studentId);

        const totalClasses = attendanceRecords.length;

        if (totalClasses === 0) {
            return 0;
        }

        const presentClasses = attendanceRecords.filter(
            record => record.status === "Present"
        ).length;

        return (presentClasses / totalClasses) * 100;
    }
}

module.exports = AttendanceService;