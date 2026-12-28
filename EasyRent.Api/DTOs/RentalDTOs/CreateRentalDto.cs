using EasyRent.Domain.Enums;
using System.ComponentModel.DataAnnotations;

namespace EasyRent.Api.DTOs.RentalDTOs;

public class CreateRentalDto
{
    public int ClientId { get; set; }
    public int VehicleId { get; set; }
    public DateTime PickupAt { get; set; }
    public DateTime ExpectedReturnAt { get; set; }

    [EnumDataType(typeof(InsuranceType))]
    public InsuranceType InsuranceType { get; set; }
}
