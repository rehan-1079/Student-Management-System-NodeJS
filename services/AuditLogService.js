const FileManager =
    require("../utils/FileManager");

class AuditLogService {

    constructor() {

        this.fileManager =
            new FileManager();

        this.filePath =
            "data/auditLogs.json";

    }

    addLog(log) {

        this.fileManager.appendData(
            this.filePath,
            log
        );

    }

    getAllLogs() {

        return this.fileManager.readData(
            this.filePath
        );

    }

}

module.exports = AuditLogService;