const fs = require("fs");

const AuditLogService = require("./services/AuditLogService");
const StudentService = require("./services/StudentService");
const CourseService = require("./services/CourseService");
const AttendanceService = require("./services/AttendanceService");
const ResultService = require("./services/ResultService");
const UserService = require("./services/UserService");

const readline = require("readline");

const studentService = new StudentService();
const courseService = new CourseService();
const attendanceService = new AttendanceService();
const resultService = new ResultService();
const userService = new UserService();
const auditLogService = new AuditLogService();

userService.createDefaultAdmin();

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

let currentUser = null;

console.log("=================================");
console.log(" Student Management System");
console.log("=================================");
console.log("System Started Successfully");

function login() {
    rl.question("Username: ", function(username) {

        rl.question("Password: ", function(password) {

            const user = userService.login(
                username,
                password
            );

            if (!user) {
                console.log("Invalid username or password");
                showLoginMenu();
                return;
            }

            console.log("Login successful");
            console.log(`Welcome, ${user.username}`);

            currentUser = user;

            const log = {
                logId:
                    "LOG" + Date.now(),

                action:
                    "User Login",

                description:
                    `${user.username} logged into system`,

                timestamp:
                    new Date()
            };

            auditLogService.addLog(log);

            if (user.role === "Admin") {

                showAdminMenu();

            }
            else if (user.role === "Teacher") {

                showTeacherMenu();

            }
            else if (user.role === "Student") {

                showStudentMenu();

            }
        });

    });
}

function addStudent() {
    rl.question("Student ID: ", function(studentId) {

        rl.question("First Name: ", function(firstName) {

            rl.question("Last Name: ", function(lastName) {

                rl.question("Gender: ", function(gender) {

                    rl.question("Age: ", function(age) {

                        rl.question("Email: ", function(email) {

                            rl.question("Phone: ", function(phone) {

                                rl.question("Department: ", function(department) {

                                    rl.question("Semester: ", function(semester) {

                                        const student = {
                                            studentId,
                                            firstName,
                                            lastName,
                                            gender,
                                            age: Number(age),
                                            email,
                                            phone,
                                            department,
                                            semester: Number(semester),
                                            cgpa: 0,
                                            courses: [],
                                            attendancePercentage: 0,
                                            createdAt: new Date()
                                        };

                                        try {
                                            studentService.addStudent(student);
                                            const log = {
                                                logId:
                                                    "LOG" + Date.now(),

                                                action:
                                                    "Student Added",

                                                description:
                                                    `Student ${student.studentId} added successfully`,

                                                timestamp:
                                                    new Date()
                                            };

                                            auditLogService.addLog(log);
                                        }
                                        catch (error) {
                                            console.log(error.message);
                                        }

                                        goBackToMenu();

                                    });

                                });

                            });

                        });

                    });

                });

            });

        });

    });
}

function canDeleteStudent(studentId) {

    const results =
        resultService.getResultByStudent(
            studentId
        );

    if (results.length > 0) {
        return {
            allowed: false,
            reason: "Student has result records"
        };
    }

    const attendanceRecords =
        attendanceService
            .getAttendanceByStudent(
                studentId
            );

    if (attendanceRecords.length > 0) {
        return {
            allowed: false,
            reason: "Student has attendance records"
        };
    }

    const courses =
        courseService.getAllCourses();

    for (const course of courses) {

        if (
            course.enrolledStudents.includes(
                studentId
            )
        ) {

            return {
                allowed: false,
                reason:
                    "Student is enrolled in courses"
            };

        }

    }

    return {
        allowed: true
    };

}

function showLoginMenu() {
    console.log("\n1. Login");
    console.log("2. Exit");

    rl.question("Choose an option: ", function(option) {

        if (option === "1") {
            login();
        }
        else if (option === "2") {
            console.log("Goodbye!");
            rl.close();
        }
        else {
            console.log("Invalid option");
            showLoginMenu();
        }

    });
}

function goBackToMenu() {

    if (currentUser.role === "Admin") {
        showAdminMenu();
    }
    else if (currentUser.role === "Teacher") {
        showTeacherMenu();
    }
    else if (currentUser.role === "Student") {
        showStudentMenu();
    }

}

function viewStudents() {
    const students = studentService.getAllStudents();

    if (students.length === 0) {
        console.log("No students found.");
        goBackToMenu();
        return;
    }

    for (const student of students) {
        console.log("--------------------------------");
        console.log(`ID: ${student.studentId}`);
        console.log(
            `Name: ${student.firstName} ${student.lastName}`
        );
        console.log(
            `Department: ${student.department}`
        );
        console.log(
            `Semester: ${student.semester}`
        );
        console.log(
            `CGPA: ${student.cgpa}`
        );
        console.log("--------------------------------");
    }

    goBackToMenu();
}

function searchStudent() {
    rl.question("Enter keyword: ", function(keyword) {

        const students =
            studentService.searchStudent(keyword);

        if (students.length === 0) {
            console.log("No matching student found.");
            goBackToMenu();
            return;
        }

        for (const student of students) {
            console.log("--------------------------------");
            console.log(`ID: ${student.studentId}`);
            console.log(
                `Name: ${student.firstName} ${student.lastName}`
            );
            console.log(`Email: ${student.email}`);
            console.log(
                `Department: ${student.department}`
            );
            console.log("--------------------------------");
        }

        goBackToMenu();

    });
}

