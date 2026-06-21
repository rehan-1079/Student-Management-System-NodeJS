const FileManager = require("../utils/FileManager");

class CourseService {
    constructor() {
        this.fileManager = new FileManager();
        this.filePath = "data/courses.json";
    }

    addCourse(course) {
        this.fileManager.appendData(this.filePath, course);
    }

    getAllCourses() {
        return this.fileManager.readData(this.filePath);
    }

    getCourseById(courseId) {
        const courses = this.getAllCourses();

        return courses.find(
            course => course.courseId === courseId
        );
    }

    updateCourse(courseId, updatedData) {
        const courses = this.getAllCourses();

        const updatedCourses = courses.map(course =>
            course.courseId === courseId
                ? { ...course, ...updatedData }
                : course
        );

        this.fileManager.writeData(this.filePath, updatedCourses);
    }

    deleteCourse(courseId) {
        this.fileManager.deleteData(
            this.filePath,
            "courseId",
            courseId
        );
    }

    assignStudentToCourse(studentId, courseId) {
        const courses = this.getAllCourses();

        const updatedCourses = courses.map(course => {
            if (course.courseId === courseId) {

                if (!course.enrolledStudents) {
                    course.enrolledStudents = [];
                }

                if (course.enrolledStudents.includes(studentId)) {
                    throw new Error(
                        "Student already enrolled in this course"
                    );
                }

                course.enrolledStudents.push(studentId);
            }

            return course;
        });

        this.fileManager.writeData(
            this.filePath,
            updatedCourses
        );
    }
}

module.exports = CourseService;