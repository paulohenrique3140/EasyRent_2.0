using Microsoft.Data.SqlClient;
using EasyRent.Domain.Entities;
using Microsoft.Extensions.Configuration;

namespace EasyRent.Infrastructure.Repositories;

public class ClientRepository
{
    private readonly string connectionString;

    public ClientRepository(IConfiguration configuration)
    {
        connectionString = configuration.GetConnectionString("EasyRent") ?? throw new InvalidOperationException("Connection string not found");
    }

    public int AddClient(Client client)
    {
        using SqlConnection connection = new SqlConnection(connectionString);
        connection.Open();

        string query = @"INSERT INTO Client (Name, Email, Phone, CPF, CNH, IsRideshareDriver)
            OUTPUT INSERTED.Id
            VALUES (@Name, @Email, @Phone, @CPF, @CNH, @IsRideshareDriver)";

        using SqlCommand command = new SqlCommand(query, connection);
        command.Parameters.AddWithValue("@Name", client.Name);
        command.Parameters.AddWithValue("@Email", client.Email);
        command.Parameters.AddWithValue("@Phone", client.Phone);
        command.Parameters.AddWithValue("@CPF", client.CPF);
        command.Parameters.AddWithValue("@CNH", client.CNH);
        command.Parameters.AddWithValue("@IsRideshareDriver", client.IsRideshareDriver);
        int id = Convert.ToInt32(command.ExecuteScalar());
        client.Id = id;

        return id;
    }

    public List<Client> GetAllClients(int page, int pageSize)
    {
        using SqlConnection connection = new SqlConnection(connectionString);
        connection.Open();
        List<Client> clients = new List<Client>();
        int offset = (page -1) * pageSize;

        string query = @"SELECT Id, Name, Email, Phone, CPF, CNH, IsRideshareDriver, IsActive
                         FROM Client 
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
            Client client = new Client(
                reader["Name"].ToString()!,
                reader["Email"].ToString()!,
                reader["Phone"].ToString()!,
                reader["CPF"].ToString()!,
                reader["CNH"].ToString()!,
                Convert.ToBoolean(reader["IsRideshareDriver"])
                );
            client.Id = Convert.ToInt32(reader["Id"]);
            bool isActive = Convert.ToBoolean(reader["IsActive"]);
            if (!isActive)
            {
                client.Deactivate();
            }
            clients.Add(client);
        }

        return clients;
    }
    public Client? GetClient(int id)
    {
        using SqlConnection connection = new SqlConnection(connectionString);
        connection.Open();

        string query = @"SELECT Id, Name, Email, Phone, CPF, CNH, IsRideshareDriver, IsActive
                        FROM Client WHERE Id = @Id";

        using SqlCommand command = new SqlCommand(query, connection);
        command.Parameters.AddWithValue("@Id", id);
        using SqlDataReader reader = command.ExecuteReader();
        if (reader.Read())
        {
            Client client = new Client(
                reader["Name"].ToString()!,
                reader["Email"].ToString()!,
                reader["Phone"].ToString()!,
                reader["CPF"].ToString()!,
                reader["CNH"].ToString()!,
                Convert.ToBoolean(reader["IsRideshareDriver"])
                );
            client.Id = Convert.ToInt32(reader["Id"]);
            bool isActive = Convert.ToBoolean(reader["IsActive"]);
            if (!isActive)
            {
                client.Deactivate();
            }
            return client;
        }
        return null;        
    }

    public bool UpdateClient(Client client)
    {
        using SqlConnection connection = new SqlConnection(connectionString);
        connection.Open();

        string query = @"Update Client SET Name = @Name,
                         Email = @Email,
                         Phone = @Phone,
                         IsRideshareDriver = @IsRideshareDriver
                         WHERE Id = @Id";

        using SqlCommand command = new SqlCommand(query, connection);
        command.Parameters.AddWithValue("@Name", client.Name);
        command.Parameters.AddWithValue("@Email", client.Email);
        command.Parameters.AddWithValue("@Phone", client.Phone);
        command.Parameters.AddWithValue("@IsRideshareDriver", client.IsRideshareDriver);
        command.Parameters.AddWithValue("@Id", client.Id);

        return command.ExecuteNonQuery() > 0;      
    }
     
    public bool DeactivateClient(int id)
    {
        using SqlConnection connection = new SqlConnection(connectionString);
        connection.Open();

        string query = @"UPDATE Client
                         SET IsActive = 0
                         WHERE Id = @Id AND IsActive = 1";

        using SqlCommand command = new SqlCommand(query, connection);
        command.Parameters.AddWithValue("@Id", id);
        return command.ExecuteNonQuery() > 0;
    }

    public int CountActiveClients()
    {
        using SqlConnection connection = new SqlConnection(connectionString);
        connection.Open();

        string query = @"SELECT COUNT(*) FROM Client WHERE IsActive = 1";

        using SqlCommand command = new SqlCommand(query, connection);
        int quantity = Convert.ToInt32(command.ExecuteScalar());
        
        return quantity;
    }
}

