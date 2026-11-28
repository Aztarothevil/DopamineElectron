import { Migration } from '../migration';

export class Migration15 extends Migration {
    public id: number = 15;
    public name: string = 'Migration15';

    public up(): void {
        // Convert existing 1-10 scale (or whatever remains > 5) in NewRating to 1-5 scale
        // Values > 5 were from the 10-point scale: 10 -> 5, 8 -> 4, 6 -> 3, etc.
        // Also ensure integer division/rounding.
        this.sql(`
            UPDATE Track
            SET NewRating = CASE
                WHEN NewRating > 5 THEN CAST(ROUND(NewRating / 2.0) AS INT)
                WHEN NewRating < 0 THEN 0
                ELSE NewRating
            END
            WHERE NewRating IS NOT NULL;
        `);
    }
}
