import { Injectable } from '@angular/core';
import { NeteaseLyricsApi } from '../common/api/lyrics/netease-lyrics.api';
import { Lyrics } from '../common/api/lyrics/lyrics';

@Injectable()
export class IntegrationTestRunner {
    public constructor(
        private neteaseLyricsApi: NeteaseLyricsApi,
    ) {}

    public async executeTestsAsync(): Promise<void> {
        await this.getLyricsFromNeteaseLyricsTestAsync();
    }

    private async getLyricsFromNeteaseLyricsTestAsync(): Promise<void> {
        const lyrics: Lyrics = await this.neteaseLyricsApi.getLyricsAsync('Massive Attack', 'Teardrop');
        this.assertIsTrue('getLyricsFromNeteaseLyricsTestAsync', lyrics.text.includes('Love, love is a verb'));
    }

    private assertIsTrue(testName: string, condition: boolean): void {
        if (!condition) {
            throw new Error(`${testName} FAILED`);
        }
    }
}
