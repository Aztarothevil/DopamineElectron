const Database = require('better-sqlite3');

class DatabaseFactory {
    #database;

    constructor(fileAccess, workerProxy) {
        this.fileAccess = fileAccess;
        this.workerProxy = workerProxy;
    }

    create() {
        if (!this.#database) {
            const databaseFile = this.fileAccess.combinePath([this.workerProxy.applicationDataDirectory(), 'Dopamine.db']);
            this.#database = new Database(databaseFile);
        }

        return this.#database;
    }
}

exports.DatabaseFactory = DatabaseFactory;