function deleteStudent() {
    rl.question(
        "Enter Student ID to delete: ",
        function(studentId) {

            const student =
                studentService.getStudentById(studentId);

            if (!student) {
                console.log("Student not found.");
                goBackToMenu();
                return;
            }

            console.log("Student Found:");
            console.log(
                `${student.firstName} ${student.lastName}`
            );

            rl.question(
                "Are you sure? (Y/N): ",
                function(choice) {

                    if (choice.toUpperCase() === "Y") {

                        const check =
                            canDeleteStudent(studentId);

                        if (!check.allowed) {

                            console.log(
                                "\nCannot delete student."
                            );

                            console.log(
                                `Reason: ${check.reason}`
                            );

                            const log = {

                                logId:
                                    "LOG" + Date.now(),

                                action:
                                    "Delete Blocked",

                                description:
                                    `Attempted deletion of ${studentId} blocked`,

                                timestamp:
                                    new Date()

                            };

                            auditLogService.addLog(log);

                            goBackToMenu();
                            return;

                        }

                        studentService.deleteStudent(
                            studentId
                        );

                        const log = {
                            logId:
                                "LOG" + Date.now(),

                            action:
                                "Student Deleted",

                            description:
                                `Student ${studentId} deleted successfully`,

                            timestamp:
                                new Date()
                        };

                        auditLogService.addLog(log);

                        console.log(
                            "Student deleted successfully."
                        );
                    }
                    else if (
                        choice.toUpperCase() === "N"
                    ) {
                        console.log(
                            "Deletion cancelled."
                        );
                    }
                    else {
                        console.log(
                            "Invalid choice."
                        );
                    }

                    goBackToMenu();
                }
            );

        }
    );
}

function addCourse() {

    rl.question("Course ID: ", function(courseId) {

        rl.question("Course Name: ", function(courseName) {

            rl.question("Credit Hours: ", function(creditHours) {

                rl.question("Instructor Name: ", function(instructorName) {

                    rl.question("Semester: ", function(semester) {

                        const course = {
                            courseId,
                            courseName,
                            creditHours: Number(creditHours),
                            instructorName,
                            semester: Number(semester),
                            enrolledStudents: [],
                            createdAt: new Date()
                        };

                        try {
                            courseService.addCourse(course);
                            console.log(
                                "Course added successfully."
                            );
                            const log = {
                                logId: "LOG" + Date.now(),
                                action: "Course Added",
                                description:
                                    `Course ${course.courseId} added successfully`,
                                timestamp: new Date()
                            };

                            auditLogService.addLog(log);
                        }
                        catch (error) {
                            console.log(error.message);
                        }

                        showCourseMenu();

                    });

                });

            });

        });

    });

}

function viewCourses() {

    const courses = courseService.getAllCourses();

    if (courses.length === 0) {
        console.log("No courses found.");
        showCourseMenu();
        return;
    }

    for (const course of courses) {

        console.log("--------------------------------");
        console.log(`Course ID: ${course.courseId}`);
        console.log(`Course Name: ${course.courseName}`);
        console.log(`Credit Hours: ${course.creditHours}`);
        console.log(`Instructor: ${course.instructorName}`);
        console.log(`Semester: ${course.semester}`);
        console.log(
            `Enrolled Students: ${course.enrolledStudents.length}`
        );
        console.log("--------------------------------");

    }

    showCourseMenu();
}

function assignStudentToCourse() {

    rl.question("Enter Student ID: ", function(studentId) {

        const student =
            studentService.getStudentById(studentId);

        if (!student) {
            console.log("Student not found.");
            showCourseMenu();
            return;
        }

        rl.question("Enter Course ID: ", function(courseId) {

            const course =
                courseService.getCourseById(courseId);

            if (!course) {
                console.log("Course not found.");
                showCourseMenu();
                return;
            }

            try {

                courseService.assignStudentToCourse(
                    studentId,
                    courseId
                );

                const students =
                    studentService.getAllStudents();

                const updatedStudents =
                    students.map(student => {

                        if (
                            student.studentId ===
                            studentId
                        ) {

                            if (
                                !student.courses.includes(
                                    courseId
                                )
                            ) {
                                student.courses.push(
                                    courseId
                                );
                            }

                        }

                        return student;
                    });

                studentService.fileManager.writeData(
                    studentService.filePath,
                    updatedStudents
                );

                console.log(
                    "Student assigned to course successfully."
                );

            }
            catch (error) {
                console.log(error.message);
            }

            showCourseMenu();

        });

    });

}

function showCourseMenu() {
    console.log("\n========== Course Menu ==========");
    console.log("1. Add Course");
    console.log("2. View Courses");
    console.log("3. Assign Student To Course");
    console.log("4. Update Course");
    console.log("5. Back");

    rl.question("Choose an option: ", function(option) {

        switch (option) {

            case "1":
                addCourse();
                break;

            case "2":
                viewCourses();
                break;

            case "3":
                assignStudentToCourse();
                break;

            case "4":
                updateCourse();
                break;

            case "5":
                goBackToMenu();
                break;

            default:
                console.log("Invalid option");
                showCourseMenu();
        }

    });
}

function markAttendance() {

    rl.question("Student ID: ", function(studentId) {

        const student =
            studentService.getStudentById(studentId);

        if (!student) {
            console.log("Student not found.");
            showAttendanceMenu();
            return;
        }

        rl.question("Course ID: ", function(courseId) {

            const course =
                courseService.getCourseById(courseId);

            if (!course) {
                console.log("Course not found.");
                showAttendanceMenu();
                return;
            }

            rl.question(
                "Status (Present/Absent): ",
                function(status) {

                    if (
                        status !== "Present" &&
                        status !== "Absent"
                    ) {
                        console.log(
                            "Invalid attendance status."
                        );
                        showAttendanceMenu();
                        return;
                    }

                    const attendance = {
                        attendanceId:
                            "ATT" + Date.now(),

                        studentId,
                        courseId,
                        date: new Date(),
                        status
                    };

                    attendanceService.markAttendance(
                        attendance
                    );

                    console.log(
                        "Attendance marked successfully."
                    );

                    showAttendanceMenu();

                }
            );

        });

    });

}

function viewStudentAttendance() {

    rl.question(
        "Enter Student ID: ",
        function(studentId) {

            const student =
                studentService.getStudentById(studentId);

            if (!student) {
                console.log("Student not found.");
                showAttendanceMenu();
                return;
            }

            const records =
                attendanceService.getAttendanceByStudent(
                    studentId
                );

            if (records.length === 0) {
                console.log(
                    "No attendance records found."
                );

                showAttendanceMenu();
                return;
            }

            for (const record of records) {

                console.log("--------------------------------");
                console.log(
                    `Attendance ID: ${record.attendanceId}`
                );
                console.log(
                    `Course ID: ${record.courseId}`
                );
                console.log(
                    `Date: ${new Date(record.date)
                        .toISOString()
                        .split("T")[0]}`
                );
                console.log(
                    `Status: ${record.status}`
                );
                console.log("--------------------------------");

            }

            const percentage =
                attendanceService.calculateAttendancePercentage(
                    studentId
                );

            console.log(
                `Attendance Percentage: ${percentage.toFixed(2)}%`
            );

            showAttendanceMenu();

        }
    );

}

