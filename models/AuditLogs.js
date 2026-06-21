class AuditLog {

    constructor(
        logId,
        action,
        description,
        timestamp
    ) {

        this.logId = logId;
        this.action = action;
        this.description = description;
        this.timestamp = timestamp;

    }

}

module.exports = AuditLog;