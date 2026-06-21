const FileManager = require("../utils/FileManager");

class ResultService {
    constructor() {
        this.fileManager = new FileManager();
        this.filePath = "data/results.json";
    }

    addResult(result) {
        this.fileManager.appendData(this.filePath, result);
    }

    getAllResults() {
        return this.fileManager.readData(this.filePath);
    }

    getResultByStudent(studentId) {
        return this.getAllResults().filter(
            result => result.studentId === studentId
        );
    }

    calculateGrade(obtainedMarks, totalMarks) {
        if (totalMarks <= 0) {
            return "Invalid";
        }

        const percentage = (obtainedMarks / totalMarks) * 100;

        if (percentage >= 85) return "A+";
        if (percentage >= 80) return "A";
        if (percentage >= 70) return "B";
        if (percentage >= 60) return "C";
        if (percentage >= 50) return "D";

        return "F";
    }

    calculateCGPA(studentId) {
        const results = this.getResultByStudent(studentId);

        if (results.length === 0) {
            return 0;
        }

        const totalGPA = results.reduce(
            (sum, result) => sum + this.gradeToGPA(result.grade),
            0
        );

        const cgpa = totalGPA / results.length;

        return Number(cgpa.toFixed(2));
    }

    getTopperStudent() {
        const results = this.getAllResults();

        if (results.length === 0) {
            return null;
        }

        const studentIds = [
            ...new Set(
                results.map(result => result.studentId)
            )
        ];

        let topperId = null;
        let highestCGPA = 0;

        for (const studentId of studentIds) {
            const cgpa = this.calculateCGPA(studentId);

            if (cgpa > highestCGPA) {
                highestCGPA = cgpa;
                topperId = studentId;
            }
        }

        return {
            studentId: topperId,
            cgpa: highestCGPA
        };
    }

    gradeToGPA(grade) {
        const gradeMap = {
            "A+": 4.0,
            "A": 3.7,
            "B": 3.0,
            "C": 2.0,
            "D": 1.0,
            "F": 0.0
        };

        return gradeMap[grade] || 0.0;
    }
}

module.exports = ResultService;