function showAttendanceMenu() {
    console.log("\n========== Attendance Menu ==========");
    console.log("1. Mark Attendance");
    console.log("2. View Student Attendance");
    console.log("3. Back");

    rl.question("Choose an option: ", function(option) {

        switch (option) {

            case "1":
                markAttendance();
                break;

            case "2":
                viewStudentAttendance();
                break;

            case "3":
                goBackToMenu();
                break;

            default:
                console.log("Invalid option");
                showAttendanceMenu();
        }

    });
}

function addResult() {

    rl.question("Student ID: ", function(studentId) {

        const student =
            studentService.getStudentById(studentId);

        if (!student) {
            console.log("Student not found.");
            showResultMenu();
            return;
        }

        rl.question("Course ID: ", function(courseId) {

            const course =
                courseService.getCourseById(courseId);

            if (!course) {
                console.log("Course not found.");
                showResultMenu();
                return;
            }

            rl.question(
                "Obtained Marks: ",
                function(obtainedMarks) {

                    rl.question(
                        "Total Marks: ",
                        function(totalMarks) {

                            obtainedMarks =
                                Number(obtainedMarks);

                            totalMarks =
                                Number(totalMarks);

                            const grade =
                                resultService.calculateGrade(
                                    obtainedMarks,
                                    totalMarks
                                );

                            const result = {
                                resultId:
                                    "RES" + Date.now(),
                                studentId,
                                courseId,
                                obtainedMarks,
                                totalMarks,
                                grade,
                                createdAt: new Date()
                            };

                            try {

                                resultService.addResult(
                                    result
                                );

                                const cgpa =
                                    resultService.calculateCGPA(
                                        studentId
                                    );

                                studentService.updateStudent(
                                    studentId,
                                    { cgpa }
                                );

                                console.log(
                                    "Result added successfully."
                                );
                                console.log(
                                    `Grade: ${grade}`
                                );
                                console.log(
                                    `CGPA Updated: ${cgpa}`
                                );

                            }
                            catch (error) {
                                console.log(
                                    error.message
                                );
                            }

                            showResultMenu();

                        }
                    );

                }
            );

        });

    });

}

function viewStudentResults() {

    rl.question(
        "Enter Student ID: ",
        function(studentId) {

            const student =
                studentService.getStudentById(studentId);

            if (!student) {
                console.log("Student not found.");
                showResultMenu();
                return;
            }

            const results =
                resultService.getResultByStudent(
                    studentId
                );

            if (results.length === 0) {
                console.log("No results found.");
                showResultMenu();
                return;
            }

            for (const result of results) {

                console.log("--------------------------------");
                console.log(
                    `Result ID: ${result.resultId}`
                );
                console.log(
                    `Course ID: ${result.courseId}`
                );
                console.log(
                    `Obtained Marks: ${result.obtainedMarks}`
                );
                console.log(
                    `Total Marks: ${result.totalMarks}`
                );
                console.log(
                    `Grade: ${result.grade}`
                );
                console.log("--------------------------------");

            }

            const cgpa =
                resultService.calculateCGPA(
                    studentId
                );

            console.log(
                `Current CGPA: ${cgpa.toFixed(2)}`
            );

            showResultMenu();

        }
    );

}

function viewTopperStudent() {

    const topper =
        resultService.getTopperStudent();

    if (!topper) {

        console.log(
            "No result records found."
        );

        showResultMenu();
        return;

    }

    const student =
        studentService.getStudentById(
            topper.studentId
        );

    if (!student) {

        console.log(
            "Topper student record not found."
        );

        showResultMenu();
        return;

    }

    console.log(
        "\n========== TOPPER =========="
    );

    console.log(
        `Student ID: ${student.studentId}`
    );

    console.log(
        `Name: ${student.firstName} ${student.lastName}`
    );

    console.log(
        `Department: ${student.department}`
    );

    console.log(
        `CGPA: ${topper.cgpa.toFixed(2)}`
    );

    console.log(
        "============================"
    );

    const log = {

        logId:
            "LOG" + Date.now(),

        action:
            "Topper Viewed",

        description:
            `Topper student ${student.studentId} viewed`,

        timestamp:
            new Date()

    };

    auditLogService.addLog(log);

    showResultMenu();

}

function showResultMenu() {
    console.log("\n========== Result Menu ==========");
    console.log("1. Add Result");
    console.log("2. View Student Results");
    console.log("3. View Topper Student");
    console.log("4. Back");

    rl.question("Choose an option: ", function(option) {

        switch (option) {

            case "1":
                addResult();
                break;

            case "2":
                viewStudentResults();
                break;

            case "3":
                viewTopperStudent();
                break;

            case "4":
                goBackToMenu();
                break;

            default:
                console.log("Invalid option");
                showResultMenu();
        }

    });
}

function updateStudent() {

    rl.question(
        "Enter Student ID: ",
        function(studentId) {

            const student =
                studentService.getStudentById(
                    studentId
                );

            if (!student) {
                console.log("Student not found.");
                goBackToMenu();
                return;
            }

            console.log("\nCurrent Information");
            console.log(
                `Name: ${student.firstName} ${student.lastName}`
            );
            console.log(
                `Email: ${student.email}`
            );
            console.log(
                `Phone: ${student.phone}`
            );
            console.log(
                `Department: ${student.department}`
            );
            console.log(
                `Semester: ${student.semester}`
            );

            rl.question(
                "New Email: ",
                function(email) {

                    rl.question(
                        "New Phone: ",
                        function(phone) {

                            rl.question(
                                "New Department: ",
                                function(department) {

                                    rl.question(
                                        "New Semester: ",
                                        function(semester) {

                                            studentService.updateStudent(
                                                studentId,
                                                {
                                                    email,
                                                    phone,
                                                    department,
                                                    semester: Number(
                                                        semester
                                                    )
                                                }
                                            );

                                            console.log(
                                                "Student updated successfully."
                                                );

                                            const log = {
                                                logId:
                                                    "LOG" + Date.now(),

                                                action:
                                                    "Student Updated",

                                                description:
                                                    `Student ${studentId} updated successfully`,

                                                timestamp:
                                                    new Date()
                                            };

                                            auditLogService.addLog(log);

                                            goBackToMenu();

                                        }
                                    );

                                }
                            );

                        }
                    );

                }
            );

        }
    );

}

