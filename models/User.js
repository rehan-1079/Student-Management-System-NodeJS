class User {
    constructor(
        userId,
        username,
        password,
        role,
        studentId = null,
        createdAt = new Date()
    ) {
        this.userId = userId;
        this.username = username;
        this.password = password;
        this.role = role;
        this.studentId = studentId;
        this.createdAt = createdAt;
    }
}

module.exports = User;