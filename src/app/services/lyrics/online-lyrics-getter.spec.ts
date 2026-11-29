import { MockCreator } from '../../testing/mock-creator';
import { LyricsModel } from './lyrics-model';
import { LyricsSourceType } from '../../common/api/lyrics/lyrics-source-type';
import { TrackModel } from '../track/track-model';
import { OnlineLyricsGetter } from './online-lyrics-getter';
import { IMock, It, Mock, Times } from 'typemoq';
import { Lyrics } from '../../common/api/lyrics/lyrics';
import { Logger } from '../../common/logger';
import { NeteaseLyricsApi } from '../../common/api/lyrics/netease-lyrics.api';

describe('OnlineLyricsGetter', () => {
    let neteaseLyricsApiMock: IMock<NeteaseLyricsApi>;
    let loggerMock: IMock<Logger>;

    beforeEach(() => {
        neteaseLyricsApiMock = Mock.ofType<NeteaseLyricsApi>();
        loggerMock = Mock.ofType<Logger>();
    });

    function createInstance(): OnlineLyricsGetter {
        return new OnlineLyricsGetter(neteaseLyricsApiMock.object, loggerMock.object);
    }

    describe('constructor', () => {
        it('should create', () => {
            const instance: OnlineLyricsGetter = createInstance();
            expect(instance).toBeDefined();
        });
    });

    describe('getLyricsAsync', () => {
        it('should return empty lyrics if track has no artist and title', async () => {
            const track: TrackModel = MockCreator.createTrackModel('path', '', '');
            const instance: OnlineLyricsGetter = createInstance();

            const lyricsModel: LyricsModel = await instance.getLyricsAsync(track);

            neteaseLyricsApiMock.verify((x) => x.getLyricsAsync(It.isAny(), It.isAny()), Times.never());
            expect(lyricsModel.track).toEqual(track);
            expect(lyricsModel.sourceName).toEqual('');
            expect(lyricsModel.sourceType).toEqual(LyricsSourceType.none);
            expect(lyricsModel.plainText).toEqual('');
        });

        it('should return lyrics from NeteaseLyrics if available', async () => {
            const track: TrackModel = MockCreator.createTrackModel('path', 'title', 'artists');
            const lyrics: Lyrics = new Lyrics('NeteaseLyrics', '[00:01.00]Song lyrics');
            neteaseLyricsApiMock
                .setup((x) => x.getLyricsAsync(track.rawFirstArtist, track.rawTitle))
                .returns(() => Promise.resolve(lyrics));
            const instance: OnlineLyricsGetter = createInstance();

            const lyricsModel: LyricsModel = await instance.getLyricsAsync(track);

            expect(lyricsModel.track).toEqual(track);
            expect(lyricsModel.sourceName).toEqual('NeteaseLyrics');
            expect(lyricsModel.sourceType).toEqual(LyricsSourceType.online);
            expect(lyricsModel.plainText).toEqual('[00:01.00]Song lyrics');
        });

        it('should return empty lyrics if NeteaseLyrics fails or returns empty', async () => {
            const track: TrackModel = MockCreator.createTrackModel('path', 'title', 'artists');
            neteaseLyricsApiMock
                .setup((x) => x.getLyricsAsync(track.rawFirstArtist, track.rawTitle))
                .returns(() => Promise.resolve(Lyrics.empty()));
            const instance: OnlineLyricsGetter = createInstance();

            const lyricsModel: LyricsModel = await instance.getLyricsAsync(track);

            expect(lyricsModel.plainText).toEqual('');
        });
    });
});
