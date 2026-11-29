import { AfterViewInit, Component, ElementRef, HostListener, OnDestroy, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { AppearanceServiceBase } from '../../../../services/appearance/appearance.service.base';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { CoverPlayerPlaybackQueueComponent } from './cover-player-playback-queue/cover-player-playback-queue.component';
import { CoverPlayerVolumeControlComponent } from './cover-player-volume-control/cover-player-volume-control.component';
import { NavigationServiceBase } from '../../../../services/navigation/navigation.service.base';
import { enterLeftToRight, enterRightToLeft } from '../../../animations/animations';
import { animate, state, style, transition, trigger } from '@angular/animations';
import { DocumentProxy } from '../../../../common/io/document-proxy';
import { AudioVisualizer } from '../../../../services/playback/audio-visualizer';
import { AudioVisualizerServiceBase } from '../../../../services/audio-visualizer/audio-visualizer.service.base';
import { ContextMenuOpener } from '../../context-menu-opener';
import { MatMenuTrigger } from '@angular/material/menu';
import { SettingsBase } from '../../../../common/settings/settings.base';
import { DesktopBase } from '../../../../common/io/desktop.base';
import { PlaybackService } from '../../../../services/playback/playback.service';
import { MetadataService } from '../../../../services/metadata/metadata.service';
import { LyricsServiceBase } from '../../../../services/lyrics/lyrics.service.base';
import { LyricsModel } from '../../../../services/lyrics/lyrics-model';
import { LyricsSourceType } from '../../../../common/api/lyrics/lyrics-source-type';
import { PlaybackInformationService } from '../../../../services/playback-information/playback-information.service';
import { PlaybackInformation } from '../../../../services/playback-information/playback-information';
import { TrackModel } from '../../../../services/track/track-model';
import { StringUtils } from '../../../../common/utils/string-utils';
import { PromiseUtils } from '../../../../common/utils/promise-utils';
import { LrcLyricsGetter } from '../../../../services/lyrics/lrc-lyrics-getter';
import { PlaybackProgress } from '../../../../services/playback/playback-progress';
import { Subscription } from 'rxjs';

export interface LyricLineItem {
    text: string;
    timestamp: number; // in milliseconds, -1 if no timestamp
    duration: number; // in milliseconds
    index: number;
    isHighlighted?: boolean;
}

@Component({
    selector: 'app-cover-player',
    host: { style: 'display: block' },
    templateUrl: './cover-player.component.html',
    styleUrls: ['./cover-player.component.scss'],
    encapsulation: ViewEncapsulation.None,
    animations: [
        enterLeftToRight,
        enterRightToLeft,
        trigger('controlsVisibility', [
            state(
                'visible',
                style({
                    opacity: 1,
                }),
            ),
            state(
                'hidden',
                style({
                    opacity: 0,
                }),
            ),
            transition('hidden => visible', animate('.25s')),
            transition('visible => hidden', animate('1s')),
        ]),
        trigger('background1Animation', [
            state(
                'fade-out',
                style({
                    opacity: 0,
                }),
            ),
            state(
                'fade-in-dark',
                style({
                    opacity: 0.12,
                }),
            ),
            state(
                'fade-in-light',
                style({
                    opacity: 0.22,
                }),
            ),
            transition('fade-out => fade-in-dark', animate('1s')),
            transition('fade-out => fade-in-light', animate('1s')),
            transition('fade-in => fade-out', animate('1s')),
        ]),
        trigger('background2Animation', [
            state(
                'fade-out',
                style({
                    opacity: 0,
                }),
            ),
            state(
                'fade-in-dark',
                style({
                    opacity: 0.12,
                }),
            ),
            state(
                'fade-in-light',
                style({
                    opacity: 0.22,
                }),
            ),
            transition('fade-out => fade-in-dark', animate('1s')),
            transition('fade-out => fade-in-light', animate('1s')),
            transition('fade-in => fade-out', animate('1s')),
        ]),
    ],
})
export class CoverPlayerComponent implements OnInit, AfterViewInit, OnDestroy {
    private timerId: number = 0;
    private subscription: Subscription = new Subscription();

    public background1IsUsed: boolean = false;
    public background1: string = '';
    public background2: string = '';
    public background1Animation: string = 'fade-out';
    public background2Animation: string = 'fade-in-dark';

    public track: TrackModel | undefined;
    public lyrics: LyricsModel | undefined;
    public lyricLines: LyricLineItem[] = [];
    public activeLyricIndex: number = -1;
    public isBusy: boolean = false;
    public lyricsSourceTypeEnum: typeof LyricsSourceType = LyricsSourceType;

    private highlightTimerId?: number;
    private animationFrameId?: number;
    private currentScrollTop: number = 0;
    private targetScrollTop: number = 0;
    private previousTrackPath: string = '';

    public constructor(
        public appearanceService: AppearanceServiceBase,
        public contextMenuOpener: ContextMenuOpener,
        public settings: SettingsBase,
        public playbackService: PlaybackService,
        private navigationService: NavigationServiceBase,
        private _bottomSheet: MatBottomSheet,
        public audioVisualizerService: AudioVisualizerServiceBase,
        private audioVisualizer: AudioVisualizer,
        private documentProxy: DocumentProxy,
        private desktop: DesktopBase,
        private metadataService: MetadataService,
        private lyricsService: LyricsServiceBase,
        private lrcLyricsGetter: LrcLyricsGetter,
        private playbackInformationService: PlaybackInformationService,
    ) {}

    @ViewChild('lyricsScrollContainer', { read: ElementRef, static: false })
    public lyricsScrollContainer: ElementRef;

    @ViewChild('coverPlayerContextMenuAnchor', { read: MatMenuTrigger, static: false })
    public coverPlayerContextMenu: MatMenuTrigger;

    public controlsVisibility: string = 'visible';
    public playbackQueueIsVisible: boolean = false;

    public get hasLyrics(): boolean {
        return this.lyrics != undefined && !StringUtils.isNullOrWhiteSpace(this.lyrics.plainText);
    }

    public get hasRichLyrics(): boolean {
        return this.lyricLines != null && this.lyricLines.length > 0 && this.lyricLines.some(l => l.timestamp >= 0);
    }

    public get showRichLyrics(): boolean {
        return this.settings.showRichLyrics;
    }

    public get musicColorClass(): string {
        if (!this.track || !this.track.bitRate) {
            return 'music-color-standard';
        }
        if (this.track.bitRate > 2000) {
            return 'music-color-hi-res';
        }
        if (this.track.bitRate > 510) {
            return 'music-color-cd';
        }
        return 'music-color-standard';
    }

    public ngOnInit(): void {
        this.desktop.setWindowAlwaysOnTop(this.settings.miniPlayerAlwaysOnTop);

        document.addEventListener('mousemove', () => {
            this.resetTimer();
        });

        document.addEventListener('mousedown', () => {
            this.resetTimer();
        });

        this.resetTimer();
        this.initializeSubscriptions();
        this.startHighlightTimer();
        this.startScrollAnimation();
        PromiseUtils.noAwait(this.loadCurrentTrackAndLyricsAsync());
    }

    public ngOnDestroy(): void {
        clearTimeout(this.timerId);
        this.stopHighlightTimer();
        this.stopScrollAnimation();
        this.subscription.unsubscribe();
    }

    private startHighlightTimer(): void {
        if (this.highlightTimerId === undefined) {
            this.highlightTimerId = window.setInterval(() => {
                if (this.playbackService.isPlaying) {
                    const currentMs = this.playbackService.getCurrentProgress().progressSeconds * 1000;
                    this.updateActiveLyricLine(currentMs);
                }
            }, 30);
        }
    }

    private stopHighlightTimer(): void {
        if (this.highlightTimerId !== undefined) {
            window.clearInterval(this.highlightTimerId);
            this.highlightTimerId = undefined;
        }
    }

    private startScrollAnimation(): void {
        const animate = (): void => {
            if (this.lyricsScrollContainer && this.lyricsScrollContainer.nativeElement) {
                const container = this.lyricsScrollContainer.nativeElement;

                if (this.playbackService.isPlaying && this.lyricLines.length > 0) {
                    const currentMs = this.playbackService.getCurrentProgress().progressSeconds * 1000;
                    const computed = this.calculateContinuousScrollTarget(container, currentMs);
                    if (computed !== undefined) {
                        this.targetScrollTop = computed;
                    }
                }

                const diff = this.targetScrollTop - this.currentScrollTop;

                if (Math.abs(diff) > 0.1) {
                    if (Math.abs(diff) > 200) {
                        this.currentScrollTop = this.targetScrollTop;
                    } else {
                        const step = diff * 0.1;
                        this.currentScrollTop += Math.abs(step) < 0.15 ? diff : step;
                    }
                    container.scrollTop = this.currentScrollTop;
                }
            }
            this.animationFrameId = requestAnimationFrame(animate);
        };
        this.animationFrameId = requestAnimationFrame(animate);
    }

    private stopScrollAnimation(): void {
        if (this.animationFrameId !== undefined) {
            cancelAnimationFrame(this.animationFrameId);
            this.animationFrameId = undefined;
        }
    }

    private initializeSubscriptions(): void {
        this.subscription.add(
            this.playbackService.playbackStarted$.subscribe(() => {
                PromiseUtils.noAwait(this.setBackgroundsAsync());
            }),
        );

        this.subscription.add(
            this.playbackService.playbackStopped$.subscribe(() => {
                PromiseUtils.noAwait(this.setBackgroundsAsync());
            }),
        );

        this.subscription.add(
            this.playbackInformationService.playingNextTrack$.subscribe((info: PlaybackInformation) => {
                this.track = info.track;
                PromiseUtils.noAwait(this.loadLyricsAsync(info.track));
                PromiseUtils.noAwait(this.setBackgroundsAsync());
            }),
        );

        this.subscription.add(
            this.playbackInformationService.playingPreviousTrack$.subscribe((info: PlaybackInformation) => {
                this.track = info.track;
                PromiseUtils.noAwait(this.loadLyricsAsync(info.track));
                PromiseUtils.noAwait(this.setBackgroundsAsync());
            }),
        );

        this.subscription.add(
            this.playbackInformationService.playingNoTrack$.subscribe(() => {
                this.track = undefined;
                this.lyrics = undefined;
                this.lyricLines = [];
                this.activeLyricIndex = -1;
                this.previousTrackPath = '';
                PromiseUtils.noAwait(this.setBackgroundsAsync());
            }),
        );

        this.subscription.add(
            this.playbackService.progressChanged$.subscribe((progress: PlaybackProgress) => {
                this.updateActiveLyricLine(progress.progressSeconds * 1000);
            }),
        );
    }

    private async loadCurrentTrackAndLyricsAsync(): Promise<void> {
        const info = await this.playbackInformationService.getCurrentPlaybackInformationAsync();
        this.track = info.track;
        await this.loadLyricsAsync(this.track);
        await this.setBackgroundsAsync();
    }

    private async loadLyricsAsync(track: TrackModel | undefined): Promise<void> {
        if (!track) {
            this.lyrics = undefined;
            this.lyricLines = [];
            this.activeLyricIndex = -1;
            return;
        }

        if (track.bitRate) {
            this.appearanceService.updateMusicColor(track.bitRate);
        }

        if (this.previousTrackPath === track.path && this.lyrics != undefined) {
            return;
        }

        this.isBusy = true;
        try {
            let lyricsResult = await this.lrcLyricsGetter.getLyricsAsync(track);
            if (!lyricsResult || StringUtils.isNullOrWhiteSpace(lyricsResult.plainText)) {
                lyricsResult = await this.lyricsService.getLyricsAsync(track);
            }
            this.lyrics = lyricsResult;
            this.buildLyricLines();
        } catch {
            this.lyrics = undefined;
            this.lyricLines = [];
        } finally {
            this.isBusy = false;
        }

        this.previousTrackPath = track.path;
    }

    private buildLyricLines(): void {
        this.lyricLines = [];
        this.activeLyricIndex = -1;
        this.currentScrollTop = 0;
        this.targetScrollTop = 0;
        if (this.lyricsScrollContainer && this.lyricsScrollContainer.nativeElement) {
            this.lyricsScrollContainer.nativeElement.scrollTop = 0;
        }

        if (!this.lyrics) {
            return;
        }

        const rawLines: LyricLineItem[] = [];

        if (
            this.lyrics.textLines &&
            this.lyrics.startTimeStamps &&
            this.lyrics.textLines.length > 0 &&
            this.lyrics.startTimeStamps.length === this.lyrics.textLines.length
        ) {
            for (let i = 0; i < this.lyrics.textLines.length; i++) {
                rawLines.push({
                    text: this.lyrics.textLines[i],
                    timestamp: Math.round(this.lyrics.startTimeStamps[i] * 1000),
                    duration: 0,
                    index: i,
                });
            }
        } else if (!StringUtils.isNullOrWhiteSpace(this.lyrics.plainText)) {
            const lines = this.lyrics.plainText.split(/\r?\n/);
            const timestampRegex = /\[(\d{1,3}):(\d{2})[.:](\d{2,3})\]/g;
            let index = 0;

            for (const line of lines) {
                if (line.trim().length === 0) {
                    continue;
                }

                if (/^\[[a-zA-Z]+?:.*?\]/.test(line)) {
                    continue;
                }

                const matches: RegExpExecArray[] = [];
                let match: RegExpExecArray | null;
                timestampRegex.lastIndex = 0;
                while ((match = timestampRegex.exec(line)) !== null) {
                    matches.push(match);
                }

                if (matches.length > 0) {
                    const text = line.replace(timestampRegex, '').trim();
                    for (const m of matches) {
                        const mins = parseInt(m[1], 10);
                        const secs = parseInt(m[2], 10);
                        const frac = m[3];
                        const ms = Math.round((mins * 60 + secs + parseInt(frac, 10) / Math.pow(10, frac.length)) * 1000);
                        rawLines.push({
                            text: text,
                            timestamp: ms,
                            duration: 0,
                            index: index++,
                            isHighlighted: false,
                        });
                    }
                }
            }

            rawLines.sort((a, b) => a.timestamp - b.timestamp);
            rawLines.forEach((item, idx) => (item.index = idx));
        }

        if (rawLines.length === 0) {
            return;
        }

        for (let a = 0; a < rawLines.length - 1; a++) {
            rawLines[a].duration = Math.max(0, rawLines[a + 1].timestamp - rawLines[a].timestamp);
        }

        this.lyricLines = [...rawLines];

        if (this.lyricLines.length > 5) {
            for (let i = 0; i < 30; i++) {
                this.lyricLines.push({
                    text: '',
                    timestamp: -1,
                    duration: 0,
                    index: this.lyricLines.length,
                    isHighlighted: false,
                });
            }
        }
    }

    private updateActiveLyricLine(currentMs: number): void {
        if (!this.playbackService.isPlaying) {
            return;
        }

        if (!this.lyricLines || this.lyricLines.length === 0) {
            return;
        }

        let firstActiveIdx = -1;

        for (let i = 0; i < this.lyricLines.length; i++) {
            const line = this.lyricLines[i];
            if (line.timestamp < 0) {
                line.isHighlighted = false;
                continue;
            }

            let nextTime = 0;
            for (let j = i + 1; j < this.lyricLines.length; j++) {
                if (this.lyricLines[j].timestamp > line.timestamp) {
                    nextTime = this.lyricLines[j].timestamp;
                    break;
                }
            }

            const isHighlighted = currentMs >= line.timestamp && (nextTime === 0 || nextTime > currentMs);
            line.isHighlighted = isHighlighted;

            if (isHighlighted && firstActiveIdx === -1) {
                firstActiveIdx = i;
            }
        }

        this.activeLyricIndex = firstActiveIdx;
    }

    private calculateContinuousScrollTarget(container: HTMLElement, currentMs: number): number | undefined {
        const targetViewportAnchor = container.clientHeight * 0.40;

        let currentIdx = -1;
        for (let i = 0; i < this.lyricLines.length; i++) {
            if (this.lyricLines[i].timestamp >= 0 && currentMs >= this.lyricLines[i].timestamp) {
                currentIdx = i;
            } else if (this.lyricLines[i].timestamp > currentMs) {
                break;
            }
        }

        if (currentIdx === -1) {
            return 0;
        }

        const currentEl = document.getElementById('cover-lyric-line-' + currentIdx);
        if (!currentEl) {
            return undefined;
        }

        const currentPos = Math.max(0, (currentEl.offsetTop - container.offsetTop + currentEl.clientHeight / 2) - targetViewportAnchor);

        let nextIdx = -1;
        for (let j = currentIdx + 1; j < this.lyricLines.length; j++) {
            if (this.lyricLines[j].timestamp > this.lyricLines[currentIdx].timestamp) {
                nextIdx = j;
                break;
            }
        }

        if (nextIdx === -1) {
            return currentPos;
        }

        const nextEl = document.getElementById('cover-lyric-line-' + nextIdx);
        if (!nextEl) {
            return currentPos;
        }

        const nextPos = Math.max(0, (nextEl.offsetTop - container.offsetTop + nextEl.clientHeight / 2) - targetViewportAnchor);

        if (currentPos === 0 && nextPos === 0) {
            return 0;
        }

        const tStart = this.lyricLines[currentIdx].timestamp;
        const tEnd = this.lyricLines[nextIdx].timestamp;
        const duration = tEnd - tStart;

        if (duration <= 0) {
            return currentPos;
        }

        const progress = Math.min(1, Math.max(0, (currentMs - tStart) / duration));
        return currentPos + (nextPos - currentPos) * progress;
    }

    public async onLyricLineClick(line: LyricLineItem): Promise<void> {
        if (line && line.timestamp >= 0) {
            await this.playbackService.jumpToSecondAsync(line.timestamp / 1000);
        }
    }

    private async setBackgroundsAsync(): Promise<void> {
        const proposedBackground: string = await this.metadataService.createAlbumImageUrlAsync(this.playbackService.currentTrack, 0);

        if (this.background1IsUsed) {
            if (proposedBackground !== this.background1) {
                this.background2 = proposedBackground;
                this.background1Animation = 'fade-out';
                this.background2Animation = this.appearanceService.isUsingLightTheme ? 'fade-in-light' : 'fade-in-dark';
                this.background1IsUsed = false;
            }
        } else {
            if (proposedBackground !== this.background2) {
                this.background1 = proposedBackground;
                this.background1Animation = this.appearanceService.isUsingLightTheme ? 'fade-in-light' : 'fade-in-dark';
                this.background2Animation = 'fade-out';
                this.background1IsUsed = true;
            }
        }
    }

    public ngAfterViewInit(): void {
        this.setAudioVisualizer();
    }

    private setAudioVisualizer(): void {
        const canvas: HTMLCanvasElement = this.documentProxy.getCanvasById('coverPlayerAudioVisualizer');
        this.audioVisualizer.connectCanvas(canvas);
    }

    private resetTimer(): void {
        clearTimeout(this.timerId);
        this.controlsVisibility = 'visible';

        this.timerId = window.setTimeout(() => {
            this.controlsVisibility = 'hidden';
        }, 5000);
    }

    public openPlaybackQueue(): void {
        const ref = this._bottomSheet.open(CoverPlayerPlaybackQueueComponent);
        this.navigationService.refreshPlaybackQueueList();
        this.playbackQueueIsVisible = true;
        ref.backdropClick().subscribe(() => {
            this.playbackQueueIsVisible = false;
        });
    }

    public openVolumeControl(): void {
        this._bottomSheet.open(CoverPlayerVolumeControlComponent);
    }

    public onCoverPlayerContextMenu(event: MouseEvent): void {
        this.contextMenuOpener.open(this.coverPlayerContextMenu, event, undefined);
    }

    public onAlwaysOnTop(): void {
        this.settings.miniPlayerAlwaysOnTop = !this.settings.miniPlayerAlwaysOnTop;
        this.desktop.setWindowAlwaysOnTop(this.settings.miniPlayerAlwaysOnTop);
    }

    public onLockPosition(): void {
        this.settings.miniPlayerLockPosition = !this.settings.miniPlayerLockPosition;
    }
}

