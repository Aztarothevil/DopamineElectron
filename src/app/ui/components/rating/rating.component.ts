import { Component, Input } from '@angular/core';
import { TrackModel } from '../../../services/track/track-model';
import { MetadataService } from '../../../services/metadata/metadata.service';
import { DialogServiceBase } from '../../../services/dialog/dialog.service.base';
import { TranslatorServiceBase } from '../../../services/translator/translator.service.base';
import { AppearanceServiceBase } from '../../../services/appearance/appearance.service.base';

@Component({
    selector: 'app-rating',
    host: { style: 'display: flex; align-items: center' },
    templateUrl: './rating.component.html',
    styleUrls: ['./rating.component.scss'],
})
export class RatingComponent {
    private _track: TrackModel;

    public constructor(
        private metadataService: MetadataService,
        private dialogService: DialogServiceBase,
        private translatorService: TranslatorServiceBase,
        private appearanceService: AppearanceServiceBase,
    ) {}

    @Input()
    public fontSize: number = this.appearanceService.selectedFontSize;

    @Input()
    public lineHeight: number = 1;

    @Input()
    public set track(v: TrackModel) {
        this._track = v;
    }

    public get track(): TrackModel {
        return this._track;
    }

    public stars = [1, 2, 3, 4, 5];

    public async onStarClickAsync(event: MouseEvent, starIndex: number): Promise<void> {
        // Direct 1-5 rating without half-stars
        let newRating = starIndex;

        // Clicking same rating again resets to 0
        if (this._track.rating === newRating) {
            newRating = 0;
        }

        await this.setRatingAsync(newRating);
    }

    public getStarClass(starIndex: number): string {
        if (this._track == undefined) {
            return 'far fa-star secondary-text';
        }

        const rating = this._track.rating ?? 0;

        // In 1-5 scale, a star is full if current rating >= starIndex
        if (rating >= starIndex) {
            return 'fas fa-star accent-color-important'; // full
        }

        return 'far fa-star secondary-text'; // empty
    }

    public async setRatingAsync(rating: number): Promise<void> {
        if (this._track == undefined) {
            return;
        }

        let ratingToSet: number = rating;

        if (this._track.rating === rating) {
            ratingToSet = 0;
        }

        this._track.rating = ratingToSet;

        try {
            await this.metadataService.saveTrackRatingAsync(this._track);
        } catch (error) {
            this.dialogService.showErrorDialog(await this.translatorService.getAsync('save-rating-error'));
        }
    }
}
