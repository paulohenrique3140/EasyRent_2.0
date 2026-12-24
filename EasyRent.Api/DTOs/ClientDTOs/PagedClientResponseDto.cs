namespace EasyRent.Api.DTOs.ClientDTOs;

public class PagedClientResponseDto
{
    public List<ClientResponseDto> Items { get; set; } = new List<ClientResponseDto>();
    public int Page { get; set; }
    public int PageSize { get; set; }
    public int TotalItems { get; set; }
}
