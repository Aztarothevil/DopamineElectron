/**
 * POPM (Popularimeter) rating values are not standardized across music players.
 * Most applications only support full-star ratings, and those that support half-stars
 * often use different mappings. The values below reflect the most commonly reported
 * mappings for MusicBee and MediaMonkey, gathered from user forums and community
 * documentation.
 *
 * Star Rating to POPM Value
 * 0.0 stars (starRating = 0) = popMRating 0
 * 0.5 stars (starRating = 1) = popMRating 13
 * 1.0 stars (starRating = 2) = popMRating 1
 * 1.5 stars (starRating = 3) = popMRating 54
 * 2.0 stars (starRating = 4) = popMRating 64
 * 2.5 stars (starRating = 5) = popMRating 118
 * 3.0 stars (starRating = 6) = popMRating 128
 * 3.5 stars (starRating = 7) = popMRating 186
 * 4.0 stars (starRating = 8) = popMRating 196
 * 4.5 stars (starRating = 9) = popMRating 242
 * 5.0 stars (starRating = 10) = popMRating 255
 */
export class RatingConverter {
    public static starToPopMRating(starRating: number): number {
        switch (starRating) {
            case 0:
                return 0;
            case 1:
                return 1;
            case 2:
                return 64;
            case 3:
                return 128;
            case 4:
                return 196;
            case 5:
                return 255;
            default:
                if (starRating > 5) {
                    return 255;
                }
                return 0;
        }
    }

    public static popMToStarRating(popMRating: number): number {
        // Full stars (1 to 5) directly mapped
        if (popMRating === 0) {
            return 0;
        } else if (popMRating === 1) {
            return 1;
        } else if (popMRating === 64) {
            return 2;
        } else if (popMRating === 128) {
            return 3;
        } else if (popMRating === 196) {
            return 4;
        } else if (popMRating >= 255) {
            return 5;
        }

        // Buckets for arbitrary POPM values (mapped to closest full star 1-5)
        if (popMRating < 32) {
            return 1;
        } else if (popMRating < 96) {
            return 2;
        } else if (popMRating < 162) {
            return 3;
        } else if (popMRating < 225) {
            return 4;
        } else {
            return 5;
        }
    }
}
