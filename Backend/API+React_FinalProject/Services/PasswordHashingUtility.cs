using System.Security.Cryptography;
using System.Text;

namespace API_React_FinalProject.Services
{
    public static class PasswordHashingUtility
    {
        public static string HashPassword(string password)
        {
            using var rng = RandomNumberGenerator.Create();
            var salt = new byte[16];
            rng.GetBytes(salt);

            using var pbkdf2 = new Rfc2898DeriveBytes(password, salt, 10000, HashAlgorithmName.SHA256);
            var hash = pbkdf2.GetBytes(32);

            var hashBytes = new byte[48];
            Array.Copy(salt, 0, hashBytes, 0, 16);
            Array.Copy(hash, 0, hashBytes, 16, 32);

            return Convert.ToBase64String(hashBytes);
        }

        // For testing purposes - these are the hashed versions of simple passwords
        public static string GetHashedPassword(string role)
        {
            return role.ToLower() switch
            {
                "admin" => HashPassword("admin123"),
                "hr" => HashPassword("hr123"),
                "employee" => HashPassword("emp123"),
                _ => HashPassword("password123")
            };
        }
    }
}