function updateCourse() {

    rl.question(
        "Enter Course ID: ",
        function(courseId) {

            const course =
                courseService.getCourseById(
                    courseId
                );

            if (!course) {
                console.log("Course not found.");
                showCourseMenu();
                return;
            }

            console.log("\nCurrent Information");
            console.log(
                `Course Name: ${course.courseName}`
            );
            console.log(
                `Credit Hours: ${course.creditHours}`
            );
            console.log(
                `Instructor: ${course.instructorName}`
            );
            console.log(
                `Semester: ${course.semester}`
            );

            rl.question(
                "New Course Name: ",
                function(courseName) {

                    rl.question(
                        "New Credit Hours: ",
                        function(creditHours) {

                            rl.question(
                                "New Instructor Name: ",
                                function(instructorName) {

                                    rl.question(
                                        "New Semester: ",
                                        function(semester) {

                                            courseService.updateCourse(
                                                courseId,
                                                {
                                                    courseName,
                                                    creditHours: Number(
                                                        creditHours
                                                    ),
                                                    instructorName,
                                                    semester: Number(
                                                        semester
                                                    )
                                                }
                                            );

                                            console.log(
                                                "Course updated successfully."
                                            );

                                            showCourseMenu();

                                        }
                                    );

                                }
                            );

                        }
                    );

                }
            );

        }
    );

}

function showStudentStatistics() {

    const students =
        studentService.getAllStudents();

    const totalStudents =
        students.length;

    const maleStudents =
        students.filter(
            student =>
                student.gender === "Male"
        ).length;

    const femaleStudents =
        students.filter(
            student =>
                student.gender === "Female"
        ).length;

    let averageCGPA = 0;

    if (totalStudents > 0) {

        const totalCGPA =
            students.reduce(
                (sum, student) =>
                    sum + student.cgpa,
                0
            );

        averageCGPA =
            totalCGPA / totalStudents;
    }

    console.log(
        "\n========== Student Statistics =========="
    );

    console.log(
        `Total Students : ${totalStudents}`
    );

    console.log(
        `Average CGPA   : ${averageCGPA.toFixed(2)}`
    );

    console.log(
        "========================================"
    );

    goBackToMenu();
}

function departmentReport() {

    const students =
        studentService.getAllStudents();

    if (students.length === 0) {
        console.log("No students found.");
        goBackToMenu();
        return;
    }

    const departments = {};

    for (const student of students) {

        if (
            departments[student.department]
        ) {
            departments[
                student.department
            ]++;
        }
        else {
            departments[
                student.department
            ] = 1;
        }

    }

    console.log(
        "\n========== Department Report =========="
    );

    for (const department in departments) {

        console.log(
            `${department} : ${departments[department]} Students`
        );

    }

    console.log(
        "======================================="
    );

    goBackToMenu();

}

function courseEnrollmentReport() {

    const courses =
        courseService.getAllCourses();

    if (courses.length === 0) {
        console.log("No courses found.");
        goBackToMenu();
        return;
    }

    let mostEnrolledCourse = null;
    let highestEnrollment = 0;

    console.log(
        "\n========== Course Enrollment Report ==========\n"
    );

    for (const course of courses) {

        const enrolledCount =
            course.enrolledStudents.length;

        console.log(
            `Course ID: ${course.courseId}`
        );

        console.log(
            `Course Name: ${course.courseName}`
        );

        console.log(
            `Enrolled Students: ${enrolledCount}`
        );

        console.log("");

        if (
            enrolledCount > highestEnrollment
        ) {
            highestEnrollment =
                enrolledCount;

            mostEnrolledCourse =
                course;
        }

    }

    console.log(
        "=============================================="
    );

    if (mostEnrolledCourse) {

        console.log(
            "\nMost Enrolled Course:"
        );

        console.log(
            `${mostEnrolledCourse.courseName} (${highestEnrollment} Students)`
        );

    }

    goBackToMenu();

}

function lowAttendanceReport() {

    const students =
        studentService.getAllStudents();

    const lowAttendanceStudents = [];

    for (const student of students) {

        const percentage =
            attendanceService.calculateAttendancePercentage(
                student.studentId
            );

        if (percentage < 75) {

            lowAttendanceStudents.push({
                student,
                percentage
            });

        }

    }

    if (lowAttendanceStudents.length === 0) {

        console.log(
            "No students with low attendance."
        );

        goBackToMenu();
        return;
    }

    console.log(
        "\n========== Low Attendance Report ==========\n"
    );

    for (const record of lowAttendanceStudents) {

        console.log(
            record.student.studentId
        );

        console.log(
            `${record.student.firstName} ${record.student.lastName}`
        );

        console.log(
            `Attendance: ${record.percentage.toFixed(2)}%`
        );

        console.log("");

    }

    console.log(
        "==========================================="
    );

    goBackToMenu();

}

function scholarshipEligibilityReport() {

    const students =
        studentService.getAllStudents();

    const eligibleStudents = [];

    for (const student of students) {

        const attendance =
            attendanceService.calculateAttendancePercentage(
                student.studentId
            );

        if (
            student.cgpa >= 3.5 &&
            attendance >= 80
        ) {

            eligibleStudents.push({
                student,
                attendance
            });

        }

    }

    if (eligibleStudents.length === 0) {

        console.log(
            "No students are eligible for scholarship."
        );

        goBackToMenu();
        return;
    }

    console.log(
        "\n========== Scholarship Eligibility Report ==========\n"
    );

    for (const record of eligibleStudents) {

        console.log(
            record.student.studentId
        );

        console.log(
            `${record.student.firstName} ${record.student.lastName}`
        );

        console.log(
            `CGPA: ${record.student.cgpa}`
        );

        console.log(
            `Attendance: ${record.attendance.toFixed(2)}%`
        );

        console.log("");

    }

    console.log(
        "===================================================="
    );

    goBackToMenu();

}

