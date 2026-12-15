namespace UrbanStep.Application.UseCaseDTO.StatisticsDTO
{
    public sealed class RevenueStatisticsResponseDTO
    {
        public RevenueStatisticsSummaryDTO Summary { get; set; } = new();
        public List<RevenueStatisticsPointDTO> Series { get; set; } = new();
        public RevenueStatisticsRangeDTO Range { get; set; } = new();
    }

    public sealed class RevenueStatisticsRangeDTO
    {
        public DateTime From { get; set; }
        public DateTime To { get; set; }
    }
}

