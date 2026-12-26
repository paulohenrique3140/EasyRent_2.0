using Microsoft.Data.SqlClient;
using EasyRent.Domain.Entities;
using EasyRent.Domain.Enums;
using Microsoft.Extensions.Configuration;

namespace EasyRent.Infrastructure.Repositories;

public class VehicleRepository
{
    private readonly string connectionString;

    public VehicleRepository(IConfiguration configuration)
    {
        connectionString = configuration.GetConnectionString("EasyRent") ?? throw new InvalidOperationException("Connection string not found");
    }

    public int AddVehicle(Vehicle vehicle)
    {
        using SqlConnection connection = new SqlConnection(connectionString);
        connection.Open();

        string query = @"INSERT INTO VEHICLE (Model, Brand, CarBody, Color, CarYear, DailyRate, LicensePlate, IsAvailable)
                        OUTPUT INSERTED.Id
                        VALUES (@Model, @Brand, @CarBody, @Color, @CarYear, @DailyRate, @LicensePlate, @IsAvailable)";

        using SqlCommand command = new SqlCommand(query, connection);
        command.Parameters.AddWithValue("@Model", vehicle.Model);
        command.Parameters.AddWithValue("@Brand", vehicle.Brand);
        command.Parameters.AddWithValue("@CarBody", (int)vehicle.CarBody);
        command.Parameters.AddWithValue("@Color", vehicle.Color);
        command.Parameters.AddWithValue("@CarYear", vehicle.CarYear);
        command.Parameters.AddWithValue("@DailyRate", vehicle.DailyRate);
        command.Parameters.AddWithValue("@LicensePlate", vehicle.LicensePlate);
        command.Parameters.AddWithValue("@IsAvailable", vehicle.IsAvailable);
        int id = Convert.ToInt32(command.ExecuteScalar());
        vehicle.SetId(id);

        return id;
    }

    public List<Vehicle> GetAllVehicles(int page, int pageSize)
    {
        using SqlConnection connection = new SqlConnection(connectionString);
        connection.Open();
        List<Vehicle> vehicles = new List<Vehicle>();
        int offset = (page - 1) * pageSize;

        string query = @"SELECT Id, Model, Brand, CarBody, Color, CarYear, DailyRate, LicensePlate, IsAvailable, IsActive
                        FROM Vehicle 
                        WHERE IsActive = 1
                        ORDER BY Id
                        OFFSET @Offset ROWS
                        FETCH NEXT @PageSize ROWS ONLY";

        using SqlCommand command = new SqlCommand(query, connection);
        command.Parameters.AddWithValue("@Offset", offset);
        command.Parameters.AddWithValue("@PageSize", pageSize);
        using SqlDataReader reader = command.ExecuteReader();

        while (reader.Read())
        {
            Vehicle vehicle = new Vehicle(
                  reader.GetString(reader.GetOrdinal("Model")),
                  reader.GetString(reader.GetOrdinal("Brand")),
                  (CarBody)Convert.ToInt32(reader["CarBody"]),
                  reader.GetString(reader.GetOrdinal("Color")),
                  Convert.ToInt32(reader["CarYear"]),
                  Convert.ToDecimal(reader["DailyRate"]),
                  reader.GetString(reader.GetOrdinal("LicensePlate"))
                );
            vehicle.SetId(Convert.ToInt32(reader["Id"]));
            vehicle.UpdateAvailability(Convert.ToBoolean(reader["IsAvailable"]));
            bool isActive = Convert.ToBoolean(reader["IsActive"]);
            if (!isActive)
            {
                vehicle.Deactivate();
            }
            vehicles.Add(vehicle);
        }

        return vehicles;
    }

    public Vehicle? GetVehicle(int id)
    {
        using SqlConnection connection = new SqlConnection(connectionString);
        connection.Open();

        string query = @"SELECT Id, Model, Brand, CarBody, Color, CarYear, DailyRate, LicensePlate, IsAvailable, IsActive
                        FROM Vehicle WHERE Id = @Id";

        using SqlCommand command = new SqlCommand(query, connection);
        command.Parameters.AddWithValue("@Id", id);
        using SqlDataReader reader = command.ExecuteReader();
        if (reader.Read())
        {
            Vehicle vehicle = new Vehicle(
                reader["Model"].ToString()!,
                reader["Brand"].ToString()!,
                (CarBody)Convert.ToInt32(reader["CarBody"]),
                reader["Color"].ToString()!,
                Convert.ToInt32(reader["CarYear"]),
                Convert.ToDecimal(reader["DailyRate"]),
                reader["LicensePlate"].ToString()!
                );
            vehicle.SetId(Convert.ToInt32(reader["Id"]));
            bool isAvailable = Convert.ToBoolean(reader["IsAvailable"]);
            bool isActive = Convert.ToBoolean(reader["IsActive"]);
            vehicle.UpdateAvailability(isAvailable);
            if (!isActive)
            {
                vehicle.Deactivate();
            }
            return vehicle;
        }
        return null;
    }

