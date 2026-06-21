class Student {
    constructor(studentId,firstName,lastName,gender,age,email,phone,department,semester) {
        this.studentId = studentId;
        this.firstName = firstName;
        this.lastName = lastName;
        this.gender = gender;
        this.age = age;
        this.email = email;
        this.phone =  phone;
        this.department =  department;
        this.semester = semester;

        this.cgpa = 0;
        this.courses = [];
        this.attendancePercentage = 0.00; 
        this.createdAt = new Date();
    }
}

module.exports = Student;

