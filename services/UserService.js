const FileManager = require("../utils/FileManager");

class UserService {
    constructor() {
        this.fileManager = new FileManager();
        this.filePath = "data/users.json";
    }

    addUser(user) {
        this.fileManager.appendData(this.filePath, user);
    }

    getAllUsers() {
        return this.fileManager.readData(this.filePath);
    }

    getUserByUsername(username) {
        const users = this.getAllUsers();

        return users.find(
            user => user.username === username
        );
    }

    login(username, password) {
        const user = this.getUserByUsername(username);

        if (!user) {
            return null;
        }

        if (user.password !== password) {
            return null;
        }

        return user;
    }

    createDefaultAdmin() {
        const users = this.getAllUsers();

        if (users.length === 0) {
            const admin = {
                userId: "U001",
                username: "admin",
                password: "admin123",
                role: "Admin"
            };

            this.addUser(admin);
        }
    }

    updateUser(userId, updatedData) {

    const users =
        this.getAllUsers();

    const updatedUsers =
            users.map(user => {

                if (user.userId === userId) {

                    return {
                        ...user,
                        ...updatedData
                    };

                }

                return user;

            });

        this.fileManager.writeData(
            this.filePath,
            updatedUsers
        );

    }

    getUserById(userId) {

        const users =
            this.getAllUsers();

        return users.find(
            user => user.userId === userId
        );

    }

    deleteUser(userId) {

        const users =
            this.getAllUsers();

        const updatedUsers =
            users.filter(
                user => user.userId !== userId
            );

        this.fileManager.writeData(
            this.filePath,
            updatedUsers
        );

        }
}


module.exports = UserService;