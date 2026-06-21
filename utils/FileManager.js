const fs = require("fs")

class FileManager {
    readData(filePath) {
        const data = fs.readFileSync(filePath, "utf8");
        return JSON.parse(data);
    }

    writeData(filePath, data) {
        fs.writeFileSync(
            filePath,
            JSON.stringify(data, null, 2),
            "utf8"
        );
    }

    appendData(filePath, data) {
        const existingData = this.readData(filePath);
        existingData.push(data);
        this.writeData(filePath, existingData);
    }

    deleteData(filePath, key, id) {
        const existingData = this.readData(filePath);

        const updatedData = existingData.filter(
            record => record[key] !== id
        );

        this.writeData(filePath, updatedData);
    }
}

module.exports = FileManager;