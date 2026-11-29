import { ILyricsApi } from './i-lyrics.api';
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Lyrics } from './lyrics';
import { SettingsBase } from '../../settings/settings.base';
import { StringUtils } from '../../utils/string-utils';

export interface NeteaseLyricModel {
    lrc?: {
        version?: number;
        lyric?: string;
    };
    tlyric?: {
        version?: number;
        lyric?: string;
    };
}

@Injectable()
export class NeteaseLyricsApi implements ILyricsApi {
    private readonly apiSearchResultLimit: string = '1';
    private readonly apiLyricsFormat: string = 'song/lyric?os=pc&id={0}&lv=-1&tv=-1';
    private readonly apiRootUrl: string = 'https://music.163.com/api/';

    public constructor(
        private httpClient: HttpClient,
        private settings?: SettingsBase,
    ) {}

    public get sourceName(): string {
        return 'NeteaseLyrics';
    }

    private get enableTLyric(): boolean {
        // En C#: this.enableTLyric = SettingsClient.Get<string>("Appearance", "Language") == "ZH-CN";
        return this.settings ? this.settings.language === 'zh-CN' : false;
    }

    private get defaultHeaders(): HttpHeaders {
        return new HttpHeaders({
            'Accept-Language': 'en-US,zh-CN;q=0.8,zh;q=0.6,en;q=0.7',
            'Connection': 'keep-alive',
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/64.0.3282.186 Safari/537.36',
            'Referer': 'https://music.163.com/',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        });
    }

    private async parseTrackIdAsync(artist: string, title: string): Promise<string> {
        const body = new HttpParams()
            .set('s', `${title} ${artist}`)
            .set('offset', '0')
            .set('limit', this.apiSearchResultLimit)
            .set('type', '1');

        const headers = this.defaultHeaders.set('Content-Type', 'application/x-www-form-urlencoded');

        // Intento 1: search/pc (tal como en la clase NeteaseLyricsApi de C#)
        let response = '';
        try {
            response = await this.httpClient
                .post(`${this.apiRootUrl}search/pc`, body.toString(), {
                    headers: headers,
                    responseType: 'text',
                })
                .toPromise();
        } catch {
            response = '';
        }

        // Si search/pc requiere verificación/captcha o no devuelve el id, fallback al endpoint moderno cloudsearch/pc
        if (!response || response.includes('"code":-462') || !response.includes('"id":')) {
            try {
                response = await this.httpClient
                    .post(`${this.apiRootUrl}cloudsearch/pc`, body.toString(), {
                        headers: headers,
                        responseType: 'text',
                    })
                    .toPromise();
            } catch {
                response = '';
            }
        }

        if (StringUtils.isNullOrWhiteSpace(response)) {
            return '';
        }

        // Extracción idéntica a C#:
        // int start = response.IndexOf("\",\"id\":") + 7;
        // int end = response.IndexOf(",\"position\":", start);
        // return response.Substring(start, end - start);
        const searchPattern = '","id":';
        let start = response.indexOf(searchPattern);
        if (start !== -1) {
            start += searchPattern.length;
            const end = response.indexOf(',"position":', start);
            if (end !== -1 && end > start) {
                return response.substring(start, end);
            }
        }

        // Si la estructura del JSON no contiene position (ej. cloudsearch), parsear por JSON
        try {
            const parsed = JSON.parse(response);
            const song = parsed?.result?.songs?.[0];
            if (song && song.id) {
                return song.id.toString();
            }
        } catch {
            // Ignorar
        }

        return '';
    }

    private async parseLyricsAsync(trackId: string): Promise<string> {
        if (StringUtils.isNullOrWhiteSpace(trackId)) {
            return '';
        }

        const lyricUrl = `${this.apiRootUrl}${this.apiLyricsFormat.replace('{0}', trackId)}`;
        const headers = this.defaultHeaders;

        const resJson = await this.httpClient
            .get<NeteaseLyricModel>(lyricUrl, { headers: headers })
            .toPromise();

        if (!resJson) {
            return '';
        }

        if (!resJson.tlyric || StringUtils.isNullOrWhiteSpace(resJson.tlyric.lyric) || !this.enableTLyric) {
            return resJson.lrc && resJson.lrc.lyric ? resJson.lrc.lyric : '';
        } else {
            return resJson.tlyric.lyric || '';
        }
    }

    public async getLyricsAsync(artist: string, title: string): Promise<Lyrics> {
        try {
            const trackId = await this.parseTrackIdAsync(artist, title);
            if (StringUtils.isNullOrWhiteSpace(trackId)) {
                return Lyrics.empty();
            }

            const lyricsText = await this.parseLyricsAsync(trackId);
            if (StringUtils.isNullOrWhiteSpace(lyricsText)) {
                return Lyrics.empty();
            }

            return new Lyrics(this.sourceName, lyricsText);
        } catch {
            return Lyrics.empty();
        }
    }
}
