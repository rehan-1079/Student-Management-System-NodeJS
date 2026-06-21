class Attendance{
    constructor(attendanceId,studentId,courseId,status){
        this.attendanceId = attendanceId;
        this.studentId = studentId;
        this.courseId = courseId;
        this.date = new Date();
        this.status = status;
    }
}

module.exports = Attendance;