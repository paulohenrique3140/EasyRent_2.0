using EasyRent.Api.DTOs.RentalDTOs;
using EasyRent.Domain.Entities;
using EasyRent.Infrastructure.Repositories;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;

namespace EasyRent.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class RentalsController : ControllerBase
{
    private readonly VehicleRepository _vehicleRepository;
    private readonly ClientRepository _clientRepository;
    private readonly RentalRepository _rentalRepository;

    public RentalsController(VehicleRepository vehicleRepository, ClientRepository clientRepository, RentalRepository rentalRepository)
    {
        _vehicleRepository = vehicleRepository;
        _clientRepository = clientRepository;
        _rentalRepository = rentalRepository;
    }

    [HttpPost]
    public IActionResult AddRental([FromBody] CreateRentalDto dto)
    {
        if (dto.ExpectedReturnAt <= dto.PickupAt)
        {
            return BadRequest("Return date must be after pickup date.");
        }

        if (dto.PickupAt <= DateTime.Now)
        {
            return BadRequest("The pickup date cannot be in the past.");
        }

        Client? client = _clientRepository.GetClient(dto.ClientId);
        if (client == null || !client.IsActive)
        {
            return NotFound("Client not found.");
        }

        Vehicle? vehicle = _vehicleRepository.GetVehicle(dto.VehicleId);
        if (vehicle == null || !vehicle.IsActive)
        {
            return NotFound("Vehicle not found.");
        }

        if (!vehicle.IsAvailable)
        {
            return Conflict("Vehicle is not available for rental");
        }

        if (_rentalRepository.HasConflict(vehicle.Id, dto.PickupAt, dto.ExpectedReturnAt))
        {
            return Conflict("Vehicle is not available for this period.");
        }

        Rental rental = new Rental(
            client,
            vehicle,
            Rental.GenerateLocator(),
            dto.PickupAt,
            dto.ExpectedReturnAt,
            vehicle.DailyRate,
            dto.InsuranceType
            );
        
        try
        {
            _rentalRepository.AddRental(rental);
            return Ok(rental.Locator);
        }
        catch (SqlException ex) when (ex.Number == 2627 || ex.Number == 2601)
        {
            return Conflict("Rental already registered.");
        }
     }
}
