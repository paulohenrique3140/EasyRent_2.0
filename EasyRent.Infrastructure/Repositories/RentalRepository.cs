using EasyRent.Domain.Entities;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;
using System.Data.SqlTypes;

namespace EasyRent.Infrastructure.Repositories;

public class RentalRepository
{
    private readonly string connectionString;

    public RentalRepository(IConfiguration configuration)
    {
        connectionString = configuration.GetConnectionString("EasyRent") ?? throw new InvalidOperationException("Connection string not found");
    }

    public int AddRental(Rental rental)
    {
        using SqlConnection connection = new SqlConnection(connectionString);
        connection.Open();

        string query = @"INSERT INTO Rental (ClientId, VehicleId, Locator, PickupAt, ExpectedReturnAt, DailyRate, InsuranceType, InsuranceDailyRate, TotalAmount, Status)
                        OUTPUT INSERTED.Id 
                        VALUES (@ClientId, @VehicleId, @Locator, @PickupAt, @ExpectedReturnAt, @DailyRate, @InsuranceType,
          @InsuranceDailyRate, @TotalAmount, @Status)";

        using SqlCommand command = new SqlCommand(query, connection);
        command.Parameters.AddWithValue("@ClientId", rental.Client.Id);
        command.Parameters.AddWithValue("@VehicleId", rental.Vehicle.Id);
        command.Parameters.AddWithValue("@Locator", rental.Locator);
        command.Parameters.AddWithValue("@PickupAt", rental.PickupAt);
        command.Parameters.AddWithValue("@ExpectedReturnAt", rental.ExpectedReturnAt);
        command.Parameters.AddWithValue("@DailyRate", rental.DailyRate);
        command.Parameters.AddWithValue("@InsuranceType", (int)rental.InsuranceType);
        command.Parameters.AddWithValue("@InsuranceDailyRate", rental.InsuranceDailyRate);
        command.Parameters.AddWithValue("@TotalAmount", rental.TotalAmount);
        command.Parameters.AddWithValue("@Status", (int)rental.RentalStatus);
        int id = Convert.ToInt32(command.ExecuteScalar());
        rental.SetId(id);
        return id;
    }

    public bool HasConflict(int vehicleId, DateTime pickupAt, DateTime returnAt)
    {
        string query = @"
            SELECT COUNT(*) 
            FROM Rental
            WHERE VehicleId = @VehicleId
            AND @PickupAt < DATEADD(HOUR, 2, ExpectedReturnAt)
            AND @ReturnAt > DATEADD(HOUR, -2, PickupAt)
            AND Status IN (1, 2)";

        using SqlConnection connection = new SqlConnection(connectionString);
        connection.Open();
        using SqlCommand command = new SqlCommand(query, connection);
        command.Parameters.AddWithValue("@VehicleId", vehicleId);
        command.Parameters.AddWithValue("@PickupAt", pickupAt);
        command.Parameters.AddWithValue("@ReturnAt", returnAt);

        int conflicts = (int)command.ExecuteScalar();
        return conflicts > 0;
    }
}
