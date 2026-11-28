const { RatingConverter } = require('./rating-converter');

describe('RatingConverter', () => {
    describe('starToPopMRating', () => {
        it('should return 0 when given 0', () => {
            const popMRating = RatingConverter.starToPopMRating(0);
            expect(popMRating).toEqual(0);
        });

        it('should return 1 when given 1', () => {
            const popMRating = RatingConverter.starToPopMRating(1);
            expect(popMRating).toEqual(1);
        });

        it('should return 64 when given 2', () => {
            const popMRating = RatingConverter.starToPopMRating(2);
            expect(popMRating).toEqual(64);
        });

        it('should return 128 when given 3', () => {
            const popMRating = RatingConverter.starToPopMRating(3);
            expect(popMRating).toEqual(128);
        });

        it('should return 196 when given 4', () => {
            const popMRating = RatingConverter.starToPopMRating(4);
            expect(popMRating).toEqual(196);
        });

        it('should return 255 when given 5', () => {
            const popMRating = RatingConverter.starToPopMRating(5);
            expect(popMRating).toEqual(255);
        });

        it('should return 255 when given > 5', () => {
            const popMRating = RatingConverter.starToPopMRating(10);
            expect(popMRating).toEqual(255);
        });
    });

    describe('popMToStarRating', () => {
        it('should return 0 when given 0', () => {
            const starRating = RatingConverter.popMToStarRating(0);
            expect(starRating).toEqual(0);
        });

        it('should return 1 when given 1', () => {
            const starRating = RatingConverter.popMToStarRating(1);
            expect(starRating).toEqual(1);
        });

        it('should return 2 when given 64', () => {
            const starRating = RatingConverter.popMToStarRating(64);
            expect(starRating).toEqual(2);
        });

        it('should return 3 when given 128', () => {
            const starRating = RatingConverter.popMToStarRating(128);
            expect(starRating).toEqual(3);
        });

        it('should return 4 when given 196', () => {
            const starRating = RatingConverter.popMToStarRating(196);
            expect(starRating).toEqual(4);
        });

        it('should return 5 when given 255', () => {
            const starRating = RatingConverter.popMToStarRating(255);
            expect(starRating).toEqual(5);
        });

        it('should map intermediate values to nearest 1-5 star', () => {
            expect(RatingConverter.popMToStarRating(13)).toEqual(1);
            expect(RatingConverter.popMToStarRating(54)).toEqual(2);
            expect(RatingConverter.popMToStarRating(118)).toEqual(3);
            expect(RatingConverter.popMToStarRating(186)).toEqual(4);
            expect(RatingConverter.popMToStarRating(242)).toEqual(5);
        });
    });
});