    public bool UpdateVehicle(Vehicle vehicle)
    {
        using SqlConnection connection = new SqlConnection(connectionString);
        connection.Open();

        string query = @"Update Vehicle SET Model = @Model,
                         Brand = @Brand,
                         CarBody = @CarBody,
                         Color = @Color,
                         CarYear = @CarYear,
                         DailyRate = @DailyRate,
                         LicensePlate = @LicensePlate
                         WHERE Id = @Id";

        using SqlCommand command = new SqlCommand(query, connection);
        command.Parameters.AddWithValue("@Model", vehicle.Model);
        command.Parameters.AddWithValue("@Brand", vehicle.Brand);
        command.Parameters.AddWithValue("@CarBody", (int)vehicle.CarBody);
        command.Parameters.AddWithValue("@Color", vehicle.Color);
        command.Parameters.AddWithValue("@CarYear", vehicle.CarYear);
        command.Parameters.AddWithValue("@DailyRate", vehicle.DailyRate);
        command.Parameters.AddWithValue("@LicensePlate", vehicle.LicensePlate);
        command.Parameters.AddWithValue("@Id", vehicle.Id);

        return command.ExecuteNonQuery() > 0;
    }

    public bool DeactivateVehicle(int id)
    {
        using SqlConnection connection = new SqlConnection(connectionString);
        connection.Open();

        string query = @"UPDATE VEHICLE 
                        SET IsActive = 0
                        WHERE Id = @Id AND IsActive = 1";

        using SqlCommand command = new SqlCommand(query, connection);
        command.Parameters.AddWithValue("@Id", id);
        return command.ExecuteNonQuery() > 0;
    }

    public int CountActiveVehicles()
    {
        using SqlConnection connection = new SqlConnection(connectionString);
        connection.Open();

        string query = @"SELECT COUNT(*) FROM Vehicle WHERE IsActive = 1";

        using SqlCommand command = new SqlCommand(query, connection);
        int quantity = Convert.ToInt32(command.ExecuteScalar());

        return quantity;
    }

    public List<Vehicle> GetAvailableVehicles(DateTime pickupAt, DateTime returnAt)
    {
        using SqlConnection connection = new SqlConnection(connectionString);
        connection.Open();
        List<Vehicle> vehicles = new List<Vehicle>();

        string query = @"SELECT v.Id, v.Model, v.Brand, v.CarBody, v.Color, v.CarYear,
                        v.DailyRate, v.LicensePlate, v.IsAvailable, v.IsActive
                       FROM Vehicle v
                       WHERE v.IsActive = 1 AND v.IsAvailable = 1
                       AND NOT EXISTS (
                       SELECT 1
                       FROM Rental r
                       WHERE r.VehicleId = v.Id
                         AND @PickupAt < DATEADD(HOUR, 2, r.ExpectedReturnAt)
                         AND @ReturnAt > DATEADD(HOUR, -2, r.PickupAt)
                         AND r.Status IN (1, 2)
                   )
                 ORDER BY v.Id";

        using SqlCommand command = new SqlCommand(query, connection);
        command.Parameters.AddWithValue("@PickupAt", pickupAt);
        command.Parameters.AddWithValue("@ReturnAt", returnAt);

        using SqlDataReader reader = command.ExecuteReader();
        while (reader.Read())
        {
            Vehicle vehicle = new Vehicle(
            reader.GetString(reader.GetOrdinal("Model")),
            reader.GetString(reader.GetOrdinal("Brand")),
            (CarBody)Convert.ToInt32(reader["CarBody"]),
            reader.GetString(reader.GetOrdinal("Color")),
            Convert.ToInt32(reader["CarYear"]),
            Convert.ToDecimal(reader["DailyRate"]),
            reader.GetString(reader.GetOrdinal("LicensePlate")));
            vehicle.SetId(Convert.ToInt32(reader["Id"]));
            vehicle.UpdateAvailability(Convert.ToBoolean(reader["IsAvailable"]));
            bool isActive = Convert.ToBoolean(reader["IsActive"]);
            if (!isActive)
            {
                vehicle.Deactivate();
            }
            vehicles.Add(vehicle);
        }
        return vehicles;
    }
}