function backupData() {

    try {

        fs.mkdirSync(
            "backup",
            { recursive: true }
        );

        const timestamp =
            Date.now();

        fs.copyFileSync(
            "data/students.json",
            `backup/students_${timestamp}.json`
        );

        fs.copyFileSync(
            "data/courses.json",
            `backup/courses_${timestamp}.json`
        );

        fs.copyFileSync(
            "data/attendance.json",
            `backup/attendance_${timestamp}.json`
        );

        fs.copyFileSync(
            "data/results.json",
            `backup/results_${timestamp}.json`
        );

        fs.copyFileSync(
            "data/users.json",
            `backup/users_${timestamp}.json`
        );

        const log = {
            logId:
                "LOG" + Date.now(),

            action:
                "Backup Created",

            description:
                "System backup created successfully",

            timestamp:
                new Date()
        };

        auditLogService.addLog(log);

        console.log(
            "Backup created successfully."
        );

    }
    catch (error) {

        console.log(
            "Backup failed:"
        );

        console.log(
            error.message
        );

    }

    goBackToMenu();

}

function restoreBackup() {

    try {

        const backupFiles =
            fs.readdirSync("backup");

        if (backupFiles.length === 0) {

            console.log(
                "No backup files found."
            );

            goBackToMenu();
            return;
        }

        console.log(
            "\nAvailable Backup Files:\n"
        );

        backupFiles.forEach(
            (file, index) => {

                console.log(
                    `${index + 1}. ${file}`
                );

            }
        );

        rl.question(
            "\nEnter file number to restore: ",
            function(choice) {

                const fileIndex =
                    Number(choice) - 1;

                if (
                    fileIndex < 0 ||
                    fileIndex >= backupFiles.length
                ) {

                    console.log(
                        "Invalid selection."
                    );

                    goBackToMenu();
                    return;
                }

                const selectedFile =
                    backupFiles[fileIndex];

                let destinationPath = "";

                if (
                    selectedFile.startsWith(
                        "students_"
                    )
                ) {

                    destinationPath =
                        "data/students.json";

                }
                else if (
                    selectedFile.startsWith(
                        "courses_"
                    )
                ) {

                    destinationPath =
                        "data/courses.json";

                }
                else if (
                    selectedFile.startsWith(
                        "attendance_"
                    )
                ) {

                    destinationPath =
                        "data/attendance.json";

                }
                else if (
                    selectedFile.startsWith(
                        "results_"
                    )
                ) {

                    destinationPath =
                        "data/results.json";

                }
                else if (
                    selectedFile.startsWith(
                        "users_"
                    )
                ) {

                    destinationPath =
                        "data/users.json";

                }
                else {

                    console.log(
                        "Unknown backup file."
                    );

                    goBackToMenu();
                    return;
                }

                fs.copyFileSync(
                    `backup/${selectedFile}`,
                    destinationPath
                );

                console.log(
                    "Backup restored successfully."
                );

                const log = {
                    logId: "LOG" + Date.now(),
                    action: "Backup Restored",
                    description:
                        `${selectedFile} restored successfully`,
                    timestamp: new Date()
                };

                auditLogService.addLog(log);

                goBackToMenu();

            }
        );

    }
    catch (error) {

        console.log(
            error.message
        );

        goBackToMenu();

    }

}

function lowCGPAReport() {

    const students =
        studentService.getAllStudents();

    const lowCGPAStudents =
        students.filter(
            student => student.cgpa < 2.0
        );

    if (lowCGPAStudents.length === 0) {

        console.log(
            "No students with low CGPA."
        );

        goBackToMenu();
        return;
    }

    console.log(
        "\n========== Low CGPA Report ==========\n"
    );

    for (const student of lowCGPAStudents) {

        console.log(
            student.studentId
        );

        console.log(
            `${student.firstName} ${student.lastName}`
        );

        console.log(
            `Department: ${student.department}`
        );

        console.log(
            `CGPA: ${student.cgpa.toFixed(2)}`
        );

        console.log("");

    }

    console.log(
        "====================================="
    );

    goBackToMenu();

}

function viewAuditLogs() {

    const logs =
        auditLogService.getAllLogs();

    if (logs.length === 0) {

        console.log(
            "No audit logs found."
        );

        goBackToMenu();
        return;

    }

    const sortedLogs =
        [...logs].reverse();

    for (const log of sortedLogs) {

        console.log(
            "\n========================================\n"
        );

        console.log(
            `Log ID: ${log.logId}`
        );

        console.log(
            `Action: ${log.action}`
        );

        console.log(
            `Description: ${log.description}`
        );

        console.log(
            `Timestamp: ${log.timestamp}`
        );

        console.log(
            "\n========================================"
        );

    }

    goBackToMenu();

}

function changePassword() {

    rl.question(
        "Enter Current Password: ",
        function(currentPassword) {

            if (
                currentUser.password !==
                currentPassword
            ) {

                console.log(
                    "Current password is incorrect."
                );

                goBackToMenu();
                return;
            }

            rl.question(
                "Enter New Password: ",
                function(newPassword) {

                    rl.question(
                        "Confirm New Password: ",
                        function(confirmPassword) {

                            if (
                                newPassword !==
                                confirmPassword
                            ) {

                                console.log(
                                    "Passwords do not match."
                                );

                                goBackToMenu();
                                return;
                            }

                            userService.updateUser(
                                currentUser.userId,
                                {
                                    password:
                                        newPassword
                                }
                            );

                            currentUser.password =
                                newPassword;

                            const log = {
                                logId:
                                    "LOG" +
                                    Date.now(),

                                action:
                                    "Password Changed",

                                description:
                                    `${currentUser.username} changed account password`,

                                timestamp:
                                    new Date()
                            };

                            auditLogService.addLog(
                                log
                            );

                            console.log(
                                "Password changed successfully."
                            );

                            goBackToMenu();

                        }
                    );

                }
            );

        }
    );

}

