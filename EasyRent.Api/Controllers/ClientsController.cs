using EasyRent.Api.DTOs.ClientDTOs;
using EasyRent.Domain.Entities;
using EasyRent.Infrastructure.Repositories;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using System.ComponentModel.DataAnnotations;

namespace EasyRent.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ClientsController : ControllerBase
{
    private readonly ClientRepository _clientRepository;

    public ClientsController(ClientRepository clientRepository)
    {
        _clientRepository = clientRepository;
    }

    [HttpPost]
    public IActionResult AddClient([FromBody] CreateClientDto dto)
    {
        Client client = new Client(
            dto.Name,
            dto.Email,
            dto.Phone,
            dto.CPF,
            dto.CNH,
            dto.IsRideshareDriver
            );

        try
        {
            int id = _clientRepository.AddClient(client);
            return Ok(id);
        }
        catch (SqlException ex) when (ex.Number == 2627 || ex.Number == 2601)
        {
            return Conflict("Email, CPF or CNH already registered.");
        }
    }

    [HttpGet]
    public IActionResult GetAllClients(
        [FromQuery]
        [Range(1, 100000, ErrorMessage = "Page must be between 1 and 100000")] int page = 1, 
        
        [FromQuery]
        [Range(1, 100, ErrorMessage = "Page size must be between 1 and 100")] int pageSize = 10)
    {
        
        List<Client> clients = _clientRepository.GetAllClients(page, pageSize);
        List<ClientResponseDto> responses = new List<ClientResponseDto>();
        int quantity = _clientRepository.CountActiveClients();
        
        foreach (Client c in clients)
        {
            ClientResponseDto clientDto = new ClientResponseDto
            {
                Id = c.Id,
                Name = c.Name,
                Email = c.Email,
                Phone = c.Phone,
                CPF = c.CPF,
                CNH = c.CNH,
                IsRideshareDriver = c.IsRideshareDriver,
                IsActive = c.IsActive
            };
            responses.Add(clientDto);
        }
        
        PagedClientResponseDto pagedClientResponseDto = new PagedClientResponseDto();
        pagedClientResponseDto.Items = responses;
        pagedClientResponseDto.Page = page;
        pagedClientResponseDto.PageSize = pageSize;
        pagedClientResponseDto.TotalItems = quantity;


        return Ok(pagedClientResponseDto);
    }

    [HttpGet("{id}")]
    public IActionResult GetClient(int id)
    {
        Client? client = _clientRepository.GetClient(id);
        if (client == null)
        {
            return NotFound();
        }
        ClientResponseDto response = new ClientResponseDto
        {
            Id = client.Id,
            Name = client.Name,
            Email = client.Email,
            Phone = client.Phone,
            CPF = client.CPF,
            CNH = client.CNH,
            IsRideshareDriver = client.IsRideshareDriver,
            IsActive = client.IsActive
        };
        return Ok(response);
    }

    [HttpPut("{id}")]
    public IActionResult PutClient(int id, [FromBody] UpdateClientDto dto)
    {
        Client? client = _clientRepository.GetClient(id);
        if (client == null)
        {
            return NotFound();
        }
        client.Name = dto.Name;
        client.Email = dto.Email;
        client.Phone = dto.Phone;
        client.IsRideshareDriver = dto.IsRideshareDriver;

        try
        {
            bool updated = _clientRepository.UpdateClient(client);
            if (!updated)
            {
                return NotFound();
            }
            return Ok();
        }
        catch (SqlException ex) when (ex.Number == 2627 || ex.Number == 2601)
        {
            return Conflict("Email already registered.");
        }
    }

    [HttpPatch("{id}/deactivate")]
    public IActionResult DeactivateClient(int id)
    {
        bool deactivated = _clientRepository.DeactivateClient(id);
        if (!deactivated)
        {
            return NotFound();
        }
        return NoContent();
    }
}
