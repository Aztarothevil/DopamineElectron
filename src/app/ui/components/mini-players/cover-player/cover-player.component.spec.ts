import { CoverPlayerComponent } from './cover-player.component';
import { AppearanceServiceBase } from '../../../../services/appearance/appearance.service.base';
import { IMock, Mock } from 'typemoq';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { NavigationServiceBase } from '../../../../services/navigation/navigation.service.base';
import { AudioVisualizer } from '../../../../services/playback/audio-visualizer';
import { AudioVisualizerServiceBase } from '../../../../services/audio-visualizer/audio-visualizer.service.base';
import { DocumentProxy } from '../../../../common/io/document-proxy';
import { ContextMenuOpener } from '../../context-menu-opener';
import { SettingsBase } from '../../../../common/settings/settings.base';
import { DesktopBase } from '../../../../common/io/desktop.base';
import { PlaybackService } from '../../../../services/playback/playback.service';
import { MetadataService } from '../../../../services/metadata/metadata.service';
import { LyricsServiceBase } from '../../../../services/lyrics/lyrics.service.base';
import { LrcLyricsGetter } from '../../../../services/lyrics/lrc-lyrics-getter';
import { PlaybackInformationService } from '../../../../services/playback-information/playback-information.service';

describe('CoverPlayerComponent', () => {
    let appearanceServiceMock: IMock<AppearanceServiceBase>;
    let contextMenuOpenerMock: IMock<ContextMenuOpener>;
    let settingsMock: IMock<SettingsBase>;
    let playbackServiceMock: IMock<PlaybackService>;
    let navigationServiceMock: IMock<NavigationServiceBase>;
    let matBottomSheetMock: IMock<MatBottomSheet>;
    let audioVisualizerMock: IMock<AudioVisualizer>;
    let audioVisualizerServiceMock: IMock<AudioVisualizerServiceBase>;
    let documentProxyMock: IMock<DocumentProxy>;
    let desktopMock: IMock<DesktopBase>;
    let metadataServiceMock: IMock<MetadataService>;
    let lyricsServiceMock: IMock<LyricsServiceBase>;
    let lrcLyricsGetterMock: IMock<LrcLyricsGetter>;
    let playbackInformationServiceMock: IMock<PlaybackInformationService>;

    let component: CoverPlayerComponent;

    beforeEach(() => {
        appearanceServiceMock = Mock.ofType<AppearanceServiceBase>();
        contextMenuOpenerMock = Mock.ofType<ContextMenuOpener>();
        settingsMock = Mock.ofType<SettingsBase>();
        playbackServiceMock = Mock.ofType<PlaybackService>();
        navigationServiceMock = Mock.ofType<NavigationServiceBase>();
        matBottomSheetMock = Mock.ofType<MatBottomSheet>();
        audioVisualizerMock = Mock.ofType<AudioVisualizer>();
        audioVisualizerServiceMock = Mock.ofType<AudioVisualizerServiceBase>();
        documentProxyMock = Mock.ofType<DocumentProxy>();
        desktopMock = Mock.ofType<DesktopBase>();
        metadataServiceMock = Mock.ofType<MetadataService>();
        lyricsServiceMock = Mock.ofType<LyricsServiceBase>();
        lrcLyricsGetterMock = Mock.ofType<LrcLyricsGetter>();
        playbackInformationServiceMock = Mock.ofType<PlaybackInformationService>();

        component = new CoverPlayerComponent(
            appearanceServiceMock.object,
            contextMenuOpenerMock.object,
            settingsMock.object,
            playbackServiceMock.object,
            navigationServiceMock.object,
            matBottomSheetMock.object,
            audioVisualizerServiceMock.object,
            audioVisualizerMock.object,
            documentProxyMock.object,
            desktopMock.object,
            metadataServiceMock.object,
            lyricsServiceMock.object,
            lrcLyricsGetterMock.object,
            playbackInformationServiceMock.object,
        );
    });

    describe('constructor', () => {
        it('should create', () => {
            // Assert
            expect(component).toBeDefined();
        });
    });
});
