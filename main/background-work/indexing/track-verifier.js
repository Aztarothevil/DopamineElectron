class TrackVerifier {
    constructor(fileAccess) {
        this.fileAccess = fileAccess;
    }

    isTrackOutOfDate(track) {
        if (track.fileSize === 0) {
            return true;
        }

        if (typeof this.fileAccess.getFileSizeAndDateModifiedInTicks === 'function') {
            const { fileSizeInBytes, dateModifiedInTicks } = this.fileAccess.getFileSizeAndDateModifiedInTicks(track.path);
            return track.fileSize !== fileSizeInBytes || track.dateFileModified !== dateModifiedInTicks;
        }

        if (track.fileSize !== this.fileAccess.getFileSizeInBytes(track.path)) {
            return true;
        }

        return track.dateFileModified !== this.fileAccess.getDateModifiedInTicks(track.path);
    }

    doesTrackNeedIndexing(track) {
        if (track.needsIndexing === undefined || track.needsIndexing === null) {
            return true;
        }

        if (Number.isNaN(track.needsIndexing)) {
            return true;
        }

        return track.needsIndexing === 1;
    }
}

exports.TrackVerifier = TrackVerifier;
