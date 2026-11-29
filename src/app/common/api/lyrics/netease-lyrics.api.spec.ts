import { NeteaseLyricsApi } from './netease-lyrics.api';
import { HttpClient } from '@angular/common/http';
import { of } from 'rxjs';

describe('NeteaseLyricsApi', () => {
    describe('constructor', () => {
        it('should create', () => {
            const api = new NeteaseLyricsApi({} as unknown as HttpClient);
            expect(api).toBeDefined();
            expect(api.sourceName).toEqual('NeteaseLyrics');
        });
    });

    describe('getLyricsAsync', () => {
        it('should return lyrics when song is found', async () => {
            const httpClientMock = {
                post: jest.fn().mockReturnValue(of('{"result":{"songs":[{"id":12345,"name":"Song"}]}}')),
                get: jest.fn().mockReturnValue(of({ lrc: { version: 1, lyric: '[00:01.00]Test lyric' } })),
            } as unknown as HttpClient;

            const api = new NeteaseLyricsApi(httpClientMock);
            const result = await api.getLyricsAsync('Artist', 'Title');

            expect(result.sourceName).toEqual('NeteaseLyrics');
            expect(result.text).toEqual('[00:01.00]Test lyric');
        });

        it('should return empty lyrics when song is not found', async () => {
            const httpClientMock = {
                post: jest.fn().mockReturnValue(of('{"code":-462}')),
                get: jest.fn().mockReturnValue(of(null)),
            } as unknown as HttpClient;

            const api = new NeteaseLyricsApi(httpClientMock);
            const result = await api.getLyricsAsync('Artist', 'Title');

            expect(result.text).toEqual('');
        });
    });
});
