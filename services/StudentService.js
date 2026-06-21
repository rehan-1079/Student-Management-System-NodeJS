const FileManager = require("../utils/FileManager");
const Validator = require("../utils/Validator");

class StudentService {
    constructor() {
        this.fileManager = new FileManager();
        this.validator = new Validator();
        this.filePath = "data/students.json";
    }

    addStudent(student) {
        if (!this.validator.validateRequiredFields(student)) {
            throw new Error("All fields are required");
        }

        if (!this.validator.validateEmail(student.email)) {
            throw new Error("Invalid email format");
        }

        if (!this.validator.validateStudentId(student.studentId)) {
            throw new Error("Invalid student ID");
        }

        const existingStudent =
            this.getStudentById(student.studentId);

        if (existingStudent) {
            throw new Error("Student ID already exists");
        }

        const existingEmail = this.getAllStudents().find(
            s => s.email === student.email
        );

        if (existingEmail) {
            throw new Error("Email already exists");
        }

        this.fileManager.appendData(this.filePath, student);
    }
    getAllStudents() {
        return this.fileManager.readData(this.filePath);
    }

    getStudentById(studentId) {
        return this.getAllStudents().find(
            student => student.studentId === studentId
        );
    }

    updateStudent(studentId, updatedData) {
        const students = this.getAllStudents();

        const updatedStudents = students.map(student =>
            student.studentId === studentId
                ? { ...student, ...updatedData }
                : student
        );

        this.fileManager.writeData(this.filePath, updatedStudents);
    }

    deleteStudent(studentId) {
        this.fileManager.deleteData(
            this.filePath,
            "studentId",
            studentId
        );
    }

    searchStudent(keyword) {
        const students = this.getAllStudents();
        const searchTerm = keyword.toLowerCase();

        return students.filter(student =>
            student.firstName.toLowerCase().includes(searchTerm) ||
            student.lastName.toLowerCase().includes(searchTerm) ||
            student.studentId.toLowerCase().includes(searchTerm) ||
            student.email.toLowerCase().includes(searchTerm) ||
            student.department.toLowerCase().includes(searchTerm)
        );
    }
}

module.exports = StudentService;