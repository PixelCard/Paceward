using UrbanStep.Domain.Entity.ECustomer;

namespace UrbanStep.Application.UseCase.Customer_UC.Loyalty
{
    public sealed class CustomerLoyaltyPolicy
    {
        private const decimal VndPerPoint = 10_000m;
        private const int SilverThreshold = 500;
        private const int GoldThreshold = 2_000;
        private const int DiamondThreshold = 5_000;

        public int CalculateEarnedPoints(decimal grandTotal)
        {
            if (grandTotal <= 0m)
                return 0;

            var points = decimal.Floor(grandTotal / VndPerPoint);
            if (points <= 0m)
                return 0;

            return points > int.MaxValue ? int.MaxValue : (int)points;
        }

        public CustomerRank ResolveRank(int memberPoint)
        {
            var point = Math.Max(0, memberPoint);

            if (point >= DiamondThreshold) return CustomerRank.Diamond;
            if (point >= GoldThreshold) return CustomerRank.Gold;
            if (point >= SilverThreshold) return CustomerRank.Silver;
            return CustomerRank.Standard;
        }

        public LoyaltyProgress GetNextRankProgress(int memberPoint)
        {
            var point = Math.Max(0, memberPoint);
            var rank = ResolveRank(point);

            return rank switch
            {
                CustomerRank.Standard => BuildProgress(rank, CustomerRank.Silver, point, 0, SilverThreshold),
                CustomerRank.Silver => BuildProgress(rank, CustomerRank.Gold, point, SilverThreshold, GoldThreshold),
                CustomerRank.Gold => BuildProgress(rank, CustomerRank.Diamond, point, GoldThreshold, DiamondThreshold),
                _ => new LoyaltyProgress(rank, null, 0, 100m)
            };
        }

        private static LoyaltyProgress BuildProgress(
            CustomerRank currentRank,
            CustomerRank nextRank,
            int memberPoint,
            int lowerBound,
            int upperBound)
        {
            var clampedPoint = Math.Clamp(memberPoint, lowerBound, upperBound);
            var pointsToNext = Math.Max(0, upperBound - memberPoint);
            var span = upperBound - lowerBound;

            if (span <= 0)
                return new LoyaltyProgress(currentRank, nextRank, pointsToNext, 100m);

            var progress = ((decimal)(clampedPoint - lowerBound) / span) * 100m;
            return new LoyaltyProgress(currentRank, nextRank, pointsToNext, decimal.Round(progress, 2));
        }
    }

    public sealed record LoyaltyProgress(
        CustomerRank CurrentRank,
        CustomerRank? NextRank,
        int PointsToNextRank,
        decimal ProgressPercent
    );
}
