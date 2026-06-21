class Course{
    constructor(courseId,courseName,creditHours,instructorName,semester){
        this.courseId = courseId;
        this.courseName = courseName;
        this.creditHours = creditHours;
        this.instructorName = instructorName;
        this.semester = semester;
        this.enrolledStudents = [];
        this.createdAt = new Date();
    }
}

module.exports = Course;
