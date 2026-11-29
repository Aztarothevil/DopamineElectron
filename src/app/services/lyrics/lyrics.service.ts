import { Injectable } from '@angular/core';
import { TrackModel } from '../track/track-model';
import { EmbeddedLyricsGetter } from './embedded-lyrics-getter';
import { LrcLyricsGetter } from './lrc-lyrics-getter';
import { OnlineLyricsGetter } from './online-lyrics-getter';
import { StringUtils } from '../../common/utils/string-utils';
import { SettingsBase } from '../../common/settings/settings.base';
import { LyricsModel } from './lyrics-model';
import { Logger } from '../../common/logger';
import { LyricsServiceBase } from './lyrics.service.base';
import { SrtLyricsGetter } from './srt-lyrics-getter';
import { ILyricsGetter } from './i-lyrics-getter';
import { LyricsSourceType } from '../../common/api/lyrics/lyrics-source-type';
import { FileAccessBase } from '../../common/io/file-access.base';

@Injectable()
export class LyricsService implements LyricsServiceBase {
    public constructor(
        private embeddedLyricsGetter: EmbeddedLyricsGetter,
        private lrcLyricsGetter: LrcLyricsGetter,
        private srtLyricsGetter: SrtLyricsGetter,
        private onlineLyricsGetter: OnlineLyricsGetter,
        private settings: SettingsBase,
        private fileAccess: FileAccessBase,
        private logger: Logger,
    ) {}

    private cachedOnlineLyrics: LyricsModel | undefined;

    public clearCache(): void {
        this.cachedOnlineLyrics = undefined;
    }

    public async getLyricsAsync(track: TrackModel): Promise<LyricsModel> {
        if (this.settings.showRichLyrics) {
            const srtLyrics = await this.tryGetLyricsAsync(track, this.srtLyricsGetter, 'SRT');

            if (!StringUtils.isNullOrWhiteSpace(srtLyrics.plainText)) {
                return srtLyrics;
            }

            const lrcLyrics = await this.tryGetLyricsAsync(track, this.lrcLyricsGetter, 'LRC');

            if (!StringUtils.isNullOrWhiteSpace(lrcLyrics.plainText)) {
                return lrcLyrics;
            }
        }

        const embeddedLyrics = await this.tryGetLyricsAsync(track, this.embeddedLyricsGetter, 'embedded');

        if (!StringUtils.isNullOrWhiteSpace(embeddedLyrics.plainText)) {
            // Comportamiento del commit C#: si el archivo de audio ya tiene letra embebida y existe un .lrc local obsoleto, se borra
            this.deleteLrcFileIfExists(track);
            return embeddedLyrics;
        }

        if (
            this.cachedOnlineLyrics !== undefined &&
            this.cachedOnlineLyrics.track !== undefined &&
            track !== undefined &&
            this.cachedOnlineLyrics.track.path === track.path
        ) {
            return this.cachedOnlineLyrics;
        }

        if (this.settings.downloadLyricsOnline) {
            const onlineLyrics = await this.tryGetLyricsAsync(track, this.onlineLyricsGetter, 'online');
            this.cachedOnlineLyrics = onlineLyrics;

            // Comportamiento del commit C# 57f6339:
            // if (lyrics.SourceType == SourceTypeEnum.Online) { File.WriteAllText(lrcFile, lyrics.Text); }
            if (
                onlineLyrics &&
                onlineLyrics.sourceType === LyricsSourceType.online &&
                !StringUtils.isNullOrWhiteSpace(onlineLyrics.plainText)
            ) {
                this.saveLrcFile(track, onlineLyrics.plainText);
            }

            return onlineLyrics;
        }

        return LyricsModel.empty(track);
    }

    private saveLrcFile(track: TrackModel, text: string): void {
        try {
            if (!track || StringUtils.isNullOrWhiteSpace(track.path)) {
                return;
            }
            const trackPathWithoutExt = this.fileAccess.getPathWithoutExtension(track.path);
            const lrcFilePath = `${trackPathWithoutExt}.lrc`;
            this.fileAccess.writeToFile(lrcFilePath, text);
        } catch (e: unknown) {
            this.logger.error(e, 'Could not save downloaded online lyrics to .lrc file', 'LyricsService', 'saveLrcFile');
        }
    }

    private deleteLrcFileIfExists(track: TrackModel): void {
        try {
            if (!track || StringUtils.isNullOrWhiteSpace(track.path)) {
                return;
            }
            const trackPathWithoutExt = this.fileAccess.getPathWithoutExtension(track.path);
            const lrcFilePath = `${trackPathWithoutExt}.lrc`;
            if (this.fileAccess.pathExists(lrcFilePath)) {
                this.fileAccess.deleteFileIfExistsAsync(lrcFilePath);
            }
        } catch {
            // Ignorar
        }
    }

    private async tryGetLyricsAsync(track: TrackModel, getter: ILyricsGetter, source: string): Promise<LyricsModel> {
        try {
            return (await getter.getLyricsAsync(track)) ?? LyricsModel.empty(track);
        } catch (e: unknown) {
            this.logger.error(e, `Could not get ${source} lyrics`, 'LyricsService', 'getLyricsAsync');

            return LyricsModel.empty(track);
        }
    }
}
