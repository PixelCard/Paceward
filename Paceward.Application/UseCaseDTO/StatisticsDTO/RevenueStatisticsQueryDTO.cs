namespace UrbanStep.Application.UseCaseDTO.StatisticsDTO
{
    public sealed class RevenueStatisticsQueryDTO
    {
        public DateTime? From { get; set; }
        public DateTime? To { get; set; }
        public string GroupBy { get; set; } = "day";
    }
}

