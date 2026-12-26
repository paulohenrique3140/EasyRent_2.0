namespace EasyRent.Api.DTOs.VehicleDTOs
{
    public class PagedVehicleResponseDto
    {
        public List<VehicleResponseDto> Items { get; set; } = new List<VehicleResponseDto>();
        public int Page { get; set; }
        public int PageSize { get; set; }
        public int TotalItems { get; set; }
    }
}