function studentTranscript() {

    rl.question(
        "Enter Student ID: ",
        function(studentId) {

            const student =
                studentService.getStudentById(
                    studentId
                );

            if (!student) {

                console.log(
                    "Student not found."
                );

                goBackToMenu();
                return;
            }

            const results =
                resultService.getResultByStudent(
                    studentId
                );

            if (results.length === 0) {

                console.log(
                    "No results available for this student."
                );

                goBackToMenu();
                return;
            }

            console.log(
                "\n========================================"
            );

            console.log(
                "           STUDENT TRANSCRIPT"
            );

            console.log(
                "========================================"
            );

            console.log(
                `Student ID: ${student.studentId}`
            );

            console.log(
                `Name: ${student.firstName} ${student.lastName}`
            );

            console.log(
                `Department: ${student.department}`
            );

            console.log(
                `Semester: ${student.semester}\n`
            );

            for (const result of results) {

                const course =
                    courseService.getCourseById(
                        result.courseId
                    );

                console.log(
                    `Course ID: ${result.courseId}`
                );

                console.log(
                    `Course Name: ${
                        course
                            ? course.courseName
                            : "Unknown Course"
                    }`
                );

                console.log(
                    `Grade: ${result.grade}`
                );

                console.log("");
            }

            const cgpa =
                resultService.calculateCGPA(
                    studentId
                );

            const attendance =
                attendanceService
                    .calculateAttendancePercentage(
                        studentId
                    );

            console.log(
                `CGPA: ${cgpa.toFixed(2)}`
            );

            console.log(
                `Attendance: ${attendance.toFixed(2)}%`
            );

            console.log(
                "\n========================================"
            );

            const log = {
                logId:
                    "LOG" + Date.now(),

                action:
                    "Transcript Viewed",

                description:
                    `Transcript viewed for ${studentId}`,

                timestamp:
                    new Date()
            };

            auditLogService.addLog(log);

            goBackToMenu();

        }
    );

}

function dashboard() {

    const totalStudents =
        studentService.getAllStudents().length;

    const totalCourses =
        courseService.getAllCourses().length;

    const totalAttendance =
        attendanceService.getAllAttendance().length;

    const totalResults =
        resultService.getAllResults().length;

    const students =
        studentService.getAllStudents();

    let totalCGPA = 0;

    for (const student of students) {

        totalCGPA +=
            Number(student.cgpa) || 0;

    }

    const averageCGPA =
        totalStudents > 0
            ? totalCGPA / totalStudents
            : 0;

    const topper =
        resultService.getTopperStudent();

    console.log(
        "\n===================================="
    );

    console.log(
        "            DASHBOARD"
    );

    console.log(
        "====================================\n"
    );

    console.log(
        `Total Students: ${totalStudents}`
    );

    console.log(
        `Total Courses: ${totalCourses}`
    );

    console.log(
        `Total Attendance Records: ${totalAttendance}`
    );

    console.log(
        `Total Results: ${totalResults}\n`
    );

    console.log(
        `Average CGPA: ${averageCGPA.toFixed(2)}\n`
    );

    if (topper) {

        console.log(
            `Topper Student: ${topper.studentId}`
        );

        console.log(
            `Topper CGPA: ${topper.cgpa.toFixed(2)}`
        );

    } else {

        console.log(
            "Topper Student: N/A"
        );

        console.log(
            "Topper CGPA: N/A"
        );

    }

    console.log(
        "\n===================================="
    );

    const log = {
        logId:
            "LOG" + Date.now(),

        action:
            "Dashboard Viewed",

        description:
            "Administrator viewed dashboard",

        timestamp:
            new Date()
    };

    auditLogService.addLog(log);

    goBackToMenu();

}

function exportStudentStatistics() {

    fs.mkdirSync(
        "reports",
        { recursive: true }
    );

    const students =
        studentService.getAllStudents();

    const totalStudents =
        students.length;

    const maleStudents =
        students.filter(
            student =>
                student.gender === "Male"
        ).length;

    const femaleStudents =
        students.filter(
            student =>
                student.gender === "Female"
        ).length;

    let totalCGPA = 0;

    for (const student of students) {

        totalCGPA +=
            Number(student.cgpa) || 0;

    }

    const averageCGPA =
        totalStudents > 0
            ? totalCGPA / totalStudents
            : 0;

    let report = "";

    report +=
        "Student Statistics Report\n";

    report +=
        "=========================\n\n";

    report +=
        `Total Students : ${totalStudents}\n`;

    report +=
        `Male Students  : ${maleStudents}\n`;

    report +=
        `Female Students: ${femaleStudents}\n`;

    report +=
        `Average CGPA   : ${averageCGPA.toFixed(2)}\n`;

    const fileName =
        `reports/student_statistics_${Date.now()}.txt`;

    fs.writeFileSync(
        fileName,
        report,
        "utf8"
    );

    console.log(
        "Report exported successfully."
    );

    console.log(
        `Saved To: ${fileName}`
    );

    const log = {
        logId:
            "LOG" + Date.now(),

        action:
            "Report Exported",

        description:
            "Student Statistics Report exported",

        timestamp:
            new Date()
    };

    auditLogService.addLog(log);

    goBackToMenu();

}

function viewMyProfile() {

    const student =
        studentService.getStudentById(
            currentUser.studentId
        );

    if (!student) {

        console.log(
            "Student record not found."
        );

        showStudentMenu();
        return;

    }

    console.log(
        "\n========== MY PROFILE =========="
    );

    console.log(
        `Student ID: ${student.studentId}`
    );

    console.log(
        `Name: ${student.firstName} ${student.lastName}`
    );

    console.log(
        `Gender: ${student.gender}`
    );

    console.log(
        `Age: ${student.age}`
    );

    console.log(
        `Email: ${student.email}`
    );

    console.log(
        `Phone: ${student.phone}`
    );

    console.log(
        `Department: ${student.department}`
    );

    console.log(
        `Semester: ${student.semester}`
    );

    console.log(
        `CGPA: ${student.cgpa}`
    );

    console.log(
        "================================"
    );

    showStudentMenu();

}

