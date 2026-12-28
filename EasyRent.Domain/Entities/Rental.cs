using EasyRent.Domain.Enums;
using System.Security.Cryptography;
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

    public static int CalculateRentalDays(DateTime pickupAt, DateTime returnAt)
    {
        if (returnAt <= pickupAt)
            throw new ArgumentException("Return date must be after pickup date.");

        TimeSpan duration = returnAt - pickupAt;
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
        return CalculateRentalDays(PickupAt, returnAt) * (DailyRate + InsuranceDailyRate);
    }

    public static string GenerateLocator()
    {
        const string allowed = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
        string locator = "ER";

        for (int i = 1; i <= 6; i++)
        {
            int position = RandomNumberGenerator.GetInt32(allowed.Length);
            locator += allowed[position];
        }

        return locator;
    }

    public void SetId(int id)
    {
        if (Id != 0)
            throw new InvalidOperationException("Rental ID has already been assigned.");

        Id = id;
    }
}
