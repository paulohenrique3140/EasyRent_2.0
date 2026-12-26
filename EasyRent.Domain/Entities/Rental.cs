using EasyRent.Domain.Enums;
namespace EasyRent.Domain.Entities;

public class Rental
{
    public int Id { get; set; }
    public Client Client { get; set; }
    public Vehicle Vehicle { get; set; }
    public string Locator { get; set; }
    public DateTime PickupAt { get; set; }
    public DateTime ExpectedReturnAt { get; set; }
    public DateTime? ActualReturnAt { get; set; }
    public decimal DailyRate { get; set; }
    public InsuranceType InsuranceType { get; set; }
    public decimal InsuranceDailyRate { get; private set; }
    public decimal TotalAmount { get; private set; }
    public RentalStatus RentalStatus { get; private set; } = RentalStatus.Booked;

    public Rental(Client client, Vehicle vehicle, string locator, DateTime pickupAt, DateTime expectedReturnAt, decimal dailyRate, InsuranceType insuranceType)
    {
        Client = client;
        Vehicle = vehicle;
        Locator = locator;
        PickupAt = pickupAt;
        ExpectedReturnAt = expectedReturnAt;
        DailyRate = dailyRate;
        InsuranceType = insuranceType;
        InsuranceDailyRate = GetInsuranceDailyRate();
        TotalAmount = CalculateTotalAmount(expectedReturnAt);
    }

    public int CalculateRentalDays(DateTime returnAt)
    {
        if (returnAt <= PickupAt)
            throw new ArgumentException("Return date must be after pickup date.");

        TimeSpan duration = returnAt - PickupAt;
        return (int)Math.Ceiling(duration.TotalDays);
    }

    private decimal GetInsuranceDailyRate()
    {
        switch (InsuranceType)
        {
            case InsuranceType.Basic:
                return 39.90m;
                
            case InsuranceType.Plus:
                return 69.90m;
                
            case InsuranceType.Premium:
                return 99.90m;                
            default:
                throw new ArgumentException("Invalid insurance type.");
        }
    }

    public decimal CalculateTotalAmount(DateTime returnAt)
    {
        return CalculateRentalDays(returnAt) * (DailyRate + InsuranceDailyRate);
    }
}
