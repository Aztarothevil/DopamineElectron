import { IMock, Mock, Times } from 'typemoq';
import { CollectionPlaybackPaneComponent } from './collection-playback-pane.component';
import { AppearanceServiceBase } from '../../../../services/appearance/appearance.service.base';
import { NavigationServiceBase } from '../../../../services/navigation/navigation.service.base';
import { SettingsBase } from '../../../../common/settings/settings.base';
import { DialogServiceBase } from '../../../../services/dialog/dialog.service.base';
import { SwitchPlayerService } from '../../../../services/player-switcher/switch-player.service';

describe('CollectionPlaybackPaneComponent', () => {
    let appearanceServiceMock: IMock<AppearanceServiceBase>;
    let settingsMock: IMock<SettingsBase>;
    let navigationServiceMock: IMock<NavigationServiceBase>;
    let dialogServiceMock: IMock<DialogServiceBase>;
    let switchPlayerServiceMock: IMock<SwitchPlayerService>;
    let component: CollectionPlaybackPaneComponent;

    beforeEach(() => {
        appearanceServiceMock = Mock.ofType<AppearanceServiceBase>();
        settingsMock = Mock.ofType<SettingsBase>();
        navigationServiceMock = Mock.ofType<NavigationServiceBase>();
        dialogServiceMock = Mock.ofType<DialogServiceBase>();
        switchPlayerServiceMock = Mock.ofType<SwitchPlayerService>();
        component = new CollectionPlaybackPaneComponent(
            appearanceServiceMock.object,
            settingsMock.object,
            navigationServiceMock.object,
            dialogServiceMock.object,
            switchPlayerServiceMock.object,
        );
    });

    describe('constructor', () => {
        it('should create', () => {
            // Arrange

            // Act

            // Assert
            expect(component).toBeDefined();
        });

        it('should define appearanceService', () => {
            // Arrange

            // Act

            // Assert
            expect(component.appearanceService).toBeDefined();
        });

        it('should define settings', () => {
            // Arrange

            // Act

            // Assert
            expect(component.settings).toBeDefined();
        });
    });

    describe('showPlaybackQueue', () => {
        it('should request to show the playback queue', () => {
            // Arrange

            // Act
            component.showPlaybackQueue();

            // Assert
            navigationServiceMock.verify((x) => x.showPlaybackQueue(), Times.exactly(1));
        });
    });

    describe('showNowPlaying', () => {
        it('should toggle player', async () => {
            // Arrange

            // Act
            await component.showNowPlayingAsync();

            // Assert
            switchPlayerServiceMock.verify((x) => x.togglePlayerAsync(), Times.exactly(1));
        });
    });

    describe('showEqualizerAsync', () => {
        it('should request to show the equalizer dialog', async () => {
            // Arrange

            // Act
            await component.showEqualizerAsync();

            // Assert
            dialogServiceMock.verify((x) => x.showEqualizerDialogAsync(), Times.exactly(1));
        });
    });
});
