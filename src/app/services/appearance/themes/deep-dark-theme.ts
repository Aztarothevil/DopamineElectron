import { Theme } from '../theme/theme';
import { ThemeAuthor } from '../theme/theme-author';
import { ThemeCoreColors } from '../theme/theme-core-colors';
import { ThemeNeutralColors } from '../theme/theme-neutral-colors';
import { ThemeOptions } from '../theme/theme-options';

export class DeepDarkTheme {
    public static create(author: ThemeAuthor): Theme {
        const darkColors: ThemeNeutralColors = new ThemeNeutralColors(
            '#e0e0e0', // windowButtonIcon
            'rgba(255, 255, 255, 0.05)', // hoveredItemBackground
            'rgba(28, 124, 226, 0.18)', // selectedItemBackground
            '#888888', // tabText
            '#ffffff', // selectedTabText
            '#161616', // mainBackground
            '#111111', // headerBackground
            '#111111', // footerBackground
            '#171717', // sidePaneBackground
            '#e0e0e0', // primaryText
            '#888888', // secondaryText
            '#242424', // sliderBackground
            '#1c7ce2', // sliderThumbBackground
            '#1c1c1c', // albumCoverBackground
            '#1a1a1a', // headerSeparator
            '#1c1c1c', // paneSeparators
            '#222222', // settingsSeparators
            '#222222', // contextMenuSeparators
            '#1c7ce2', // scrollBars
            '#1c1c1c', // searchBox
            '#e0e0e0', // searchBoxText
            '#888888', // searchBoxIcon
            '#161616', // dialogBackground
            '#ffffff', // primaryButtonText
            '#262626', // secondaryButtonBackground
            '#e0e0e0', // secondaryButtonText
            '#ffffff', // tooltipText
            '#2a2a2a', // buttonBorder
            '#ffffff', // highlightForeground
        );

        const lightColors: ThemeNeutralColors = new ThemeNeutralColors(
            '#333333',
            'rgba(0, 0, 0, 0.05)',
            'rgba(28, 124, 226, 0.12)',
            '#777777',
            '#111111',
            '#f5f5f5',
            '#ebebeb',
            '#ebebeb',
            '#f0f0f0',
            '#111111',
            '#666666',
            '#cccccc',
            '#1c7ce2',
            '#e0e0e0',
            '#dcdcdc',
            '#e0e0e0',
            '#d0d0d0',
            '#d0d0d0',
            '#1c7ce2',
            '#ffffff',
            '#111111',
            '#777777',
            '#f5f5f5',
            '#ffffff',
            '#dddddd',
            '#222222',
            '#ffffff',
            '#cccccc',
            '#ffffff',
        );

        const options: ThemeOptions = new ThemeOptions(false);

        return new Theme(
            'Deep Dark',
            author,
            new ThemeCoreColors('#1c7ce2', '#38bdf8', '#1c7ce2'),
            darkColors,
            lightColors,
            options,
        );
    }
}
