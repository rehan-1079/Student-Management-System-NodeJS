class Result{
    constructor(resultId,studentId,courseId,obtainedMarks,totalMarks){
        this.resultId = resultId;
        this.studentId = studentId;
        this.courseId = courseId;
        this.obtainedMarks = obtainedMarks;
        this.totalMarks = totalMarks;
        this.grade = "N/A";
        this.createdAt = new Date();
    }
}

module.exports = Result;