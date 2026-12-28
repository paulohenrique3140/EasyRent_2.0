using EasyRent.Domain.Enums;

namespace EasyRent.Api.DTOs.VehicleDTOs;

public class AvailableVehicleResponseDto
{
    public int Id { get; set; }
    public string Model { get; set; } = string.Empty;
    public string Brand { get; set; } = string.Empty;
    public CarBody CarBody { get; set; }
    public string Color { get; set; } = string.Empty;
    public int CarYear { get; set; }
    public decimal DailyRate { get; set; }
    public string LicensePlate { get; set; } = string.Empty;
    public int RentalDays { get; set; }
    public decimal EstimatedAmount { get; set; }
}