function viewMyResults() {

    const results =
        resultService.getResultByStudent(
            currentUser.studentId
        );

    if (results.length === 0) {

        console.log(
            "No results found."
        );

        showStudentMenu();
        return;

    }

    for (const result of results) {

        console.log(
            "\n--------------------------------"
        );

        console.log(
            `Course ID: ${result.courseId}`
        );

        console.log(
            `Obtained Marks: ${result.obtainedMarks}`
        );

        console.log(
            `Total Marks: ${result.totalMarks}`
        );

        console.log(
            `Grade: ${result.grade}`
        );

        console.log(
            "--------------------------------"
        );

    }

    const cgpa =
        resultService.calculateCGPA(
            currentUser.studentId
        );

    console.log(
        `Current CGPA: ${cgpa.toFixed(2)}`
    );

    showStudentMenu();

}

function viewMyAttendance() {

    const percentage =
        attendanceService
            .calculateAttendancePercentage(
                currentUser.studentId
            );

    console.log(
        `Attendance Percentage: ${percentage.toFixed(2)}%`
    );

    showStudentMenu();

}

function viewMyTranscript() {

    const studentId =
        currentUser.studentId;

    const student =
        studentService.getStudentById(
            studentId
        );

    const results =
        resultService.getResultByStudent(
            studentId
        );

    if (results.length === 0) {

        console.log(
            "No results available."
        );

        showStudentMenu();
        return;

    }

    console.log(
        "\n========================================"
    );

    console.log(
        "         STUDENT TRANSCRIPT"
    );

    console.log(
        "========================================"
    );

    console.log(
        `Student ID: ${student.studentId}`
    );

    console.log(
        `Name: ${student.firstName} ${student.lastName}`
    );

    console.log(
        `Department: ${student.department}`
    );

    console.log(
        `Semester: ${student.semester}`
    );

    for (const result of results) {

        const course =
            courseService.getCourseById(
                result.courseId
            );

        console.log(
            "\nCourse ID: " +
            result.courseId
        );

        console.log(
            "Course Name: " +
            course.courseName
        );

        console.log(
            "Grade: " +
            result.grade
        );

    }

    const cgpa =
        resultService.calculateCGPA(
            studentId
        );

    const attendance =
        attendanceService
            .calculateAttendancePercentage(
                studentId
            );

    console.log(
        `\nCGPA: ${cgpa.toFixed(2)}`
    );

    console.log(
        `Attendance: ${attendance.toFixed(2)}%`
    );

    console.log(
        "========================================"
    );

    showStudentMenu();

}

function showStudentMenu() {

    console.log(
        "\n========== Student Menu =========="
    );

    console.log(
        "1. View My Profile"
    );

    console.log(
        "2. View My Results"
    );

    console.log(
        "3. View My Attendance"
    );

    console.log(
        "4. View My Transcript"
    );

    console.log(
        "5. Change Password"
    );

    console.log(
        "6. Logout"
    );

    rl.question(
        "Choose an option: ",
        function(option) {

            switch(option) {

                case "1":
                    viewMyProfile();
                    break;

                case "2":
                    viewMyResults();
                    break;

                case "3":
                    viewMyAttendance();
                    break;

                case "4":
                    viewMyTranscript();
                    break;

                case "5":
                    changePassword();
                    break;

                case "6":

                    currentUser = null;

                    console.log(
                        "Logged out successfully"
                    );

                    showLoginMenu();

                    break;

                default:

                    console.log(
                        "Invalid option"
                    );

                    showStudentMenu();

            }

        }
    );

}


function showTeacherMenu() {

    console.log("\n========== Teacher Menu ==========");

    console.log("1. View Students");
    console.log("2. Search Students");
    console.log("3. View Courses");
    console.log("4. Assign Student To Course");
    console.log("5. Mark Attendance");
    console.log("6. View Student Attendance");
    console.log("7. Add Result");
    console.log("8. View Student Results");
    console.log("9. Student Transcript");
    console.log("10. Dashboard");
    console.log("11. Change Password");
    console.log("12. Logout");

    rl.question("Choose an option: ", function(option) {

        switch (option) {

            case "1":
                viewStudents();
                break;

            case "2":
                searchStudent();
                break;

            case "3":
                viewCourses();
                break;

            case "4":
                assignStudentToCourse();
                break;

            case "5":
                markAttendance();
                break;

            case "6":
                viewStudentAttendance();
                break;

            case "7":
                addResult();
                break;

            case "8":
                viewStudentResults();
                break;

            case "9":
                studentTranscript();
                break;

            case "10":
                dashboard();
                break;

            case "11":
                changePassword();
                break;

            case "12":

                currentUser = null;

                console.log(
                    "Logged out successfully"
                );

                showLoginMenu();

                break;

            default:

                console.log(
                    "Invalid option"
                );

                showTeacherMenu();

        }

    });

}

function addUser() {

    rl.question(
        "User ID: ",
        function(userId) {

            rl.question(
                "Username: ",
                function(username) {

                    const existingUser =
                        userService.getUserByUsername(
                            username
                        );

                    if (existingUser) {

                        console.log(
                            "Username already exists."
                        );

                        goBackToMenu();
                        return;
                    }

                    rl.question(
                        "Password: ",
                        function(password) {

                            rl.question(
                                "Role (Admin/Teacher/Student): ",
                                function(role) {

                                    if (
                                        role !== "Admin" &&
                                        role !== "Teacher" &&
                                        role !== "Student"
                                    ) {

                                        console.log(
                                            "Invalid role."
                                        );

                                        goBackToMenu();
                                        return;
                                    }

                                    if (
                                        role === "Student"
                                    ) {

                                        rl.question(
                                            "Enter Student ID: ",
                                            function(studentId) {

                                                const student =
                                                    studentService.getStudentById(
                                                        studentId
                                                    );

                                                if (!student) {

                                                    console.log(
                                                        "Student ID not found."
                                                    );

                                                    goBackToMenu();
                                                    return;
                                                }

                                                saveUser(
                                                    userId,
                                                    username,
                                                    password,
                                                    role,
                                                    studentId
                                                );

                                            }
                                        );

                                    }
                                    else {

                                        saveUser(
                                            userId,
                                            username,
                                            password,
                                            role,
                                            null
                                        );

                                    }

                                }
                            );

                        }
                    );

                }
            );

        }
    );

}

function saveUser(
    userId,
    username,
    password,
    role,
    studentId
) {

    const existingUserId =
        userService.getUserById(
            userId
        );

    if (existingUserId) {

        console.log(
            "User ID already exists."
        );

        goBackToMenu();
        return;

    }

    const existingUser =
        userService.getUserByUsername(
            username
        );

    if (existingUser) {

        console.log(
            "Username already exists."
        );

        goBackToMenu();
        return;

    }

    const user = {

        userId,
        username,
        password,
        role,
        studentId,
        createdAt: new Date()

    };

    userService.addUser(user);

    const log = {

        logId:
            "LOG" + Date.now(),

        action:
            "User Added",

        description:
            `User ${username} created`,

        timestamp:
            new Date()

    };

    auditLogService.addLog(log);

    console.log(
        "User added successfully."
    );

    goBackToMenu();

}

function viewUsers() {

    const users =
        userService.getAllUsers();

    if (users.length === 0) {

        console.log(
            "No users found."
        );

        goBackToMenu();
        return;

    }

    for (const user of users) {

        console.log(
            "\n--------------------------------"
        );

        console.log(
            `User ID: ${user.userId}`
        );

        console.log(
            `Username: ${user.username}`
        );

        console.log(
            `Role: ${user.role}`
        );

        console.log(
            `Student ID: ${
                user.studentId || "N/A"
            }`
        );

        console.log(
            "--------------------------------"
        );

    }

    goBackToMenu();

}

function deleteUser() {

    rl.question(
        "Enter User ID: ",
        function(userId) {

            const user =
                userService.getUserById(
                    userId
                );

            if (!user) {

                console.log(
                    "User not found."
                );

                goBackToMenu();
                return;

            }

            if (
                user.username === "admin"
            ) {

                console.log(
                    "Default admin cannot be deleted."
                );

                goBackToMenu();
                return;

            }

            rl.question(
                "Are you sure? (Y/N): ",
                function(choice) {

                    if (
                        choice.toUpperCase() === "Y"
                    ) {

                        userService.deleteUser(
                            userId
                        );

                        const log = {

                            logId:
                                "LOG" + Date.now(),

                            action:
                                "User Deleted",

                            description:
                                `User ${user.username} deleted`,

                            timestamp:
                                new Date()

                        };

                        auditLogService.addLog(
                            log
                        );

                        console.log(
                            "User deleted successfully."
                        );

                    }
                    else {

                        console.log(
                            "Deletion cancelled."
                        );

                    }

                    goBackToMenu();

                }
            );

        }
    );

}

function userStatisticsReport() {

    const users =
        userService.getAllUsers();

    const totalUsers =
        users.length;

    const totalAdmins =
        users.filter(
            user => user.role === "Admin"
        ).length;

    const totalTeachers =
        users.filter(
            user => user.role === "Teacher"
        ).length;

    const totalStudents =
        users.filter(
            user => user.role === "Student"
        ).length;

    console.log(
        "\n========== USER REPORT =========="
    );

    console.log(
        `\nTotal Users: ${totalUsers}`
    );

    console.log(
        `\nAdmins: ${totalAdmins}`
    );

    console.log(
        `Teachers: ${totalTeachers}`
    );

    console.log(
        `Students: ${totalStudents}`
    );

    console.log(
        "\n================================"
    );

    const log = {

        logId:
            "LOG" + Date.now(),

        action:
            "User Report Viewed",

        description:
            "Administrator viewed user statistics report",

        timestamp:
            new Date()

    };

    auditLogService.addLog(log);

    goBackToMenu();

}

function showAdminMenu() {
    console.log("\n========== Admin Menu ==========");
    console.log("1. Add Student");
    console.log("2. View Students");
    console.log("3. Search Student");
    console.log("4. Delete Student");
    console.log("5. Update Student");
    console.log("6. Course Management");
    console.log("7. Attendance Management");
    console.log("8. Result Management");
    console.log("9. Student Statistics");
    console.log("10. Department Report");
    console.log("11. Course Enrollment Report");
    console.log("12. Low Attendance Report");
    console.log("13. Scholarship Eligibility Report");
    console.log("14. Backup Data");
    console.log("15. Restore Backup");
    console.log("16. Low CGPA Report");
    console.log("17. View Audit Logs");
    console.log("18. Change Password");
    console.log("19. Student Transcript");
    console.log("20. Dashboard");
    console.log("21. Export Student Statistics");
    console.log("22. User Statistics Report");
    console.log("23. Add User");
    console.log("24. View Users");
    console.log("25. Delete Users");
    console.log("26. Logout");

    rl.question("Choose an option: ", function(option) {

        switch (option) {

            case "1":
                addStudent();
                break;

            case "2":
                viewStudents();
                break;

            case "3":
                searchStudent();
                break;

            case "4":
                deleteStudent();
                break;

            case "5":
                updateStudent();
                break;

            case "6":
                showCourseMenu();
                break;

            case "7":
                showAttendanceMenu();
                break;

            case "8":
                showResultMenu();
                break;

            case "9":
                showStudentStatistics();
                break;

            case "10":
                departmentReport();
                break;
            
            case "11":
                courseEnrollmentReport();
                break;

            case "12":
                lowAttendanceReport();
                break;

            case "13":
                scholarshipEligibilityReport();
                break;

            case "14":
                backupData();
                break;

            case "15":
                restoreBackup();
                break;

            case "16":
                lowCGPAReport();
                break;

            case "17":
                viewAuditLogs();
                break;

            case "18":
                changePassword();
                break;

            case "19":
                studentTranscript();
                break;

            case "20":
                dashboard();
                break;

            case "21":
                exportStudentStatistics();
                break;

            case "22":
                userStatisticsReport();
                break;

            case "23":
                addUser();
                break;

            case "24":
                viewUsers();
                break;

            case "25":
                deleteUser();
                break;

            case "26":
                console.log(
                    "Logged out successfully"
                );

                currentUser = null;

                showLoginMenu();
                break;

            default:
                console.log("Invalid option");
                goBackToMenu();
        }

    });
}


showLoginMenu();